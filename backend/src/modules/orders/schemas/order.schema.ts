import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const orderPaymentMethods = ['cash', 'non_cash', 'qris', 'cod'] as const;
export type OrderPaymentMethod = (typeof orderPaymentMethods)[number];

export const orderStatuses = ['completed', 'draft', 'cancelled'] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export interface OrderItem {
  productId: string;
  kode_produk: string;
  nama_produk: string;
  harga_jual: number;
  qty: number;
  subtotal: number;
}

@Schema({ collection: 'tt_orders', timestamps: true, versionKey: false })
export class Order {
  @Prop({ required: true, unique: true, trim: true })
  no_transaksi!: string;

  @Prop({ type: Types.ObjectId, ref: 'Customer' })
  customerId?: Types.ObjectId;

  @Prop({ trim: true, default: '' })
  customerName!: string;

  @Prop({ trim: true, default: '' })
  customerPhone!: string;

  @Prop({ default: false })
  isMember!: boolean;

  @Prop({
    type: [
      {
        productId: { type: String, required: true },
        kode_produk: { type: String, required: true },
        nama_produk: { type: String, required: true },
        harga_jual: { type: Number, required: true, min: 0 },
        qty: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true, min: 0 },
      },
    ],
    default: [],
  })
  items!: OrderItem[];

  @Prop({ required: true, min: 0 })
  subtotal!: number;

  @Prop({ default: 0, min: 0 })
  discount!: number;

  @Prop({ default: 0, min: 0 })
  shippingFee!: number;

  @Prop({ required: true, min: 0 })
  total!: number;

  @Prop({ enum: orderPaymentMethods, required: true })
  paymentMethod!: OrderPaymentMethod;

  @Prop({ default: 0, min: 0 })
  cashReceived!: number;

  @Prop({ default: 0, min: 0 })
  cashChange!: number;

  @Prop({ trim: true, default: '' })
  notes!: string;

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
  shippingAddress?: {
    label?: string;
    receiverName?: string;
    receiverPhone?: string;
    address?: string;
    distanceKm?: number;
  };

  @Prop({ enum: orderStatuses, default: 'completed' })
  status!: OrderStatus;
}

export type OrderDocument = HydratedDocument<Order>;
export const OrderSchema = SchemaFactory.createForClass(Order);
OrderSchema.index({ customerId: 1 });
OrderSchema.index({ status: 1 });
OrderSchema.index({ createdAt: -1 });
