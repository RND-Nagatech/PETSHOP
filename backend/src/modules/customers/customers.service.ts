import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { CreatePetDto } from '../pets/dto/create-pet.dto';
import { UpdatePetDto } from '../pets/dto/update-pet.dto';
import { Customer, CustomerDocument } from './schemas/customer.schema';
import { Counter, CounterDocument } from './schemas/counter.schema';
import { Pet, PetDocument } from '../pets/schemas/pet.schema';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { ListCustomerPetsDto } from './dto/list-customer-pets.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { WhatsappService } from '../whatsapp/whatsapp.service';

type PopulatedPet = Pet & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
  customer_id?: Customer & { _id?: unknown; id?: string };
};

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name)
    private readonly customerModel: Model<CustomerDocument>,
    @InjectModel(Pet.name)
    private readonly petModel: Model<PetDocument>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<CounterDocument>,
    private readonly auditService: AuditService,
    private readonly whatsappService: WhatsappService,
  ) {}

  async findPets(query: ListCustomerPetsDto) {
    const filter: Record<string, unknown> = { status_delete: false };
    const customerFilter: Record<string, unknown> = { status_delete: false };

    if (query.jenis) filter.jenis = query.jenis;
    if (query.status) filter.status = query.status;
    if (query.source) customerFilter.source = query.source;

    if (query.search || query.source) {
      const customerIds = await this.findMatchingCustomerIds(
        query.search,
        customerFilter,
      );
      if (query.search) {
        const re = new RegExp(query.search, 'i');
        filter.$or = [
          { kode_hewan: re },
          { nama_hewan: re },
          { ras: re },
          { customer_id: { $in: customerIds } },
        ];
      } else {
        filter.customer_id = { $in: customerIds };
      }
    }

    const pets = await this.petModel
      .find(filter)
      .limit(query.limit ?? 0)
      .populate({
        path: 'customer_id',
        match: customerFilter,
        select:
          'kode_customer nama_customer no_hp email alamat source status status_delete',
      })
      .sort({ updatedAt: -1 })
      .lean<PopulatedPet[]>();

    return pets
      .filter((pet) => pet.customer_id && !pet.customer_id.status_delete)
      .map((pet) => this.toPetResponse(pet));
  }

  async getSummary() {
    const baseFilter = { status_delete: false };
    const [total, dogs, cats, active, inactive] = await Promise.all([
      this.petModel.countDocuments(baseFilter),
      this.petModel.countDocuments({ ...baseFilter, jenis: 'dog' }),
      this.petModel.countDocuments({ ...baseFilter, jenis: 'cat' }),
      this.petModel.countDocuments({ ...baseFilter, status: 'active' }),
      this.petModel.countDocuments({ ...baseFilter, status: 'inactive' }),
    ]);

    return { total, dogs, cats, active, inactive };
  }

  async create(dto: CreateCustomerDto, actorId?: string) {
    const customer = await this.customerModel.create({
      kode_customer: await this.nextCode('customer', 'CUS'),
      nama_customer: dto.nama_customer,
      no_hp: dto.no_hp,
      email: dto.email ?? '',
      alamat: dto.alamat ?? '',
      source: dto.source ?? 'admin',
      status: 'active',
      status_delete: false,
    });

    const pet = await this.petModel.create({
      kode_hewan: await this.nextCode('pet', 'PET'),
      customer_id: customer._id,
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

    await this.auditService.log({
      actorId,
      action: 'customer_pet.created',
      resource: 'mst_customers',
      resourceId: customer.id,
      meta: { customerCode: customer.kode_customer, petCode: pet.kode_hewan },
    });

    return this.findPetById(pet.id);
  }

  async updateCustomer(id: string, dto: UpdateCustomerDto, actorId?: string) {
    const customer = await this.customerModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: dto },
      { new: true },
    );

    if (!customer) throw new NotFoundException('Customer tidak ditemukan');

    await this.auditService.log({
      actorId,
      action: 'customer.updated',
      resource: 'mst_customers',
      resourceId: customer.id,
      meta: { customerCode: customer.kode_customer },
    });

    return customer.toObject();
  }

  async softDeleteCustomer(id: string, actorId?: string) {
    const deletedAt = new Date();
    const customer = await this.customerModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: { status_delete: true, status: 'inactive', deletedAt } },
      { new: true },
    );

    if (!customer) throw new NotFoundException('Customer tidak ditemukan');

    await this.petModel.updateMany(
      { customer_id: customer._id, status_delete: false },
      { $set: { status_delete: true, status: 'inactive', deletedAt } },
    );

    await this.auditService.log({
      actorId,
      action: 'customer.deleted',
      resource: 'mst_customers',
      resourceId: customer.id,
      meta: { customerCode: customer.kode_customer },
    });

    return customer.toObject();
  }

  async addPet(customerId: string, dto: CreatePetDto, actorId?: string) {
    const customer = await this.customerModel.findOne({
      _id: customerId,
      status_delete: false,
    });
    if (!customer) throw new NotFoundException('Customer tidak ditemukan');

    const pet = await this.petModel.create({
      kode_hewan: await this.nextCode('pet', 'PET'),
      customer_id: customer._id,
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

    await this.auditService.log({
      actorId,
      action: 'pet.created',
      resource: 'mst_pets',
      resourceId: pet.id,
      meta: { petCode: pet.kode_hewan, customerCode: customer.kode_customer },
    });

    return this.findPetById(pet.id);
  }

  async updatePet(id: string, dto: UpdatePetDto, actorId?: string) {
    const patch = {
      ...dto,
      tanggal_lahir: dto.tanggal_lahir
        ? new Date(dto.tanggal_lahir)
        : undefined,
    };
    if (dto.tanggal_lahir === undefined) delete patch.tanggal_lahir;

    const pet = await this.petModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: patch },
      { new: true },
    );

    if (!pet) throw new NotFoundException('Hewan tidak ditemukan');

    await this.auditService.log({
      actorId,
      action: 'pet.updated',
      resource: 'mst_pets',
      resourceId: pet.id,
      meta: { petCode: pet.kode_hewan },
    });

    return this.findPetById(pet.id);
  }

  async softDeletePet(id: string, actorId?: string) {
    const pet = await this.petModel.findOneAndUpdate(
      { _id: id, status_delete: false },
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

    await this.auditService.log({
      actorId,
      action: 'pet.deleted',
      resource: 'mst_pets',
      resourceId: pet.id,
      meta: { petCode: pet.kode_hewan },
    });

    return pet.toObject();
  }

  async findPetById(id: string) {
    const pet = await this.petModel
      .findOne({ _id: id, status_delete: false })
      .populate({
        path: 'customer_id',
        select:
          'kode_customer nama_customer no_hp email alamat source status status_delete',
      })
      .lean<PopulatedPet>();

    if (!pet || !pet.customer_id || pet.customer_id.status_delete) {
      throw new NotFoundException('Hewan tidak ditemukan');
    }

    return this.toPetResponse(pet);
  }

  async getPetHistory(id: string) {
    await this.findPetById(id);
    return [];
  }

  async sendGroomingReminder(id: string, actorId?: string) {
    const pet = await this.findPetById(id);
    if (!pet.customer?.no_hp) {
      throw new BadRequestException('Nomor HP owner belum tersedia');
    }

    const lastGroomingDate = this.formatIndonesianDate(pet.last_grooming_at);
    const message = [
      `Halo ${pet.customer.nama_customer}, ini pengingat dari PawCare.`,
      '',
      `Terakhir kali ${pet.nama_hewan} grooming pada ${lastGroomingDate}${pet.last_grooming_service ? ` dengan layanan ${pet.last_grooming_service}` : ''}.`,
      'Ayo segera ke PawCare untuk melakukan grooming kembali agar hewan kesayangan tetap sehat, bersih, dan nyaman.',
      '',
      'Terima kasih.',
    ].join('\n');

    try {
      const result = await this.whatsappService.sendText(
        pet.customer.no_hp,
        message,
        {
          type: 'grooming_reminder',
          customerId: pet.customer.id,
          petId: pet.id,
        },
      );

      await this.auditService.log({
        actorId,
        action: 'pet.grooming_reminder.sent',
        resource: 'mst_pets',
        resourceId: pet.id,
        meta: {
          petCode: pet.kode_hewan,
          customerCode: pet.customer.kode_customer,
          phone: result.phone,
        },
      });

      return {
        phone: result.phone,
        message,
        pet,
      };
    } catch {
      throw new BadGatewayException('Gagal mengirim pesan WhatsApp pengingat');
    }
  }

  private async findMatchingCustomerIds(
    search: string | undefined,
    baseFilter: Record<string, unknown>,
  ) {
    const filter: Record<string, unknown> = { ...baseFilter };
    if (search) {
      const re = new RegExp(search, 'i');
      filter.$or = [
        { kode_customer: re },
        { nama_customer: re },
        { no_hp: re },
      ];
    }

    const customers = await this.customerModel
      .find(filter)
      .select('_id')
      .lean();
    return customers.map((customer) => customer._id);
  }

  private async nextCode(key: string, prefix: string) {
    const counter = await this.counterModel.findOneAndUpdate(
      { key },
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    );
    return `${prefix}-${String(counter.seq).padStart(6, '0')}`;
  }

  private toPetResponse(pet: PopulatedPet) {
    const customer = pet.customer_id;
    const id = pet.id ?? String(pet._id);
    const customerId = customer?.id ?? String(customer?._id ?? '');
    return {
      id,
      kode_hewan: pet.kode_hewan,
      nama_hewan: pet.nama_hewan,
      jenis: pet.jenis,
      ras: pet.ras,
      gender: pet.gender,
      tanggal_lahir: pet.tanggal_lahir,
      berat: pet.berat,
      warna: pet.warna,
      foto_url: pet.foto_url,
      catatan_khusus: pet.catatan_khusus,
      status: pet.status,
      status_delete: pet.status_delete,
      last_grooming_at: pet.last_grooming_at,
      last_grooming_service: pet.last_grooming_service,
      createdAt: pet.createdAt,
      updatedAt: pet.updatedAt,
      customer: customer
        ? {
            id: customerId,
            kode_customer: customer.kode_customer,
            nama_customer: customer.nama_customer,
            no_hp: customer.no_hp,
            email: customer.email,
            alamat: customer.alamat,
            source: customer.source,
            status: customer.status,
            status_delete: customer.status_delete,
          }
        : null,
    };
  }

  private formatIndonesianDate(value?: string | Date) {
    if (!value) return 'belum tercatat';
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(value));
  }

  async searchCustomers(search?: string) {
    const filter: Record<string, unknown> = { status_delete: false };
    if (search) {
      const re = new RegExp(search, 'i');
      filter.$or = [
        { nama_customer: re },
        { no_hp: re },
        { kode_customer: re },
      ];
    }
    const customers = await this.customerModel
      .find(filter)
      .select('id kode_customer nama_customer no_hp email source')
      .sort({ nama_customer: 1 })
      .limit(20)
      .lean();
    return customers.map((c) => ({
      id: String(c._id),
      kode_customer: c.kode_customer,
      nama_customer: c.nama_customer,
      no_hp: c.no_hp,
      email: c.email,
      source: c.source,
    }));
  }
}
