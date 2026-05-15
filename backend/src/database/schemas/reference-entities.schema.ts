import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true, versionKey: false })
export class Customer {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, unique: true })
  phone!: string;
}
export const CustomerSchema = SchemaFactory.createForClass(Customer);

@Schema({ timestamps: true, versionKey: false })
export class Product {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  price!: number;

  @Prop({ required: true })
  stock!: number;
}
export const ProductSchema = SchemaFactory.createForClass(Product);

@Schema({ timestamps: true, versionKey: false })
export class Membership {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  discountPercent!: number;
}
export const MembershipSchema = SchemaFactory.createForClass(Membership);

@Schema({ timestamps: true, versionKey: false })
export class Booking {
  @Prop({ type: Types.ObjectId, ref: 'Customer', required: true })
  customerId!: Types.ObjectId;

  @Prop({ required: true })
  petName!: string;

  @Prop({ required: true })
  scheduleAt!: Date;
}
export const BookingSchema = SchemaFactory.createForClass(Booking);

@Schema({ timestamps: true, versionKey: false })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'Customer', required: true })
  customerId!: Types.ObjectId;

  @Prop({
    type: [
      {
        productId: { type: Types.ObjectId, ref: 'Product', required: true },
        qty: { type: Number, required: true },
        unitPrice: { type: Number, required: true },
      },
    ],
    required: true,
  })
  items!: Array<{ productId: Types.ObjectId; qty: number; unitPrice: number }>;

  @Prop({ required: true })
  totalAmount!: number;
}
export const OrderSchema = SchemaFactory.createForClass(Order);

export type CustomerDocument = HydratedDocument<Customer>;
export type ProductDocument = HydratedDocument<Product>;
export type MembershipDocument = HydratedDocument<Membership>;
export type BookingDocument = HydratedDocument<Booking>;
export type OrderDocument = HydratedDocument<Order>;
