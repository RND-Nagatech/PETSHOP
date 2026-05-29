import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const supplierStatuses = ['active', 'inactive'] as const;
export type SupplierStatus = (typeof supplierStatuses)[number];

@Schema({ collection: 'mst_suppliers', timestamps: true, versionKey: false })
export class Supplier {
  @Prop({ required: true, unique: true, trim: true })
  kode_supplier!: string;

  @Prop({ required: true, trim: true })
  nama_supplier!: string;

  @Prop({ trim: true, default: '' })
  no_hp!: string;

  @Prop({ trim: true, lowercase: true, default: '' })
  email!: string;

  @Prop({ trim: true, default: '' })
  alamat!: string;

  @Prop({ trim: true, default: '' })
  catatan!: string;

  @Prop({ enum: supplierStatuses, default: 'active' })
  status!: SupplierStatus;

  @Prop({ default: false })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;
}

export type SupplierDocument = HydratedDocument<Supplier>;
export const SupplierSchema = SchemaFactory.createForClass(Supplier);
SupplierSchema.index({ status_delete: 1, status: 1 });
SupplierSchema.index({
  nama_supplier: 'text',
  kode_supplier: 'text',
  no_hp: 'text',
});
