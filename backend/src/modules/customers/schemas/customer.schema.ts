import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const customerSources = ['admin', 'mobile_app', 'import'] as const;
export type CustomerSource = (typeof customerSources)[number];

export const customerStatuses = ['active', 'inactive'] as const;
export type CustomerStatus = (typeof customerStatuses)[number];

export type CustomerDocument = HydratedDocument<Customer>;

@Schema({ _id: true, versionKey: false })
export class CustomerAddress {
  @Prop({ trim: true, default: 'Rumah' })
  label!: string;

  @Prop({ required: true, trim: true })
  address!: string;

  @Prop({ trim: true, default: '' })
  notes!: string;

  @Prop({ type: Number })
  latitude?: number;

  @Prop({ type: Number })
  longitude?: number;

  @Prop({ type: Number, min: 0 })
  distance_km?: number;

  @Prop({ type: Boolean, default: false })
  is_primary!: boolean;

  @Prop({ type: Date, default: Date.now })
  createdAt!: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt!: Date;
}

export const CustomerAddressSchema =
  SchemaFactory.createForClass(CustomerAddress);

@Schema({ collection: 'mst_customers', timestamps: true, versionKey: false })
export class Customer {
  @Prop({ type: Types.ObjectId, ref: 'User', index: true, sparse: true })
  userId?: Types.ObjectId;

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

  @Prop({ trim: true, default: '' })
  address_label!: string;

  @Prop({ min: 0 })
  address_distance_km?: number;

  @Prop({ type: [CustomerAddressSchema], default: [] })
  address_book!: CustomerAddress[];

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
