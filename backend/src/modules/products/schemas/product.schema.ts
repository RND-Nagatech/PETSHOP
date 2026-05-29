import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const productCategories = [
  'Makanan',
  'Pasir & Kandang',
  'Perawatan',
  'Aksesoris',
  'Vitamin & Obat',
  'Lainnya',
] as const;
export type ProductCategory = (typeof productCategories)[number];

export const productUnits = ['pcs', 'kg', 'pack'] as const;
export type ProductUnit = (typeof productUnits)[number];

export const productStatuses = ['active', 'inactive'] as const;
export type ProductStatus = (typeof productStatuses)[number];

export type StockMovementType =
  | 'initial'
  | 'adjustment'
  | 'sale'
  | 'restock'
  | 'purchase';

export interface ProductStockHistory {
  type: StockMovementType;
  qtyBefore: number;
  qtyAfter: number;
  delta: number;
  note: string;
  createdAt: Date;
}

@Schema({ collection: 'mst_products', timestamps: true, versionKey: false })
export class Product {
  @Prop({ required: true, unique: true, trim: true })
  kode_produk!: string;

  @Prop({ required: true, trim: true })
  nama_produk!: string;

  @Prop({ required: true, unique: true, trim: true })
  barcode!: string;

  @Prop({ enum: productCategories, default: 'Lainnya' })
  kategori!: ProductCategory;

  @Prop({ required: true, min: 0 })
  harga_jual!: number;

  @Prop({ required: true, min: 0 })
  harga_beli!: number;

  @Prop({ required: true, min: 0 })
  stok!: number;

  @Prop({ default: 0, min: 0 })
  stok_minimum!: number;

  @Prop({ enum: productUnits, default: 'pcs' })
  satuan!: ProductUnit;

  @Prop({ trim: true, default: '' })
  deskripsi!: string;

  @Prop({ trim: true, default: '' })
  foto_url!: string;

  @Prop({ trim: true, default: '' })
  foto_produk!: string;

  @Prop({ enum: productStatuses, default: 'active' })
  status!: ProductStatus;

  @Prop({ default: false })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;

  @Prop({
    type: [
      {
        type: { type: String, required: true },
        qtyBefore: { type: Number, required: true, min: 0 },
        qtyAfter: { type: Number, required: true, min: 0 },
        delta: { type: Number, required: true },
        note: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    default: [],
  })
  stockHistory!: ProductStockHistory[];
}

export type ProductDocument = HydratedDocument<Product>;
export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({
  nama_produk: 'text',
  barcode: 'text',
  kode_produk: 'text',
});
ProductSchema.index({ status_delete: 1, kategori: 1, status: 1 });
ProductSchema.index({ stok: 1, stok_minimum: 1 });
