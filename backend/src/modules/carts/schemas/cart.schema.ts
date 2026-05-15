import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export interface CartItem {
  productId: string;
  kode_produk: string;
  nama_produk: string;
  kategori: string;
  satuan: string;
  foto_url: string;
  harga_jual: number;
  stok: number;
  qty: number;
  selected: boolean;
}

@Schema({ collection: 'tt_carts', timestamps: true, versionKey: false })
export class Cart {
  @Prop({ required: true, unique: true, index: true })
  userId!: string;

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
        stok: { type: Number, required: true, min: 0 },
        qty: { type: Number, required: true, min: 1 },
        selected: { type: Boolean, default: true },
      },
    ],
    default: [],
  })
  items!: CartItem[];
}

export type CartDocument = HydratedDocument<Cart>;
export const CartSchema = SchemaFactory.createForClass(Cart);
CartSchema.index({ userId: 1 });
