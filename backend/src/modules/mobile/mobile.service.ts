import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BannersService } from '../banners/banners.service';
import { BookingsService } from '../bookings/bookings.service';
import {
  TtBooking,
  TtBookingDocument,
} from '../bookings/schemas/booking.schema';
import {
  GroomingService,
  GroomingServiceDocument,
  groomingCategories,
} from '../groomings/schemas/grooming-service.schema';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import {
  Product,
  ProductDocument,
  productCategories,
} from '../products/schemas/product.schema';
import { SettingsService } from '../settings/settings.service';
import { User, UserDocument } from '../../database/schemas/user.schema';
import {
  Customer,
  CustomerDocument,
} from '../customers/schemas/customer.schema';
import { Counter, CounterDocument } from '../customers/schemas/counter.schema';
import { CartsService } from '../carts/carts.service';
import { Pet, PetDocument } from '../pets/schemas/pet.schema';
import { PesananService } from '../pesanan/pesanan.service';
import { MobileAddressDto } from './dto/mobile-address.dto';
import { MobileBookingDto } from './dto/mobile-booking.dto';
import { MobileCheckoutDto } from './dto/mobile-checkout.dto';
import { MobilePetDto } from './dto/mobile-pet.dto';
import { UpdateMobileAddressDto } from './dto/update-mobile-address.dto';
import { UpdateMobileProfileDto } from './dto/update-mobile-profile.dto';

type ProductLean = Product & { _id?: unknown; id?: string; createdAt?: Date };
type GroomingLean = GroomingService & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
};
type UserLean = User & { _id?: unknown; id?: string; createdAt?: Date };
type CustomerLean = Customer & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};
type CustomerAddressLean = {
  _id?: unknown;
  id?: string;
  label?: string;
  address?: string;
  notes?: string;
  latitude?: number;
  longitude?: number;
  distance_km?: number;
  is_primary?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};
type PetLean = Pet & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

interface ProductSalesAgg {
  _id: string;
  sold_qty: number;
}

interface ServiceBookingAgg {
  _id: Types.ObjectId;
  booked_count: number;
}

interface CategoryCountAgg {
  _id: string;
  count: number;
}

@Injectable()
export class MobileService {
  constructor(
    private readonly bannersService: BannersService,
    private readonly settingsService: SettingsService,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
    @InjectModel(GroomingService.name)
    private readonly groomingModel: Model<GroomingServiceDocument>,
    @InjectModel(TtBooking.name)
    private readonly bookingModel: Model<TtBookingDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Customer.name)
    private readonly customerModel: Model<CustomerDocument>,
    @InjectModel(Pet.name)
    private readonly petModel: Model<PetDocument>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<CounterDocument>,
    private readonly cartsService: CartsService,
    private readonly pesananService: PesananService,
    private readonly bookingsService: BookingsService,
  ) {}

  async getHome() {
    const [banners, recommendedProducts, popularServices, settings] =
      await Promise.all([
        this.bannersService.findActive(5),
        this.getRecommendedProducts(10),
        this.getPopularServices(10),
        this.settingsService.getMobileSettings(),
      ]);

    return {
      banners,
      categories: this.getMobileCategories(),
      recommendedProducts,
      popularServices,
      settings,
    };
  }

  async getCategories() {
    const [productCounts, serviceCounts, productSamples, serviceSamples] =
      await Promise.all([
        this.productModel.aggregate<CategoryCountAgg>([
          {
            $match: {
              status: 'active',
              status_delete: { $ne: true },
            },
          },
          { $group: { _id: '$kategori', count: { $sum: 1 } } },
        ]),
        this.groomingModel.aggregate<CategoryCountAgg>([
          { $match: { status: 'active' } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ]),
        this.productModel
          .find({
            status: 'active',
            status_delete: { $ne: true },
          })
          .sort({ createdAt: -1 })
          .lean<ProductLean[]>(),
        this.groomingModel
          .find({ status: 'active' })
          .sort({ sortOrder: 1, createdAt: -1 })
          .lean<GroomingLean[]>(),
      ]);

    const productCountByCategory = new Map(
      productCounts.map((item) => [item._id, item.count]),
    );
    const serviceCountByCategory = new Map(
      serviceCounts.map((item) => [item._id, item.count]),
    );

    return {
      productCategories: productCategories.map((category) => {
        const sample = productSamples.find(
          (product) => product.kategori === category,
        );
        return {
          id: this.slugify(category),
          name: category,
          type: 'product',
          icon: this.productCategoryIcon(category),
          color: this.productCategoryColor(category),
          item_count: productCountByCategory.get(category) ?? 0,
          image_path: sample?.foto_produk || sample?.foto_url || '',
          target_type: 'product_category',
          target_value: category,
        };
      }),
      serviceCategories: groomingCategories.map((category) => {
        const sample = serviceSamples.find(
          (service) => service.category === category,
        );
        return {
          id: category,
          name: this.serviceCategoryName(category),
          type: 'service',
          icon: this.serviceCategoryIcon(category),
          color: this.serviceCategoryColor(category),
          description: this.serviceCategoryDescription(category),
          item_count: serviceCountByCategory.get(category) ?? 0,
          image_path: sample?.foto_layanan || sample?.galleryUrls?.[0] || '',
          target_type: 'service_category',
          target_value: category,
        };
      }),
    };
  }

  async getAccount(userId: string) {
    const user = await this.findActiveUser(userId);
    const customer = await this.findMobileCustomer(userId);
    const [pets, orderCount, bookingCount, settings] = await Promise.all([
      customer
        ? this.petModel
            .find({
              customer_id: this.asObjectId(customer._id),
              status_delete: false,
            })
            .sort({ updatedAt: -1 })
            .lean<PetLean[]>()
        : [],
      this.pesananService.countMine(userId),
      customer ? this.countBookings(customer) : 0,
      this.settingsService.getMobileSettings(),
    ]);

    const primaryAddress = customer ? this.getPrimaryAddress(customer) : null;
    const distanceKm =
      primaryAddress?.distance_km ?? customer?.address_distance_km;
    const deliveryQuote =
      distanceKm === undefined || distanceKm === null
        ? null
        : this.settingsService.calculateDeliveryQuote(
            distanceKm,
            settings.business,
          );

    return {
      user: this.toMobileUser(user),
      customer: customer ? this.toMobileCustomer(customer) : null,
      pets: pets.map((pet) => this.toMobilePet(pet)),
      summary: {
        orderCount,
        bookingCount,
        petCount: pets.length,
      },
      deliveryQuote,
      settings,
    };
  }

  async updateProfile(userId: string, dto: UpdateMobileProfileDto) {
    const existingUser = await this.findActiveUser(userId);
    const normalizedPhone = dto.phone?.trim();
    const fullName = dto.fullName?.trim();
    const email = dto.email?.trim().toLowerCase();

    const userPatch: Partial<User> = {};
    if (fullName) {
      userPatch.fullName = fullName;
      userPatch.username = fullName;
    }
    if (email) userPatch.email = email;
    if (normalizedPhone !== undefined) userPatch.phone = normalizedPhone;
    if (dto.gender) userPatch.gender = dto.gender;

    if (Object.keys(userPatch).length) {
      await this.userModel.findByIdAndUpdate(userId, { $set: userPatch });
    }

    await this.getOrCreateMobileCustomer(userId, {
      fullName: fullName || existingUser.fullName,
      email: email || existingUser.email,
      phone: normalizedPhone ?? existingUser.phone ?? '',
    });

    return this.getAccount(userId);
  }

  async updateAddress(userId: string, dto: UpdateMobileAddressDto) {
    const user = await this.findActiveUser(userId);
    const customer = await this.getOrCreateMobileCustomer(userId, {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone ?? '',
    });

    const customerDoc = await this.customerModel.findById(customer._id);
    if (!customerDoc) throw new NotFoundException('Customer tidak ditemukan');
    const existingPrimary = this.getPrimaryAddress(customerDoc.toObject());
    const now = new Date();
    const addressPayload = {
      label: dto.label?.trim() || existingPrimary?.label || 'Rumah',
      address: dto.address.trim(),
      notes: existingPrimary?.notes || '',
      latitude: existingPrimary?.latitude,
      longitude: existingPrimary?.longitude,
      distance_km: dto.distanceKm,
      is_primary: true,
      createdAt: existingPrimary?.createdAt ?? now,
      updatedAt: now,
    };
    customerDoc.address_book = (
      existingPrimary
        ? customerDoc.address_book.map((item) =>
            String((item as CustomerAddressLean)._id) ===
            String(existingPrimary._id)
              ? addressPayload
              : { ...(item as CustomerAddressLean), is_primary: false },
          )
        : [addressPayload]
    ) as never;
    this.syncPrimaryAddress(customerDoc);
    await customerDoc.save();

    return this.getAccount(userId);
  }

  async createAddress(userId: string, dto: MobileAddressDto) {
    const user = await this.findActiveUser(userId);
    const customer = await this.getOrCreateMobileCustomer(userId, {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone ?? '',
    });
    const customerDoc = await this.customerModel.findById(customer._id);
    if (!customerDoc) throw new NotFoundException('Customer tidak ditemukan');

    const distanceKm = await this.resolveAddressDistance(dto);
    const makePrimary =
      dto.isPrimary === true || !customerDoc.address_book.length;
    if (makePrimary) {
      customerDoc.address_book = customerDoc.address_book.map((item) => ({
        ...(item as CustomerAddressLean),
        is_primary: false,
      })) as never;
    }
    customerDoc.address_book.push({
      label: dto.label?.trim() || 'Rumah',
      address: dto.address.trim(),
      notes: dto.notes?.trim() ?? '',
      latitude: dto.latitude,
      longitude: dto.longitude,
      distance_km: distanceKm,
      is_primary: makePrimary,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);
    this.syncPrimaryAddress(customerDoc);
    await customerDoc.save();
    return this.getAccount(userId);
  }

  async updateAddressBookItem(
    userId: string,
    addressId: string,
    dto: Partial<MobileAddressDto>,
  ) {
    const customer = await this.requireMobileCustomer(userId);
    const customerDoc = await this.customerModel.findById(customer._id);
    if (!customerDoc) throw new NotFoundException('Customer tidak ditemukan');
    const addressIndex = customerDoc.address_book.findIndex(
      (item) => String((item as CustomerAddressLean)._id) === addressId,
    );
    if (addressIndex < 0) throw new NotFoundException('Alamat tidak ditemukan');

    const current = customerDoc.address_book[
      addressIndex
    ] as CustomerAddressLean;
    const nextAddress = dto.address?.trim() || current.address || '';
    const shouldRecalculate =
      dto.address !== undefined ||
      dto.latitude !== undefined ||
      dto.longitude !== undefined;
    const distanceKm = shouldRecalculate
      ? await this.resolveAddressDistance({
          address: nextAddress,
          latitude: dto.latitude ?? current.latitude,
          longitude: dto.longitude ?? current.longitude,
        })
      : current.distance_km;

    if (dto.isPrimary === true) {
      customerDoc.address_book = customerDoc.address_book.map(
        (item, index) => ({
          ...(item as CustomerAddressLean),
          is_primary: index === addressIndex,
        }),
      ) as never;
    }

    customerDoc.address_book[addressIndex] = {
      ...current,
      label: dto.label?.trim() ?? current.label ?? 'Rumah',
      address: nextAddress,
      notes: dto.notes?.trim() ?? current.notes ?? '',
      latitude: dto.latitude ?? current.latitude,
      longitude: dto.longitude ?? current.longitude,
      distance_km: distanceKm,
      is_primary: dto.isPrimary === true ? true : Boolean(current.is_primary),
      updatedAt: new Date(),
    } as never;
    this.ensureOnePrimaryAddress(customerDoc);
    this.syncPrimaryAddress(customerDoc);
    await customerDoc.save();
    return this.getAccount(userId);
  }

  async setPrimaryAddress(userId: string, addressId: string) {
    const customer = await this.requireMobileCustomer(userId);
    const customerDoc = await this.customerModel.findById(customer._id);
    if (!customerDoc) throw new NotFoundException('Customer tidak ditemukan');
    const exists = customerDoc.address_book.some(
      (item) => String((item as CustomerAddressLean)._id) === addressId,
    );
    if (!exists) throw new NotFoundException('Alamat tidak ditemukan');
    customerDoc.address_book = customerDoc.address_book.map((item) => ({
      ...(item as CustomerAddressLean),
      is_primary: String((item as CustomerAddressLean)._id) === addressId,
      updatedAt: new Date(),
    })) as never;
    this.syncPrimaryAddress(customerDoc);
    await customerDoc.save();
    return this.getAccount(userId);
  }

  async deleteAddress(userId: string, addressId: string) {
    const customer = await this.requireMobileCustomer(userId);
    const customerDoc = await this.customerModel.findById(customer._id);
    if (!customerDoc) throw new NotFoundException('Customer tidak ditemukan');
    const before = customerDoc.address_book.length;
    customerDoc.address_book = customerDoc.address_book.filter(
      (item) => String((item as CustomerAddressLean)._id) !== addressId,
    ) as never;
    if (customerDoc.address_book.length === before) {
      throw new NotFoundException('Alamat tidak ditemukan');
    }
    this.ensureOnePrimaryAddress(customerDoc);
    this.syncPrimaryAddress(customerDoc);
    await customerDoc.save();
    return this.getAccount(userId);
  }

  async createPet(userId: string, dto: MobilePetDto) {
    const user = await this.findActiveUser(userId);
    const customer = await this.getOrCreateMobileCustomer(userId, {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone ?? '',
    });

    const pet = new this.petModel({
      kode_hewan: await this.nextCode('pet', 'PET'),
      customer_id: this.asObjectId(customer._id),
      nama_hewan: dto.nama_hewan,
      jenis: dto.jenis,
      ras: dto.ras ?? '',
      gender: dto.gender,
      tanggal_lahir: dto.tanggal_lahir
        ? new Date(dto.tanggal_lahir)
        : undefined,
      berat: dto.berat,
      warna: dto.warna ?? '',
      foto_url: dto.foto_url ?? '',
      catatan_khusus: dto.catatan_khusus ?? '',
      status: 'active',
      status_delete: false,
    });
    await pet.save();

    return {
      pet: this.toMobilePet(pet.toObject() as PetLean),
      account: await this.getAccount(userId),
    };
  }

  async updatePet(userId: string, petId: string, dto: Partial<MobilePetDto>) {
    const customer = await this.requireMobileCustomer(userId);
    const pet = await this.petModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(petId),
        customer_id: this.asObjectId(customer._id),
        status_delete: false,
      },
      {
        $set: {
          ...dto,
          tanggal_lahir: dto.tanggal_lahir
            ? new Date(dto.tanggal_lahir)
            : undefined,
        },
      },
      { new: true },
    );
    if (!pet) throw new NotFoundException('Hewan tidak ditemukan');
    return {
      pet: this.toMobilePet(pet.toObject() as PetLean),
      account: await this.getAccount(userId),
    };
  }

  async deletePet(userId: string, petId: string) {
    const customer = await this.requireMobileCustomer(userId);
    const pet = await this.petModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(petId),
        customer_id: this.asObjectId(customer._id),
        status_delete: false,
      },
      {
        $set: {
          status_delete: true,
          status: 'inactive',
          deletedAt: new Date(),
        },
      },
      { new: true },
    );
    if (!pet) throw new NotFoundException('Hewan tidak ditemukan');
    return this.getAccount(userId);
  }

  async checkout(
    userId: string,
    dto: MobileCheckoutDto,
    paymentProofPath = '',
  ) {
    return this.pesananService.createFromMobile(userId, dto, paymentProofPath);
  }

  async getBookingOptions(userId: string) {
    const account = await this.getAccount(userId);
    const services = await this.groomingModel
      .find({ status: 'active' })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean<GroomingLean[]>();

    return {
      account,
      pets: account.pets,
      addresses: account.customer?.address_book ?? [],
      deliveryQuote: account.deliveryQuote,
      services: services.map((service) => this.toMobileService(service, 0)),
    };
  }

  async createBooking(
    userId: string,
    dto: MobileBookingDto,
    paymentProofPath = '',
  ) {
    if (dto.paymentMethod === 'qris' && !paymentProofPath) {
      throw new BadRequestException('Bukti pembayaran QRIS wajib diunggah');
    }
    const user = await this.findActiveUser(userId);
    const customer = await this.getOrCreateMobileCustomer(userId, {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone ?? '',
    });
    const pet = await this.petModel
      .findOne({
        _id: new Types.ObjectId(dto.petId),
        customer_id: this.asObjectId(customer._id),
        status_delete: false,
      })
      .lean<PetLean>();
    if (!pet) throw new NotFoundException('Hewan tidak ditemukan');
    if (!dto.services?.length) {
      throw new BadRequestException('Pilih minimal satu layanan grooming');
    }

    const address = this.resolveBookingAddress(customer, dto.addressId);
    const deliveryQuote =
      dto.deliveryMode === 'pickup' && address?.distance_km !== undefined
        ? this.settingsService.calculateDeliveryQuote(
            address.distance_km,
            (await this.settingsService.getMobileSettings()).business,
          )
        : null;

    const booking = await this.bookingsService.create({
      customerId: String(customer._id),
      petId: String(pet._id),
      petName: pet.nama_hewan,
      petType: pet.ras || this.petSpeciesLabel(pet.jenis),
      ownerName: customer.nama_customer,
      ownerPhone: customer.no_hp || user.phone || '',
      services: dto.services.map((service) => ({
        serviceId: service.serviceId,
        petWeightKg: pet.berat,
        selectedPriceRuleIndex: service.selectedPriceRuleIndex,
        selectedPriceRuleLabel: service.selectedPriceRuleLabel,
      })),
      groomer: 'Belum ditentukan',
      bookingAt: dto.bookingAt,
      status: 'Menunggu',
      notes: dto.notes ?? '',
    });

    const updated = await this.bookingModel.findByIdAndUpdate(
      booking.id,
      {
        $set: {
          deliveryMode: dto.deliveryMode,
          pickupAddress:
            dto.deliveryMode === 'pickup' ? (address?.address ?? '') : '',
          pickupDistanceKm:
            dto.deliveryMode === 'pickup' ? address?.distance_km : undefined,
          pickupFee: dto.deliveryMode === 'pickup' ? (deliveryQuote?.fee ?? 0) : 0,
          mobilePaymentMethod: dto.paymentMethod,
          mobilePaymentProofPath: paymentProofPath,
          mobilePaymentProofUploadedAt: paymentProofPath
            ? new Date()
            : undefined,
          deliveryStatus:
            dto.deliveryMode === 'pickup' ? 'Menunggu Jemput' : 'Tidak Ada',
        },
      },
      { new: true },
    );

    return {
      booking: updated
        ? this.toMobileBooking(updated.toObject() as TtBooking & {
            _id?: unknown;
            createdAt?: Date;
            updatedAt?: Date;
          })
        : booking,
      deliveryQuote,
    };
  }

  async getMyBookings(userId: string) {
    const customer = await this.requireMobileCustomer(userId);
    const bookings = await this.bookingModel
      .find({
        customerId: this.asObjectId(customer._id),
      })
      .sort({ bookingAt: -1 })
      .lean<
        Array<
          TtBooking & {
            _id?: unknown;
            id?: string;
            createdAt?: Date;
            updatedAt?: Date;
          }
        >
      >();
    return bookings.map((booking) => this.toMobileBooking(booking));
  }

  async getMyBookingDetail(userId: string, bookingId: string) {
    const customer = await this.requireMobileCustomer(userId);
    const booking = await this.bookingModel
      .findOne({
        _id: new Types.ObjectId(bookingId),
        customerId: this.asObjectId(customer._id),
      })
      .lean<
        TtBooking & {
          _id?: unknown;
          id?: string;
          createdAt?: Date;
          updatedAt?: Date;
        }
      >();
    if (!booking) throw new NotFoundException('Booking tidak ditemukan');
    return this.toMobileBooking(booking);
  }

  async uploadMyBookingPaymentProof(
    userId: string,
    bookingId: string,
    paymentProofPath: string,
  ) {
    if (!paymentProofPath) {
      throw new BadRequestException('Bukti pembayaran wajib diunggah');
    }
    const customer = await this.requireMobileCustomer(userId);
    const booking = await this.bookingModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(bookingId),
          customerId: this.asObjectId(customer._id),
          status: { $ne: 'Dibatalkan' },
        },
        {
          $set: {
            mobilePaymentProofPath: paymentProofPath,
            mobilePaymentProofUploadedAt: new Date(),
            mobilePaymentMethod: 'qris',
          },
        },
        { new: true },
      )
      .lean<
        TtBooking & {
          _id?: unknown;
          id?: string;
          createdAt?: Date;
          updatedAt?: Date;
        }
      >();
    if (!booking) throw new NotFoundException('Booking tidak ditemukan');
    return this.toMobileBooking(booking);
  }

  private getMobileCategories() {
    return [
      {
        id: 'food',
        name: 'Makanan',
        type: 'product',
        icon: 'bowl',
        color: '#642cff',
        target_type: 'product_category',
        target_value: 'Makanan',
      },
      {
        id: 'grooming',
        name: 'Grooming',
        type: 'service',
        icon: 'scissors',
        color: '#ef3f98',
        target_type: 'service_category',
        target_value: 'grooming',
      },
      {
        id: 'accessories',
        name: 'Aksesoris',
        type: 'product',
        icon: 'collar',
        color: '#f08a00',
        target_type: 'product_category',
        target_value: 'Aksesoris',
      },
      {
        id: 'supplement',
        name: 'Obat & Suplemen',
        type: 'product',
        icon: 'medicine',
        color: '#18a957',
        target_type: 'product_category',
        target_value: 'Vitamin & Obat',
      },
    ];
  }

  private async findActiveUser(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('User tidak valid');
    }
    const user = await this.userModel
      .findOne({ _id: userId, status_delete: false, isActive: true })
      .lean<UserLean>();
    if (!user) throw new NotFoundException('User tidak ditemukan');
    return user;
  }

  private async findMobileCustomer(userId: string) {
    if (!Types.ObjectId.isValid(userId)) return null;
    return this.customerModel
      .findOne({
        userId: new Types.ObjectId(userId),
        status_delete: false,
      })
      .lean<CustomerLean>();
  }

  private async requireMobileCustomer(userId: string) {
    const customer = await this.findMobileCustomer(userId);
    if (!customer) throw new NotFoundException('Customer belum tersedia');
    return customer;
  }

  private async getOrCreateMobileCustomer(
    userId: string,
    user: { fullName: string; email: string; phone: string },
  ) {
    const userObjectId = new Types.ObjectId(userId);
    const existing = await this.customerModel.findOne({
      userId: userObjectId,
      status_delete: false,
    });
    if (existing) {
      existing.nama_customer = user.fullName || existing.nama_customer;
      existing.email = user.email || existing.email;
      existing.no_hp = user.phone || existing.no_hp || '-';
      existing.source = 'mobile_app';
      existing.status = 'active';
      await existing.save();
      return existing.toObject() as CustomerLean;
    }

    const customer = await this.customerModel.create({
      userId: userObjectId,
      kode_customer: await this.nextCode('customer', 'CUS'),
      nama_customer: user.fullName || 'Customer PawCare',
      no_hp: user.phone || '-',
      email: user.email || '',
      alamat: '',
      address_label: '',
      source: 'mobile_app',
      status: 'active',
      status_delete: false,
    });

    return customer.toObject() as CustomerLean;
  }

  private async nextCode(key: string, prefix: string) {
    const counter = await this.counterModel.findOneAndUpdate(
      { key },
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    );
    return `${prefix}-${String(counter.seq).padStart(6, '0')}`;
  }

  private async countOrders(customer: CustomerLean) {
    return this.orderModel.countDocuments({
      status: 'completed',
      $or: [
        { customerId: this.asObjectId(customer._id) },
        { customerPhone: customer.no_hp },
        { customerPhone: this.normalizePhone(customer.no_hp) },
      ],
    } as Record<string, unknown>);
  }

  private async countBookings(customer: CustomerLean) {
    return this.bookingModel.countDocuments({
      $or: [
        { customerId: this.asObjectId(customer._id) },
        { ownerPhone: customer.no_hp },
        { ownerPhone: this.normalizePhone(customer.no_hp) },
      ],
    } as Record<string, unknown>);
  }

  private getPrimaryAddress(customer: CustomerLean) {
    const addresses = (customer.address_book ?? []) as CustomerAddressLean[];
    return (
      addresses.find((item) => item.is_primary) ??
      addresses[0] ??
      (customer.alamat
        ? ({
            label: customer.address_label || 'Utama',
            address: customer.alamat,
            distance_km: customer.address_distance_km,
            is_primary: true,
          } as CustomerAddressLean)
        : null)
    );
  }

  private resolveBookingAddress(customer: CustomerLean, addressId?: string) {
    const addresses = (customer.address_book ?? []) as CustomerAddressLean[];
    if (addressId) {
      return (
        addresses.find(
          (item) => String(item._id ?? item.id ?? '') === addressId,
        ) ?? this.getPrimaryAddress(customer)
      );
    }
    return this.getPrimaryAddress(customer);
  }

  private petSpeciesLabel(value: string) {
    const labels: Record<string, string> = {
      dog: 'Anjing',
      cat: 'Kucing',
      other: 'Hewan',
    };
    return labels[value] ?? value;
  }

  private ensureOnePrimaryAddress(customer: CustomerDocument) {
    if (!customer.address_book.length) return;
    const hasPrimary = customer.address_book.some((item) =>
      Boolean((item as CustomerAddressLean).is_primary),
    );
    if (!hasPrimary) {
      customer.address_book[0].is_primary = true;
    }
  }

  private syncPrimaryAddress(customer: CustomerDocument) {
    this.ensureOnePrimaryAddress(customer);
    const primary = this.getPrimaryAddress(customer.toObject() as CustomerLean);
    customer.alamat = primary?.address ?? '';
    customer.address_label = primary?.label ?? '';
    customer.address_distance_km = primary?.distance_km;
  }

  private async resolveAddressDistance(dto: {
    address?: string;
    latitude?: number;
    longitude?: number;
  }) {
    const settings = await this.settingsService.getGeneral();
    const storeLat = settings.latitude;
    const storeLng = settings.longitude;
    let destinationLat = dto.latitude;
    let destinationLng = dto.longitude;

    if (
      destinationLat === undefined ||
      destinationLng === undefined ||
      destinationLat === null ||
      destinationLng === null
    ) {
      const geocoded = dto.address
        ? await this.geocodeAddress(dto.address)
        : null;
      destinationLat = geocoded?.latitude;
      destinationLng = geocoded?.longitude;
    }

    if (
      storeLat === null ||
      storeLng === null ||
      destinationLat === undefined ||
      destinationLng === undefined
    ) {
      return undefined;
    }

    return Number(
      this.haversineDistanceKm(
        storeLat,
        storeLng,
        destinationLat,
        destinationLng,
      ).toFixed(2),
    );
  }

  private async geocodeAddress(address: string) {
    const query = address.trim();
    if (!query) return null;
    const base =
      process.env.GEOCODING_BASE_URL ||
      'https://nominatim.openstreetmap.org/search';
    const url = `${base}?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'PawCare/1.0',
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json = (await res.json().catch(() => [])) as Array<{
        lat?: string;
        lon?: string;
      }>;
      const first = json[0];
      if (!first?.lat || !first?.lon) return null;
      return {
        latitude: Number(first.lat),
        longitude: Number(first.lon),
      };
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  private haversineDistanceKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) {
    const radiusKm = 6371;
    const toRad = (value: number) => (value * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return radiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  private toMobileUser(user: UserLean) {
    return {
      id: user.id ?? String(user._id),
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      phone: user.phone ?? '',
      gender: user.gender ?? '',
      roles: user.roles ?? [],
      createdAt: user.createdAt,
    };
  }

  private toMobileCustomer(customer: CustomerLean) {
    return {
      id: customer.id ?? String(customer._id),
      kode_customer: customer.kode_customer,
      nama_customer: customer.nama_customer,
      no_hp: customer.no_hp,
      email: customer.email,
      alamat: customer.alamat,
      address_label: customer.address_label,
      address_distance_km: customer.address_distance_km,
      address_book: (
        (customer.address_book ?? []) as CustomerAddressLean[]
      ).map((address) => this.toMobileAddress(address)),
      source: customer.source,
      status: customer.status,
    };
  }

  private toMobileAddress(address: CustomerAddressLean) {
    return {
      id: address.id ?? String(address._id ?? ''),
      label: address.label ?? 'Rumah',
      address: address.address ?? '',
      notes: address.notes ?? '',
      latitude: address.latitude,
      longitude: address.longitude,
      distance_km: address.distance_km,
      is_primary: Boolean(address.is_primary),
      createdAt: address.createdAt,
      updatedAt: address.updatedAt,
    };
  }

  private toMobilePet(pet: PetLean) {
    return {
      id: pet.id ?? String(pet._id),
      kode_hewan: pet.kode_hewan,
      nama_hewan: pet.nama_hewan,
      jenis: pet.jenis,
      ras: pet.ras,
      gender: pet.gender ?? '',
      tanggal_lahir: pet.tanggal_lahir,
      berat: pet.berat,
      warna: pet.warna,
      foto_url: pet.foto_url,
      catatan_khusus: pet.catatan_khusus,
      status: pet.status,
      last_grooming_at: pet.last_grooming_at,
      last_grooming_service: pet.last_grooming_service,
    };
  }

  private normalizePhone(phone?: string) {
    if (!phone) return '';
    let value = phone.replace(/[\s\-()]/g, '');
    if (value.startsWith('+')) value = value.slice(1);
    if (value.startsWith('0')) value = `62${value.slice(1)}`;
    return value;
  }

  private asObjectId(value: unknown) {
    if (value instanceof Types.ObjectId) return value;
    return new Types.ObjectId(String(value));
  }

  private async getRecommendedProducts(limit: number) {
    const sales = await this.orderModel.aggregate<ProductSalesAgg>([
      { $match: { status: 'completed' } },
      { $unwind: '$items' },
      { $group: { _id: '$items.productId', sold_qty: { $sum: '$items.qty' } } },
      { $sort: { sold_qty: -1 } },
      { $limit: limit },
    ]);

    const productIds = sales
      .map((item) => item._id)
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));

    const products = productIds.length
      ? await this.productModel
          .find({
            _id: { $in: productIds },
            status: 'active',
            status_delete: false,
          })
          .lean<ProductLean[]>()
      : [];

    const productsById = new Map(products.map((p) => [String(p._id), p]));
    const ranked = sales
      .map((item) => {
        const product = productsById.get(item._id);
        return product ? this.toMobileProduct(product, item.sold_qty) : null;
      })
      .filter((item): item is ReturnType<typeof this.toMobileProduct> =>
        Boolean(item),
      );

    if (ranked.length) return ranked;

    const fallback = await this.productModel
      .find({ status: 'active', status_delete: false, stok: { $gt: 0 } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<ProductLean[]>();
    return fallback.map((product) => this.toMobileProduct(product, 0));
  }

  private async getPopularServices(limit: number) {
    const serviceHits = await this.bookingModel.aggregate<ServiceBookingAgg>([
      { $match: { 'serviceSnapshot.serviceId': { $exists: true, $ne: null } } },
      {
        $group: {
          _id: '$serviceSnapshot.serviceId',
          booked_count: { $sum: 1 },
        },
      },
      { $sort: { booked_count: -1 } },
      { $limit: limit },
    ]);

    const serviceIds = serviceHits.map((item) => item._id);
    const services = serviceIds.length
      ? await this.groomingModel
          .find({ _id: { $in: serviceIds }, status: 'active' })
          .lean<GroomingLean[]>()
      : [];
    const servicesById = new Map(services.map((s) => [String(s._id), s]));
    const ranked = serviceHits
      .map((item) => {
        const service = servicesById.get(String(item._id));
        return service
          ? this.toMobileService(service, item.booked_count)
          : null;
      })
      .filter((item): item is ReturnType<typeof this.toMobileService> =>
        Boolean(item),
      );

    if (ranked.length) return ranked;

    const fallback = await this.groomingModel
      .find({ status: 'active' })
      .sort({ sortOrder: 1, createdAt: -1 })
      .limit(limit)
      .lean<GroomingLean[]>();
    return fallback.map((service) => this.toMobileService(service, 0));
  }

  private toMobileProduct(product: ProductLean, soldQty: number) {
    return {
      id: product.id ?? String(product._id),
      kode_produk: product.kode_produk,
      nama_produk: product.nama_produk,
      kategori: product.kategori,
      harga_jual: product.harga_jual,
      stok: product.stok,
      image_path: product.foto_produk || product.foto_url || '',
      sold_qty: soldQty,
    };
  }

  private toMobileService(service: GroomingLean, bookedCount: number) {
    const prices = service.prices ?? [];
    const startingPrice = prices.length
      ? Math.min(...prices.map((price) => price.price))
      : 0;
    return {
      id: service.id ?? String(service._id),
      nama_layanan: service.name,
      kategori: service.category,
      petType: service.petType,
      pricingType: service.pricingType,
      prices: prices.map((price, index) => ({
        index,
        label: price.label,
        condition: price.condition ?? '',
        price: price.price,
        durationMinutes: price.durationMinutes,
      })),
      harga_mulai: startingPrice,
      durasi_menit: service.durationMinutes,
      image_path: service.foto_layanan || service.galleryUrls?.[0] || '',
      booked_count: bookedCount,
    };
  }

  private toMobileBooking(
    booking: TtBooking & {
      _id?: unknown;
      id?: string;
      createdAt?: Date;
      updatedAt?: Date;
    },
  ) {
    return {
      id: booking.id ?? String(booking._id ?? ''),
      petName: booking.petName,
      petType: booking.petType,
      ownerName: booking.ownerName,
      service: booking.service,
      services: booking.services ?? [],
      bookingAt: booking.bookingAt,
      estimatedEndAt: booking.estimatedEndAt,
      status: booking.status,
      price: booking.price,
      deliveryMode: booking.deliveryMode,
      pickupAddress: booking.pickupAddress,
      pickupDistanceKm: booking.pickupDistanceKm,
      pickupFee: booking.pickupFee,
      paymentMethod: booking.mobilePaymentMethod,
      paymentStatus: booking.paymentStatus,
      mobilePaymentMethod: booking.mobilePaymentMethod,
      mobilePaymentProofPath: booking.mobilePaymentProofPath ?? '',
      mobilePaymentProofUploadedAt: booking.mobilePaymentProofUploadedAt,
      deliveryStatus:
        booking.deliveryStatus ??
        (booking.deliveryMode === 'pickup' ? 'Menunggu Jemput' : 'Tidak Ada'),
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
    };
  }

  private slugify(value: string) {
    return value
      .toLowerCase()
      .replace(/&/g, 'dan')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private productCategoryIcon(category: string) {
    const icons: Record<string, string> = {
      Makanan: 'bowl',
      'Pasir & Kandang': 'litter',
      Perawatan: 'spray',
      Aksesoris: 'collar',
      'Vitamin & Obat': 'medicine',
      Lainnya: 'box',
    };
    return icons[category] ?? 'box';
  }

  private productCategoryColor(category: string) {
    const colors: Record<string, string> = {
      Makanan: '#642cff',
      'Pasir & Kandang': '#7b61ff',
      Perawatan: '#ef3f98',
      Aksesoris: '#f08a00',
      'Vitamin & Obat': '#18a957',
      Lainnya: '#3b82f6',
    };
    return colors[category] ?? '#642cff';
  }

  private serviceCategoryName(category: string) {
    const names: Record<string, string> = {
      grooming: 'Grooming',
      treatment: 'Treatment',
      addon: 'Add On',
      package: 'Paket Grooming',
    };
    return names[category] ?? category;
  }

  private serviceCategoryIcon(category: string) {
    const icons: Record<string, string> = {
      grooming: 'scissors',
      treatment: 'stethoscope',
      addon: 'sparkles',
      package: 'home',
    };
    return icons[category] ?? 'scissors';
  }

  private serviceCategoryColor(category: string) {
    const colors: Record<string, string> = {
      grooming: '#642cff',
      treatment: '#2d8cff',
      addon: '#ef3f98',
      package: '#f08a00',
    };
    return colors[category] ?? '#642cff';
  }

  private serviceCategoryDescription(category: string) {
    const descriptions: Record<string, string> = {
      grooming: 'Mandi, cukur, nail cut, dll',
      treatment: 'Perawatan kesehatan ringan',
      addon: 'Tambahan layanan grooming',
      package: 'Bundling layanan hemat',
    };
    return descriptions[category] ?? 'Layanan PawCare';
  }
}
