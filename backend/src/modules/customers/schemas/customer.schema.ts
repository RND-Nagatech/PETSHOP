import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const customerSources = ['admin', 'mobile_app', 'import'] as const;
export type CustomerSource = (typeof customerSources)[number];

export const customerStatuses = ['active', 'inactive'] as const;
export type CustomerStatus = (typeof customerStatuses)[number];

export type CustomerDocument = HydratedDocument<Customer>;

@Schema({ collection: 'mst_customers', timestamps: true, versionKey: false })
export class Customer {
  @Prop({ required: true, unique: true, trim: true })
  kode_customer!: string;

  @Prop({ required: true, trim: true })
  nama_customer!: string;

  @Prop({ required: true, trim: true, index: true })
  no_hp!: string;

  @Prop({ trim: true, default: '' })
  email!: string;

  @Prop({ trim: true, default: '' })
  alamat!: string;

  @Prop({ enum: customerSources, default: 'admin', index: true })
  source!: CustomerSource;

  @Prop({ enum: customerStatuses, default: 'active', index: true })
  status!: CustomerStatus;

  @Prop({ default: false, index: true })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);
CustomerSchema.index({ kode_customer: 1, status_delete: 1 });
CustomerSchema.index({
  nama_customer: 'text',
  no_hp: 'text',
  kode_customer: 'text',
});
