import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { Counter, CounterDocument } from '../customers/schemas/counter.schema';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { ListSuppliersDto } from './dto/list-suppliers.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { Supplier, SupplierDocument } from './schemas/supplier.schema';

type SupplierWithId = Supplier & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

@Injectable()
export class SuppliersService {
  constructor(
    @InjectModel(Supplier.name)
    private readonly supplierModel: Model<SupplierDocument>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<CounterDocument>,
    private readonly auditService: AuditService,
  ) {}

  async findAll(query: ListSuppliersDto) {
    const filter: Record<string, unknown> = { status_delete: false };
    if (query.status) filter.status = query.status;
    if (query.search) {
      const pattern = new RegExp(query.search, 'i');
      filter.$or = [
        { kode_supplier: pattern },
        { nama_supplier: pattern },
        { no_hp: pattern },
        { email: pattern },
      ];
    }

    const suppliers = await this.supplierModel
      .find(filter)
      .sort({ updatedAt: -1 })
      .lean<SupplierWithId[]>();
    return suppliers.map((supplier) => this.toResponse(supplier));
  }

  async getSummary() {
    const base = { status_delete: false };
    const [total, active, inactive] = await Promise.all([
      this.supplierModel.countDocuments(base),
      this.supplierModel.countDocuments({ ...base, status: 'active' }),
      this.supplierModel.countDocuments({ ...base, status: 'inactive' }),
    ]);
    return { total, active, inactive };
  }

  async create(dto: CreateSupplierDto, actorId?: string) {
    const kodeSupplier = await this.nextCode();
    const supplier = await this.supplierModel.create({
      kode_supplier: kodeSupplier,
      nama_supplier: dto.nama_supplier,
      no_hp: dto.no_hp ?? '',
      email: dto.email ?? '',
      alamat: dto.alamat ?? '',
      catatan: dto.catatan ?? '',
      status: dto.status ?? 'active',
      status_delete: false,
    });

    await this.auditService.log({
      actorId,
      action: 'supplier.created',
      resource: 'mst_suppliers',
      resourceId: supplier.id,
      meta: { kodeSupplier },
    });
    return this.toResponse(supplier);
  }

  async update(id: string, dto: UpdateSupplierDto, actorId?: string) {
    const supplier = await this.supplierModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: dto },
      { new: true },
    );
    if (!supplier) throw new NotFoundException('Supplier tidak ditemukan');

    await this.auditService.log({
      actorId,
      action: 'supplier.updated',
      resource: 'mst_suppliers',
      resourceId: supplier.id,
      meta: { kodeSupplier: supplier.kode_supplier },
    });
    return this.toResponse(supplier);
  }

  async softDelete(id: string, actorId?: string) {
    const supplier = await this.supplierModel.findOneAndUpdate(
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
    if (!supplier) throw new NotFoundException('Supplier tidak ditemukan');

    await this.auditService.log({
      actorId,
      action: 'supplier.deleted',
      resource: 'mst_suppliers',
      resourceId: supplier.id,
      meta: { kodeSupplier: supplier.kode_supplier },
    });
    return this.toResponse(supplier);
  }

  private async nextCode() {
    const counter = await this.counterModel.findOneAndUpdate(
      { key: 'supplier' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    );
    return `SUP-${String(counter.seq).padStart(6, '0')}`;
  }

  private toResponse(supplier: SupplierWithId) {
    return { id: supplier.id ?? String(supplier._id), ...supplier };
  }
}
