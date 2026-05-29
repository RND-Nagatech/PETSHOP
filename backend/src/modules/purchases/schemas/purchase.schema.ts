import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const purchaseStatuses = ['draft', 'completed', 'cancelled'] as const;
export type PurchaseStatus = (typeof purchaseStatuses)[number];

export const purchasePaymentMethods = [
  'cash',
  'bank_transfer',
  'non_cash',
  'credit',
] as const;
export type PurchasePaymentMethod = (typeof purchasePaymentMethods)[number];

export interface PurchaseItem {
  productId: string;
  kode_produk: string;
  nama_produk: string;
  barcode: string;
  satuan: string;
  stockBefore: number;
  stockAfter: number;
  harga_beli: number;
  qty: number;
  subtotal: number;
}

@Schema({ collection: 'tt_purchases', timestamps: true, versionKey: false })
export class Purchase {
  @Prop({ required: true, unique: true, trim: true })
  no_pembelian!: string;

  @Prop({ type: Types.ObjectId, ref: 'Supplier', required: true })
  supplierId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  supplierCode!: string;

  @Prop({ required: true, trim: true })
  supplierName!: string;

  @Prop({ trim: true, default: '' })
  supplierPhone!: string;

  @Prop({ trim: true, default: '' })
  supplierAddress!: string;

  @Prop({ required: true })
  purchaseDate!: Date;

  @Prop({ trim: true, default: '' })
  notes!: string;

  @Prop({
    type: [
      {
        productId: { type: String, required: true },
        kode_produk: { type: String, required: true },
        nama_produk: { type: String, required: true },
        barcode: { type: String, default: '' },
        satuan: { type: String, required: true },
        stockBefore: { type: Number, required: true, min: 0 },
        stockAfter: { type: Number, required: true, min: 0 },
        harga_beli: { type: Number, required: true, min: 0 },
        qty: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true, min: 0 },
      },
    ],
    default: [],
  })
  items!: PurchaseItem[];

  @Prop({ required: true, min: 0 })
  subtotal!: number;

  @Prop({ default: 0, min: 0 })
  discount!: number;

  @Prop({ required: true, min: 0 })
  total!: number;

  @Prop({ enum: purchasePaymentMethods, required: true })
  paymentMethod!: PurchasePaymentMethod;

  @Prop()
  dueDate?: Date;

  @Prop({ enum: purchaseStatuses, default: 'completed' })
  status!: PurchaseStatus;
}

export type PurchaseDocument = HydratedDocument<Purchase>;
export const PurchaseSchema = SchemaFactory.createForClass(Purchase);
PurchaseSchema.index({ supplierId: 1, purchaseDate: -1 });
PurchaseSchema.index({ status: 1, purchaseDate: -1 });
