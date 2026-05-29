import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { EventsGateway } from '../../gateways/events.gateway';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { ListBookingsDto } from './dto/list-bookings.dto';
import { AddBookingPaymentDto } from './dto/add-booking-payment.dto';
import {
  BookingServiceSnapshot,
  BookingStatus,
  TtBooking,
  TtBookingDocument,
} from './schemas/booking.schema';
import {
  GroomingPriceRule,
  GroomingService,
  GroomingServiceDocument,
} from '../groomings/schemas/grooming-service.schema';
import { Pet, PetDocument } from '../pets/schemas/pet.schema';
import { NotificationsService } from '../notifications/notifications.service';

const DEFAULT_DURATION_MINUTES = 90;

type PricingInput = {
  serviceId?: string;
  service?: string;
  petWeightKg?: number;
  selectedPriceRuleLabel?: string;
  selectedPriceRuleIndex?: number;
};

type ResolvedBookingPricing = {
  service: string;
  serviceSnapshot: BookingServiceSnapshot;
  services: BookingServiceSnapshot[];
  totalPrice: number;
  totalDurationMinutes: number;
};

type BookingWithTimestamps = TtBooking & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(TtBooking.name)
    private readonly bookingModel: Model<TtBookingDocument>,
    @InjectModel(GroomingService.name)
    private readonly groomingServiceModel: Model<GroomingServiceDocument>,
    @InjectModel(Pet.name)
    private readonly petModel: Model<PetDocument>,
    private readonly auditService: AuditService,
    private readonly eventsGateway: EventsGateway,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateBookingDto, actorId?: string) {
    const bookingAt = new Date(dto.bookingAt);
    const pricing = await this.resolveBookingPricing(dto);
    const estimatedEndAt = dto.estimatedEndAt
      ? new Date(dto.estimatedEndAt)
      : new Date(bookingAt.getTime() + pricing.totalDurationMinutes * 60_000);

    const booking = await this.bookingModel.create({
      customerId: dto.customerId,
      petId: dto.petId,
      petName: dto.petName,
      petType: dto.petType,
      ownerName: dto.ownerName,
      ownerPhone: dto.ownerPhone,
      service: pricing.service,
      serviceSnapshot: pricing.serviceSnapshot,
      services: pricing.services,
      groomer: dto.groomer,
      bookingAt,
      estimatedEndAt,
      status: dto.status ?? 'Menunggu',
      notes: dto.notes ?? '',
      price: pricing.totalPrice,
      payments: [],
      paymentStatus: 'Belum Lunas',
    });

    await this.auditService.log({
      actorId,
      action: 'booking.created',
      resource: 'tt_booking',
      resourceId: booking.id,
      meta: {
        petName: booking.petName,
        ownerName: booking.ownerName,
        service: booking.service,
        price: booking.price,
      },
    });
    const response = this.toResponse(booking);
    this.eventsGateway.emit('bookingCreated', response);
    await this.notificationsService.create({
      type: 'booking_created',
      source: actorId ? 'admin' : 'mobile',
      title: 'Booking grooming baru',
      message: `${booking.petName} - ${booking.ownerName} membuat booking ${booking.service}.`,
      resource: 'tt_booking',
      resourceId: booking.id,
      payload: response,
    });

    return response;
  }

  async update(id: string, dto: UpdateBookingDto, actorId?: string) {
    const existingBooking = await this.bookingModel.findById(id);

    if (!existingBooking) {
      throw new NotFoundException('Booking not found');
    }

    const patch: Partial<TtBooking> & Record<string, unknown> = {};
    if (dto.customerId !== undefined)
      patch.customerId = new Types.ObjectId(dto.customerId);
    if (dto.petId !== undefined) patch.petId = new Types.ObjectId(dto.petId);
    if (dto.petName !== undefined) patch.petName = dto.petName;
    if (dto.petType !== undefined) patch.petType = dto.petType;
    if (dto.ownerName !== undefined) patch.ownerName = dto.ownerName;
    if (dto.ownerPhone !== undefined) patch.ownerPhone = dto.ownerPhone;
    if (dto.groomer !== undefined) patch.groomer = dto.groomer;
    if (dto.bookingAt !== undefined) patch.bookingAt = new Date(dto.bookingAt);
    if (dto.estimatedEndAt !== undefined)
      patch.estimatedEndAt = new Date(dto.estimatedEndAt);
    if (dto.notes !== undefined) patch.notes = dto.notes;
    if (dto.deliveryStatus !== undefined)
      patch.deliveryStatus = dto.deliveryStatus;

    if (this.shouldRecalculatePricing(dto)) {
      const pricing = await this.resolveBookingPricing(
        this.buildPricingInputForUpdate(dto, existingBooking),
      );
      const bookingAt =
        patch.bookingAt instanceof Date
          ? patch.bookingAt
          : existingBooking.bookingAt;
      patch.service = pricing.service;
      patch.serviceSnapshot = pricing.serviceSnapshot;
      patch.services = pricing.services;
      patch.price = pricing.totalPrice;

      if (dto.estimatedEndAt === undefined) {
        patch.estimatedEndAt = new Date(
          bookingAt.getTime() + pricing.totalDurationMinutes * 60_000,
        );
      }

      const totalPaid = (existingBooking.payments ?? []).reduce(
        (total, payment) => total + payment.amount,
        0,
      );
      patch.paymentStatus =
        totalPaid >= pricing.totalPrice ? 'Lunas' : 'Belum Lunas';
    }

    const booking = await this.bookingModel.findByIdAndUpdate(
      id,
      { $set: patch },
      { new: true },
    );

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    await this.auditService.log({
      actorId,
      action: 'booking.updated',
      resource: 'tt_booking',
      resourceId: booking.id,
      meta: {
        petName: booking.petName,
        service: booking.service,
        price: booking.price,
      },
    });

    this.eventsGateway.emit('groomingUpdated', this.toResponse(booking));
    return this.toResponse(booking);
  }

  async updateStatus(id: string, status: BookingStatus, actorId?: string) {
    const booking = await this.bookingModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true },
    );

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Update last grooming info on the pet when booking is completed
    if (status === 'Selesai' && booking.petId) {
      await this.petModel.findByIdAndUpdate(booking.petId, {
        $set: {
          last_grooming_at: booking.bookingAt,
          last_grooming_service: booking.service,
        },
      });
    }

    await this.auditService.log({
      actorId,
      action: 'booking.status_updated',
      resource: 'tt_booking',
      resourceId: booking.id,
      meta: { status },
    });

    this.eventsGateway.emit('groomingUpdated', this.toResponse(booking));
    return this.toResponse(booking);
  }

  async addPayment(id: string, dto: AddBookingPaymentDto, actorId?: string) {
    const booking = await this.bookingModel.findById(id);

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const payment = {
      method: dto.method,
      amount: dto.amount,
      paidAt: new Date(),
    };
    const payments = [...(booking.payments ?? []), payment];
    const totalPaid = payments.reduce((total, item) => total + item.amount, 0);

    booking.payments = payments;
    booking.paymentStatus =
      totalPaid >= booking.price ? 'Lunas' : 'Belum Lunas';
    await booking.save();

    await this.auditService.log({
      actorId,
      action: 'booking.payment_added',
      resource: 'tt_booking',
      resourceId: booking.id,
      meta: {
        method: dto.method,
        amount: dto.amount,
        paymentStatus: booking.paymentStatus,
      },
    });

    this.eventsGateway.emit('groomingUpdated', this.toResponse(booking));
    return this.toResponse(booking);
  }

  async findById(id: string) {
    const booking = await this.bookingModel.findById(id).lean();
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    return this.toResponse(booking as any);
  }

  async findAll(query: ListBookingsDto) {
    const filter = this.buildFilter(query);
    const bookings = await this.bookingModel
      .find(filter)
      .sort({ bookingAt: 1 })
      .lean();
    return bookings.map((booking) => this.toResponse(booking));
  }

  async getSummary(date?: string) {
    const range = this.getDayRange(date);
    const filter = { bookingAt: { $gte: range.start, $lte: range.end } };
    const [total, ongoing, completed, cancelled] = await Promise.all([
      this.bookingModel.countDocuments(filter),
      this.bookingModel.countDocuments({
        ...filter,
        status: {
          $in: [
            'Sedang Berlangsung',
            'Sedang Mandi',
            'Sedang Grooming',
            'Pengeringan',
          ],
        },
      }),
      this.bookingModel.countDocuments({ ...filter, status: 'Selesai' }),
      this.bookingModel.countDocuments({ ...filter, status: 'Dibatalkan' }),
    ]);

    return { total, ongoing, completed, cancelled };
  }

  async getDashboard(date?: string) {
    const range = this.getDayRange(date);
    const filter = { bookingAt: { $gte: range.start, $lte: range.end } };
    const nextDayRange = this.getNextDayRange(range.start);
    const nextDayFilter = {
      bookingAt: { $gte: nextDayRange.start, $lte: nextDayRange.end },
    };
    const [
      bookingsToday,
      completedToday,
      activeBookings,
      latestTodayBookings,
      upcomingBookings,
      revenueToday,
      revenueChart,
      serviceBreakdown,
      topGroomers,
    ] = await Promise.all([
      this.bookingModel.countDocuments(filter),
      this.bookingModel.countDocuments({ ...filter, status: 'Selesai' }),
      this.bookingModel.countDocuments({
        ...filter,
        status: {
          $in: [
            'Sedang Berlangsung',
            'Sedang Mandi',
            'Sedang Grooming',
            'Pengeringan',
          ],
        },
      }),
      this.bookingModel.find(filter).sort({ bookingAt: -1 }).limit(5).lean(),
      this.bookingModel
        .find(nextDayFilter)
        .sort({ bookingAt: 1 })
        .limit(5)
        .lean(),
      this.getPaidRevenue(range.start, range.end),
      this.buildRevenueChart(range.end),
      this.getServiceBreakdown(range.start, range.end),
      this.getTopGroomers(range.start, range.end),
    ]);

    return {
      metrics: {
        revenueToday,
        bookingsToday,
        completedToday,
        activeBookings,
        lowStockItems: 0,
      },
      todaySchedule: latestTodayBookings.map((booking) =>
        this.toResponse(booking),
      ),
      upcomingBookings: upcomingBookings.map((booking) =>
        this.toResponse(booking),
      ),
      revenueChart,
      serviceBreakdown,
      lowStocks: [],
      topGroomers,
      reminders: [],
    };
  }

  private async resolveBookingPricing(
    input: CreateBookingDto | UpdateBookingDto,
  ): Promise<ResolvedBookingPricing> {
    const serviceInputs = this.normalizeServiceInputs(input);
    const services = await Promise.all(
      serviceInputs.map((serviceInput) => this.resolvePricing(serviceInput)),
    );
    const totalPrice = services.reduce(
      (total, service) => total + service.finalPrice,
      0,
    );
    const totalDurationMinutes = services.reduce(
      (total, service) => total + service.durationMinutes,
      0,
    );

    return {
      service: services.map((service) => service.name).join(', '),
      serviceSnapshot: services[0],
      services,
      totalPrice,
      totalDurationMinutes,
    };
  }

  private normalizeServiceInputs(
    input: CreateBookingDto | UpdateBookingDto,
  ): PricingInput[] {
    if (input.services?.length) {
      return input.services.map((service) => ({
        serviceId: service.serviceId,
        service: service.service,
        petWeightKg: service.petWeightKg ?? input.petWeightKg,
        selectedPriceRuleLabel: service.selectedPriceRuleLabel,
        selectedPriceRuleIndex: service.selectedPriceRuleIndex,
      }));
    }

    return [
      {
        serviceId: input.serviceId,
        service: input.service,
        petWeightKg: input.petWeightKg,
        selectedPriceRuleLabel: input.selectedPriceRuleLabel,
        selectedPriceRuleIndex: input.selectedPriceRuleIndex,
      },
    ];
  }

  private buildPricingInputForUpdate(
    dto: UpdateBookingDto,
    existingBooking: TtBookingDocument,
  ): UpdateBookingDto {
    if (dto.services !== undefined) {
      return dto;
    }

    return {
      ...dto,
      serviceId:
        dto.serviceId ?? existingBooking.serviceSnapshot?.serviceId?.toString(),
      service: dto.service ?? existingBooking.service,
      petWeightKg:
        dto.petWeightKg ?? existingBooking.serviceSnapshot?.petWeightKg,
      selectedPriceRuleLabel:
        dto.selectedPriceRuleLabel ??
        existingBooking.serviceSnapshot?.selectedRuleLabel,
      selectedPriceRuleIndex:
        dto.selectedPriceRuleIndex ??
        existingBooking.serviceSnapshot?.selectedRuleIndex,
    };
  }

  private async resolvePricing(
    input: PricingInput,
  ): Promise<BookingServiceSnapshot> {
    const service = await this.findGroomingService(input);
    const rule = this.pickPriceRule(service, input);
    const durationMinutes =
      rule.durationMinutes ??
      service.durationMinutes ??
      DEFAULT_DURATION_MINUTES;

    return {
      serviceId: service._id,
      name: service.name,
      pricingType: service.pricingType,
      selectedRuleIndex: service.prices.findIndex((item) => item === rule),
      selectedRuleLabel: rule.label,
      selectedRuleCondition: rule.condition ?? '',
      petWeightKg: input.petWeightKg,
      coatType: service.pricingType === 'by_coat' ? rule.label : undefined,
      basePrice: rule.price,
      finalPrice: rule.price,
      durationMinutes,
    };
  }

  private async findGroomingService(input: PricingInput) {
    if (input.serviceId) {
      const service = await this.groomingServiceModel.findOne({
        _id: input.serviceId,
        status: 'active',
      });
      if (service) return service;
    }

    if (input.service) {
      const service = await this.groomingServiceModel.findOne({
        name: input.service,
        status: 'active',
      });
      if (service) return service;
    }

    throw new BadRequestException(
      'Layanan grooming tidak ditemukan atau nonaktif',
    );
  }

  private pickPriceRule(
    service: GroomingServiceDocument,
    input: PricingInput,
  ): GroomingPriceRule {
    const prices = service.prices ?? [];
    if (!prices.length) {
      throw new BadRequestException('Layanan belum memiliki aturan harga');
    }

    if (service.pricingType === 'fixed') {
      return prices[0];
    }

    if (service.pricingType === 'by_coat') {
      const byIndex =
        input.selectedPriceRuleIndex !== undefined
          ? prices[input.selectedPriceRuleIndex]
          : undefined;
      const byLabel = input.selectedPriceRuleLabel
        ? prices.find((rule) => rule.label === input.selectedPriceRuleLabel)
        : undefined;
      const rule =
        byIndex ?? byLabel ?? (prices.length === 1 ? prices[0] : undefined);

      if (!rule) {
        throw new BadRequestException(
          'Pilih tipe bulu untuk menentukan harga layanan',
        );
      }

      return rule;
    }

    if (input.petWeightKg === undefined || Number.isNaN(input.petWeightKg)) {
      throw new BadRequestException(
        'Berat hewan wajib diisi untuk layanan berbasis berat',
      );
    }

    const rule = prices.find((item) =>
      this.isWeightMatchedByCondition(
        input.petWeightKg as number,
        item.condition ?? item.label,
      ),
    );

    if (!rule) {
      throw new BadRequestException(
        'Berat hewan tidak masuk ke aturan harga layanan',
      );
    }

    return rule;
  }

  private isWeightMatchedByCondition(weight: number, rawCondition: string) {
    const condition = rawCondition
      .toLowerCase()
      .replace(/,/g, '.')
      .replace(/kg/g, '')
      .trim();
    const numbers = condition.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];

    if (/[<≤]/.test(condition) && numbers[0] !== undefined) {
      return condition.includes('=') || condition.includes('≤')
        ? weight <= numbers[0]
        : weight < numbers[0];
    }

    if (/[>≥]/.test(condition) && numbers[0] !== undefined) {
      return condition.includes('=') || condition.includes('≥')
        ? weight >= numbers[0]
        : weight > numbers[0];
    }

    if (numbers.length >= 2) {
      const [min, max] = numbers;
      return weight >= min && weight <= max;
    }

    return false;
  }

  private shouldRecalculatePricing(dto: UpdateBookingDto) {
    return (
      dto.services !== undefined ||
      dto.serviceId !== undefined ||
      dto.service !== undefined ||
      dto.petWeightKg !== undefined ||
      dto.selectedPriceRuleLabel !== undefined ||
      dto.selectedPriceRuleIndex !== undefined
    );
  }

  private async buildRevenueChart(endDate: Date) {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(endDate);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      return date;
    });
    const start = days[0];
    const end = new Date(days[6]);
    end.setHours(23, 59, 59, 999);
    const grouped = await this.bookingModel.aggregate<{
      _id: string;
      total: number;
    }>([
      { $unwind: '$payments' },
      {
        $match: {
          'payments.paidAt': { $gte: start, $lte: end },
          status: { $ne: 'Dibatalkan' },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$payments.paidAt',
              timezone: 'Asia/Jakarta',
            },
          },
          total: { $sum: '$payments.amount' },
        },
      },
    ]);
    const totals = new Map(grouped.map((item) => [item._id, item.total]));

    return days.map((date) => {
      const key = this.toLocalDateKey(date);
      return {
        day: date.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
        }),
        value: totals.get(key) ?? 0,
      };
    });
  }

  private async getServiceBreakdown(start: Date, end: Date) {
    const grouped = await this.bookingModel.aggregate<{
      _id: string;
      total: number;
    }>([
      { $unwind: '$payments' },
      {
        $match: {
          'payments.paidAt': { $gte: start, $lte: end },
          status: { $ne: 'Dibatalkan' },
        },
      },
      {
        $addFields: {
          resolvedServices: {
            $cond: [
              { $gt: [{ $size: { $ifNull: ['$services', []] } }, 0] },
              '$services',
              [
                {
                  name: { $ifNull: ['$serviceSnapshot.name', '$service'] },
                  finalPrice: '$price',
                },
              ],
            ],
          },
        },
      },
      { $unwind: '$resolvedServices' },
      {
        $group: {
          _id: '$resolvedServices.name',
          total: {
            $sum: {
              $cond: [
                { $gt: ['$price', 0] },
                {
                  $multiply: [
                    '$payments.amount',
                    { $divide: ['$resolvedServices.finalPrice', '$price'] },
                  ],
                },
                '$payments.amount',
              ],
            },
          },
        },
      },
      { $sort: { total: -1 } },
    ]);
    const grandTotal = grouped.reduce((sum, item) => sum + item.total, 0);
    const colors = ['#6d4cff', '#ef3d84', '#51c7b8', '#ff9d13'];

    return grouped.map((item, index) => ({
      name: item._id,
      value: grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0,
      amount: item.total,
      color: colors[index % colors.length],
    }));
  }

  private async getTopGroomers(start: Date, end: Date) {
    const grouped = await this.bookingModel.aggregate<{
      _id: string;
      bookingIds: unknown[];
      revenue: number;
    }>([
      { $unwind: '$payments' },
      {
        $match: {
          'payments.paidAt': { $gte: start, $lte: end },
          status: { $ne: 'Dibatalkan' },
        },
      },
      {
        $group: {
          _id: '$groomer',
          bookingIds: { $addToSet: '$_id' },
          revenue: { $sum: '$payments.amount' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 3 },
    ]);

    return grouped.map((item, index) => ({
      rank: index + 1,
      name: item._id,
      done: item.bookingIds.length,
      revenue: item.revenue,
    }));
  }

  private async getPaidRevenue(start: Date, end: Date) {
    const grouped = await this.bookingModel.aggregate<{ total: number }>([
      { $unwind: '$payments' },
      {
        $match: {
          'payments.paidAt': { $gte: start, $lte: end },
          status: { $ne: 'Dibatalkan' },
        },
      },
      { $group: { _id: null, total: { $sum: '$payments.amount' } } },
    ]);

    return grouped[0]?.total ?? 0;
  }

  private toLocalDateKey(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private buildFilter(query: ListBookingsDto) {
    const filter: {
      bookingAt?: { $gte: Date; $lte: Date };
      status?: BookingStatus | { $in: BookingStatus[] };
      $or?: Array<Record<string, RegExp>>;
    } = {};
    if (query.date) {
      const range = this.getDayRange(query.date);
      filter.bookingAt = { $gte: range.start, $lte: range.end };
    }

    if (query.status) {
      filter.status =
        query.status === 'Sedang Mandi'
          ? { $in: ['Sedang Mandi', 'Sedang Berlangsung'] }
          : query.status;
    }
    if (query.search) {
      const pattern = new RegExp(query.search, 'i');
      filter.$or = [
        { petName: pattern },
        { ownerName: pattern },
        { ownerPhone: pattern },
      ];
    }

    return filter;
  }

  private getDayRange(date?: string) {
    const target = date ? new Date(date) : new Date();
    const start = new Date(target);
    start.setHours(0, 0, 0, 0);
    const end = new Date(target);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  private getNextDayRange(date: Date) {
    const start = new Date(date);
    start.setDate(start.getDate() + 1);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  private toResponse(
    booking:
      | TtBookingDocument
      | (TtBooking & { _id?: unknown; createdAt?: Date; updatedAt?: Date }),
  ) {
    const withTimestamps = booking as BookingWithTimestamps;
    const id = withTimestamps.id ?? String(withTimestamps._id);
    return {
      id,
      customerId: booking.customerId ? String(booking.customerId) : undefined,
      petId: booking.petId ? String(booking.petId) : undefined,
      petName: booking.petName,
      petType: booking.petType,
      ownerName: booking.ownerName,
      ownerPhone: booking.ownerPhone,
      service: booking.service,
      serviceSnapshot: this.normalizeServiceSnapshot(booking.serviceSnapshot),
      services: (booking.services?.length
        ? booking.services
        : booking.serviceSnapshot
          ? [booking.serviceSnapshot]
          : []
      ).map((service) => this.normalizeServiceSnapshot(service)),
      groomer: booking.groomer,
      bookingAt: booking.bookingAt,
      estimatedEndAt: booking.estimatedEndAt,
      status: booking.status,
      notes: booking.notes,
      price: booking.price,
      payments: booking.payments ?? [],
      paymentStatus: booking.paymentStatus ?? 'Belum Lunas',
      deliveryMode: booking.deliveryMode ?? 'self',
      pickupAddress: booking.pickupAddress ?? '',
      pickupDistanceKm: booking.pickupDistanceKm,
      pickupFee: booking.pickupFee ?? 0,
      mobilePaymentMethod: booking.mobilePaymentMethod ?? '',
      mobilePaymentProofPath: booking.mobilePaymentProofPath ?? '',
      mobilePaymentProofUploadedAt: booking.mobilePaymentProofUploadedAt,
      deliveryStatus:
        booking.deliveryStatus ??
        (booking.deliveryMode === 'pickup' ? 'Menunggu Jemput' : 'Tidak Ada'),
      createdAt: withTimestamps.createdAt,
      updatedAt: withTimestamps.updatedAt,
    };
  }

  private normalizeServiceSnapshot(snapshot?: BookingServiceSnapshot) {
    if (!snapshot) return undefined;
    return {
      ...snapshot,
      serviceId: snapshot.serviceId ? String(snapshot.serviceId) : undefined,
    };
  }
}
