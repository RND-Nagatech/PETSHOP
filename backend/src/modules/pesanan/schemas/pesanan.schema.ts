import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const pesananStatuses = [
  'menunggu_pembayaran',
  'menunggu',
  'diproses',
  'dikirim',
  'selesai',
  'dibatalkan',
] as const;
export type PesananStatus = (typeof pesananStatuses)[number];

export const pesananPaymentMethods = ['qris', 'cod'] as const;
export type PesananPaymentMethod = (typeof pesananPaymentMethods)[number];

export const pesananPaymentStatuses = [
  'menunggu_pembayaran',
  'menunggu_verifikasi',
  'lunas',
  'gagal',
] as const;
export type PesananPaymentStatus = (typeof pesananPaymentStatuses)[number];

export interface PesananItem {
  productId: string;
  kode_produk: string;
  nama_produk: string;
  kategori: string;
  satuan: string;
  foto_url: string;
  harga_jual: number;
  qty: number;
  subtotal: number;
}

export interface PesananShippingAddress {
  label?: string;
  receiverName?: string;
  receiverPhone?: string;
  address?: string;
  distanceKm?: number;
}

@Schema({ collection: 'tt_pesanan', timestamps: true, versionKey: false })
export class Pesanan {
  @Prop({ required: true, unique: true, trim: true })
  no_pesanan!: string;

  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Customer', index: true })
  customerId!: Types.ObjectId;

  @Prop({ trim: true, default: '' })
  customerName!: string;

  @Prop({ trim: true, default: '' })
  customerPhone!: string;

  @Prop({ trim: true, default: '' })
  customerEmail!: string;

  @Prop({ type: String, enum: ['mobile', 'admin'], default: 'mobile' })
  source!: 'mobile' | 'admin';

  @Prop({
    type: [
      {
        productId: { type: String, required: true },
        kode_produk: { type: String, required: true },
        nama_produk: { type: String, required: true },
        kategori: { type: String, default: '' },
        satuan: { type: String, default: 'pcs' },
        foto_url: { type: String, default: '' },
        harga_jual: { type: Number, required: true, min: 0 },
        qty: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true, min: 0 },
      },
    ],
    default: [],
  })
  items!: PesananItem[];

  @Prop({ required: true, min: 0 })
  subtotal!: number;

  @Prop({ default: 0, min: 0 })
  discount!: number;

  @Prop({ default: 0, min: 0 })
  shippingFee!: number;

  @Prop({ required: true, min: 0 })
  total!: number;

  @Prop({ enum: pesananPaymentMethods, required: true })
  paymentMethod!: PesananPaymentMethod;

  @Prop({ enum: pesananPaymentStatuses, default: 'menunggu_pembayaran' })
  paymentStatus!: PesananPaymentStatus;

  @Prop({ enum: pesananStatuses, default: 'menunggu_pembayaran' })
  status!: PesananStatus;

  @Prop({ trim: true, default: '' })
  paymentProofPath!: string;

  @Prop()
  paymentProofUploadedAt?: Date;

  @Prop({ index: true })
  paymentExpiresAt?: Date;

  @Prop()
  cancelledAt?: Date;

  @Prop({ trim: true, default: '' })
  cancellationReason!: string;

  @Prop()
  stockRestoredAt?: Date;

  @Prop({
    type: {
      label: { type: String, default: '' },
      receiverName: { type: String, default: '' },
      receiverPhone: { type: String, default: '' },
      address: { type: String, default: '' },
      distanceKm: { type: Number, min: 0 },
    },
    default: undefined,
  })
  shippingAddress?: PesananShippingAddress;

  @Prop({ trim: true, default: '' })
  notes!: string;

  @Prop({ default: false })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;
}

export type PesananDocument = HydratedDocument<Pesanan>;
export const PesananSchema = SchemaFactory.createForClass(Pesanan);
PesananSchema.index({ no_pesanan: 1, status_delete: 1 });
PesananSchema.index({ customerId: 1, createdAt: -1 });
PesananSchema.index({ userId: 1, createdAt: -1 });
PesananSchema.index({ status: 1, paymentStatus: 1, createdAt: -1 });
PesananSchema.index({ paymentExpiresAt: 1, status: 1, paymentStatus: 1 });
