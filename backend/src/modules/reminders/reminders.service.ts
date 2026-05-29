import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import {
  Customer,
  CustomerDocument,
} from '../customers/schemas/customer.schema';
import { Pet, PetDocument } from '../pets/schemas/pet.schema';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { ListRemindersDto } from './dto/list-reminders.dto';
import { MobileCreateReminderDto } from './dto/mobile-create-reminder.dto';
import { UpdateReminderDto } from './dto/update-reminder.dto';
import {
  Reminder,
  ReminderDocument,
  ReminderRepeat,
  ReminderStatus,
} from './schemas/reminder.schema';
import { User, UserDocument } from '../../database/schemas/user.schema';

type ReminderLean = Reminder & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
  customerId?: (Customer & { _id?: unknown; id?: string }) | Types.ObjectId;
  petId?: (Pet & { _id?: unknown; id?: string }) | Types.ObjectId;
};

@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);

  constructor(
    @InjectModel(Reminder.name)
    private readonly reminderModel: Model<ReminderDocument>,
    @InjectModel(Customer.name)
    private readonly customerModel: Model<CustomerDocument>,
    @InjectModel(Pet.name)
    private readonly petModel: Model<PetDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly whatsappService: WhatsappService,
    private readonly auditService: AuditService,
  ) {}

  async findAll(query: ListRemindersDto) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit ?? 10)));
    const filter = this.buildFilter(query);
    const [items, total, summary] = await Promise.all([
      this.reminderModel
        .find(filter)
        .populate(
          'customerId',
          'kode_customer nama_customer no_hp email alamat',
        )
        .populate(
          'petId',
          'kode_hewan nama_hewan jenis ras last_grooming_at last_grooming_service',
        )
        .sort({ scheduledAt: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<ReminderLean[]>(),
      this.reminderModel.countDocuments(filter),
      this.getSummary(),
    ]);

    return {
      items: items.map((item) => this.toResponse(item)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      summary,
    };
  }

  async getSummary() {
    const now = new Date();
    const in7Days = new Date(now);
    in7Days.setDate(in7Days.getDate() + 7);
    const base = { status_delete: { $ne: true } };
    const [total, upcoming, overdue, completed] = await Promise.all([
      this.reminderModel.countDocuments(base),
      this.reminderModel.countDocuments({
        ...base,
        status: 'scheduled',
        scheduledAt: { $gte: now, $lte: in7Days },
      }),
      this.reminderModel.countDocuments({
        ...base,
        status: { $in: ['scheduled', 'failed'] },
        scheduledAt: { $lt: now },
      }),
      this.reminderModel.countDocuments({
        ...base,
        status: { $in: ['sent', 'completed'] },
      }),
    ]);
    return { total, upcoming, overdue, completed };
  }

  async findById(id: string) {
    const reminder = await this.findReminder(id);
    return this.toResponse(reminder);
  }

  async create(dto: CreateReminderDto, actorId?: string) {
    const payload = await this.resolveWritePayload(dto, actorId);
    const reminder = await this.reminderModel.create(
      payload as Partial<Reminder>,
    );
    await this.auditService.log({
      actorId,
      action: 'reminder.created',
      resource: 'tt_reminders',
      resourceId: reminder.id,
      meta: { title: reminder.title, phone: reminder.phone },
    });
    return this.findById(reminder.id);
  }

  async createMobile(dto: MobileCreateReminderDto, userId: string) {
    const user = await this.userModel.findById(userId).lean<User>();
    const customer = await this.findCustomerForMobileUser(user);
    if (!customer) {
      throw new BadRequestException('Customer belum terhubung ke akun ini');
    }
    return this.create(
      {
        ...dto,
        customerId: String(customer._id),
        phone: customer.no_hp,
        targetName: customer.nama_customer,
      },
      userId,
    );
  }

  async findMobile(userId: string) {
    const user = await this.userModel.findById(userId).lean<User>();
    const customer = await this.findCustomerForMobileUser(user);
    if (!customer) return [];
    const reminders = await this.reminderModel
      .find({
        customerId: customer._id as Types.ObjectId,
        status_delete: { $ne: true },
      })
      .populate('customerId', 'kode_customer nama_customer no_hp email alamat')
      .populate(
        'petId',
        'kode_hewan nama_hewan jenis ras last_grooming_at last_grooming_service',
      )
      .sort({ scheduledAt: 1 })
      .lean<ReminderLean[]>();
    return reminders.map((item) => this.toResponse(item));
  }

  async update(id: string, dto: UpdateReminderDto, actorId?: string) {
    const current = await this.findReminder(id);
    this.assertEditable(current.status);
    const payload = await this.resolveWritePayload(dto, actorId, current);
    const reminder = await this.reminderModel.findOneAndUpdate(
      { _id: id, status_delete: { $ne: true } },
      { $set: payload },
      { new: true },
    );
    if (!reminder) throw new NotFoundException('Pengingat tidak ditemukan');
    await this.auditService.log({
      actorId,
      action: 'reminder.updated',
      resource: 'tt_reminders',
      resourceId: reminder.id,
      meta: { title: reminder.title, status: reminder.status },
    });
    return this.findById(reminder.id);
  }

  async markCompleted(id: string, actorId?: string) {
    const current = await this.findReminder(id);
    this.assertEditable(current.status);
    const reminder = await this.reminderModel.findOneAndUpdate(
      { _id: id, status_delete: { $ne: true } },
      { $set: { status: 'completed', completedAt: new Date() } },
      { new: true },
    );
    if (!reminder) throw new NotFoundException('Pengingat tidak ditemukan');
    await this.auditService.log({
      actorId,
      action: 'reminder.completed',
      resource: 'tt_reminders',
      resourceId: reminder.id,
      meta: { title: reminder.title },
    });
    return this.findById(reminder.id);
  }

  async softDelete(id: string, actorId?: string) {
    const current = await this.findReminder(id);
    this.assertEditable(current.status);
    const reminder = await this.reminderModel.findOneAndUpdate(
      { _id: id, status_delete: { $ne: true } },
      {
        $set: {
          status_delete: true,
          status: 'cancelled',
          deletedAt: new Date(),
        },
      },
      { new: true },
    );
    if (!reminder) throw new NotFoundException('Pengingat tidak ditemukan');
    await this.auditService.log({
      actorId,
      action: 'reminder.deleted',
      resource: 'tt_reminders',
      resourceId: reminder.id,
      meta: { title: reminder.title },
    });
    return this.toResponse(reminder);
  }

  async sendNow(id: string, actorId?: string) {
    const current = await this.findReminder(id);
    if (current.status !== 'failed') {
      throw new BadRequestException(
        'Kirim manual hanya tersedia untuk pengingat yang gagal',
      );
    }
    const reminder = await this.reminderModel.findOneAndUpdate(
      {
        _id: id,
        status_delete: { $ne: true },
        status: 'failed',
      },
      { $set: { status: 'processing' } },
      { new: true },
    );
    if (!reminder) throw new NotFoundException('Pengingat tidak ditemukan');
    await this.deliver(reminder);
    await this.auditService.log({
      actorId,
      action: 'reminder.sent_now',
      resource: 'tt_reminders',
      resourceId: reminder.id,
      meta: { title: reminder.title, phone: reminder.phone },
    });
    return this.findById(reminder.id);
  }

  async processDueReminders(limit = 25) {
    const due = await this.reminderModel
      .find({
        status_delete: { $ne: true },
        status: 'scheduled',
        scheduledAt: { $lte: new Date() },
      })
      .sort({ scheduledAt: 1 })
      .limit(limit);

    for (const item of due) {
      const locked = await this.reminderModel.findOneAndUpdate(
        { _id: item._id, status: 'scheduled' },
        { $set: { status: 'processing' } },
        { new: true },
      );
      if (!locked) continue;
      await this.deliver(locked).catch((err) => {
        this.logger.error(`Reminder ${locked.id} failed`, err as Error);
      });
    }
  }

  private async deliver(reminder: ReminderDocument) {
    try {
      const result = await this.whatsappService.sendText(
        reminder.phone,
        reminder.message,
        {
          type: 'grooming_reminder',
          customerId: reminder.customerId
            ? String(reminder.customerId)
            : undefined,
          petId: reminder.petId ? String(reminder.petId) : undefined,
        },
      );
      const nextDate = this.nextScheduledAt(
        reminder.scheduledAt,
        reminder.repeat,
      );
      const now = new Date();
      const updateSet: Record<string, unknown> = {
        status: nextDate ? 'scheduled' : 'completed',
        scheduledAt: nextDate ?? reminder.scheduledAt,
        sentAt: now,
        failedReason: '',
        providerResponse: result.providerResponse,
      };
      if (!nextDate) updateSet.completedAt = now;
      await this.reminderModel.updateOne(
        { _id: reminder._id },
        { $set: updateSet },
      );
    } catch (err) {
      await this.reminderModel.updateOne(
        { _id: reminder._id },
        {
          $set: {
            status: 'failed',
            failedReason:
              err instanceof Error ? err.message : 'Gagal kirim WhatsApp',
          },
        },
      );
      throw new BadGatewayException('Gagal mengirim pengingat WhatsApp');
    }
  }

  private async resolveWritePayload(
    dto: Partial<CreateReminderDto & UpdateReminderDto>,
    actorId?: string,
    current?: ReminderLean,
  ) {
    let customer: (Customer & { _id?: unknown; id?: string }) | null = null;
    let pet:
      | (Pet & { _id?: unknown; id?: string; customer_id?: unknown })
      | null = null;

    if (dto.petId) {
      pet = await this.petModel
        .findOne({ _id: dto.petId, status_delete: { $ne: true } })
        .lean();
      if (!pet) throw new BadRequestException('Hewan tidak ditemukan');
      customer = await this.customerModel
        .findOne({ _id: pet.customer_id, status_delete: { $ne: true } })
        .lean();
    }

    if (dto.customerId && !customer) {
      customer = await this.customerModel
        .findOne({ _id: dto.customerId, status_delete: { $ne: true } })
        .lean();
    }

    if (dto.customerId && !customer) {
      throw new BadRequestException('Customer tidak ditemukan');
    }

    const scheduledAt = dto.scheduledAt
      ? new Date(dto.scheduledAt)
      : current?.scheduledAt;
    if (!scheduledAt || Number.isNaN(scheduledAt.getTime())) {
      throw new BadRequestException('Waktu pengingat tidak valid');
    }

    const phone = dto.phone || customer?.no_hp || current?.phone;
    if (!phone) throw new BadRequestException('Nomor tujuan belum tersedia');

    return {
      ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
      ...(dto.description !== undefined
        ? { description: dto.description }
        : {}),
      ...(dto.message !== undefined ? { message: dto.message } : {}),
      ...(dto.type !== undefined ? { type: dto.type } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(customer?._id ? { customerId: customer._id as Types.ObjectId } : {}),
      ...(pet?._id ? { petId: pet._id as Types.ObjectId } : {}),
      targetName:
        dto.targetName ||
        pet?.nama_hewan ||
        customer?.nama_customer ||
        current?.targetName ||
        'Customer',
      phone,
      channel: dto.channel ?? current?.channel ?? 'whatsapp',
      scheduledAt,
      repeat: dto.repeat ?? current?.repeat ?? 'none',
      remindBeforeMinutes:
        dto.remindBeforeMinutes ?? current?.remindBeforeMinutes ?? 0,
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(actorId ? { createdBy: new Types.ObjectId(actorId) } : {}),
    };
  }

  private buildFilter(query: ListRemindersDto) {
    const now = new Date();
    const filter: Record<string, unknown> = { status_delete: { $ne: true } };
    if (query.search) {
      const re = new RegExp(query.search, 'i');
      filter.$or = [
        { title: re },
        { description: re },
        { targetName: re },
        { phone: re },
      ];
    }
    if (query.type) filter.type = query.type;
    if (query.status) filter.status = query.status;
    if (query.tab === 'upcoming') {
      filter.status = 'scheduled';
      filter.scheduledAt = { $gte: now };
    }
    if (query.tab === 'overdue') {
      filter.status = { $in: ['scheduled', 'failed'] };
      filter.scheduledAt = { $lt: now };
    }
    if (query.tab === 'completed')
      filter.status = { $in: ['sent', 'completed'] };
    if (query.startDate || query.endDate) {
      const range: Record<string, Date> = {};
      if (query.startDate) range.$gte = new Date(query.startDate);
      if (query.endDate) range.$lte = new Date(query.endDate);
      filter.scheduledAt = range;
    }
    return filter;
  }

  private async findReminder(id: string) {
    const reminder = await this.reminderModel
      .findOne({ _id: id, status_delete: { $ne: true } })
      .populate('customerId', 'kode_customer nama_customer no_hp email alamat')
      .populate(
        'petId',
        'kode_hewan nama_hewan jenis ras last_grooming_at last_grooming_service',
      )
      .lean<ReminderLean>();
    if (!reminder) throw new NotFoundException('Pengingat tidak ditemukan');
    return reminder;
  }

  private async findCustomerForMobileUser(user?: User | null) {
    if (!user) return null;
    const conditions = [
      ...(user.phone ? [{ no_hp: user.phone }] : []),
      ...(user.email ? [{ email: user.email }] : []),
    ];
    if (!conditions.length) return null;
    return this.customerModel
      .findOne({ $or: conditions, status_delete: { $ne: true } })
      .lean<Customer & { _id?: unknown; id?: string }>();
  }

  private nextScheduledAt(date: Date, repeat: ReminderRepeat) {
    if (repeat === 'none') return null;
    const next = new Date(date);
    if (repeat === 'daily') next.setDate(next.getDate() + 1);
    if (repeat === 'weekly') next.setDate(next.getDate() + 7);
    if (repeat === 'monthly') next.setMonth(next.getMonth() + 1);
    if (repeat === 'yearly') next.setFullYear(next.getFullYear() + 1);
    return next;
  }

  private assertEditable(status: ReminderStatus) {
    if (['sent', 'completed', 'cancelled'].includes(status)) {
      throw new BadRequestException(
        'Pengingat sudah selesai dan tidak bisa diubah',
      );
    }
  }

  private toResponse(reminder: ReminderLean | ReminderDocument) {
    const customer = this.isPopulatedCustomer(reminder.customerId)
      ? reminder.customerId
      : null;
    const pet = this.isPopulatedPet(reminder.petId) ? reminder.petId : null;
    return {
      id: reminder.id ?? String(reminder._id),
      title: reminder.title,
      description: reminder.description,
      message: reminder.message,
      type: reminder.type,
      category: reminder.category,
      customerId: customer?.id ?? String(reminder.customerId ?? ''),
      petId: pet?.id ?? String(reminder.petId ?? ''),
      targetName: reminder.targetName,
      phone: reminder.phone,
      channel: reminder.channel,
      scheduledAt: reminder.scheduledAt,
      repeat: reminder.repeat,
      remindBeforeMinutes: reminder.remindBeforeMinutes,
      status: reminder.status,
      sentAt: reminder.sentAt,
      completedAt: reminder.completedAt,
      failedReason: reminder.failedReason,
      customer: customer
        ? {
            id: customer.id ?? String(customer._id),
            kode_customer: customer.kode_customer,
            nama_customer: customer.nama_customer,
            no_hp: customer.no_hp,
            email: customer.email,
            alamat: customer.alamat,
          }
        : null,
      pet: pet
        ? {
            id: pet.id ?? String(pet._id),
            kode_hewan: pet.kode_hewan,
            nama_hewan: pet.nama_hewan,
            jenis: pet.jenis,
            ras: pet.ras,
            last_grooming_at: pet.last_grooming_at,
            last_grooming_service: pet.last_grooming_service,
          }
        : null,
      createdAt: (reminder as ReminderLean).createdAt,
      updatedAt: (reminder as ReminderLean).updatedAt,
    };
  }

  private isPopulatedCustomer(
    value: unknown,
  ): value is Customer & { _id?: unknown; id?: string } {
    return Boolean(
      value && typeof value === 'object' && 'nama_customer' in value,
    );
  }

  private isPopulatedPet(
    value: unknown,
  ): value is Pet & { _id?: unknown; id?: string } {
    return Boolean(value && typeof value === 'object' && 'nama_hewan' in value);
  }
}
