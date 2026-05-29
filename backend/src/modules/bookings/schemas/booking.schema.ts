import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import type { GroomingPricingType } from '../../groomings/schemas/grooming-service.schema';

export const bookingStatuses = [
  'Menunggu',
  'Sedang Mandi',
  'Sedang Berlangsung',
  'Sedang Grooming',
  'Pengeringan',
  'Selesai',
  'Dibatalkan',
] as const;

export type BookingStatus = (typeof bookingStatuses)[number];

export const paymentMethods = ['cash', 'non_cash'] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const paymentStatuses = ['Belum Lunas', 'Lunas'] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export const bookingDeliveryModes = ['self', 'pickup'] as const;
export type BookingDeliveryMode = (typeof bookingDeliveryModes)[number];

export const bookingDeliveryStatuses = [
  'Tidak Ada',
  'Menunggu Jemput',
  'Dijemput',
  'Diantar ke Rumah',
  'Selesai',
] as const;
export type BookingDeliveryStatus = (typeof bookingDeliveryStatuses)[number];

export interface BookingPayment {
  method: PaymentMethod;
  amount: number;
  paidAt: Date;
}

export interface BookingServiceSnapshot {
  serviceId?: Types.ObjectId;
  name: string;
  pricingType: GroomingPricingType;
  selectedRuleIndex?: number;
  selectedRuleLabel?: string;
  selectedRuleCondition?: string;
  petWeightKg?: number;
  coatType?: string;
  basePrice: number;
  finalPrice: number;
  durationMinutes: number;
}

@Schema({ collection: 'tt_booking', timestamps: true, versionKey: false })
export class TtBooking {
  @Prop({ type: Types.ObjectId, ref: 'Customer' })
  customerId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Pet' })
  petId?: Types.ObjectId;

  @Prop({ required: true, trim: true })
  petName!: string;

  @Prop({ required: true, trim: true })
  petType!: string;

  @Prop({ required: true, trim: true })
  ownerName!: string;

  @Prop({ required: true, trim: true })
  ownerPhone!: string;

  @Prop({ required: true, trim: true })
  service!: string;

  @Prop({
    type: {
      serviceId: { type: Types.ObjectId, ref: 'GroomingService' },
      name: { type: String, trim: true },
      pricingType: { type: String },
      selectedRuleIndex: { type: Number },
      selectedRuleLabel: { type: String, trim: true },
      selectedRuleCondition: { type: String, trim: true },
      petWeightKg: { type: Number, min: 0 },
      coatType: { type: String, trim: true },
      basePrice: { type: Number, min: 0 },
      finalPrice: { type: Number, min: 0 },
      durationMinutes: { type: Number, min: 0 },
    },
  })
  serviceSnapshot?: BookingServiceSnapshot;

  @Prop({
    type: [
      {
        serviceId: { type: Types.ObjectId, ref: 'GroomingService' },
        name: { type: String, trim: true },
        pricingType: { type: String },
        selectedRuleIndex: { type: Number },
        selectedRuleLabel: { type: String, trim: true },
        selectedRuleCondition: { type: String, trim: true },
        petWeightKg: { type: Number, min: 0 },
        coatType: { type: String, trim: true },
        basePrice: { type: Number, min: 0 },
        finalPrice: { type: Number, min: 0 },
        durationMinutes: { type: Number, min: 0 },
      },
    ],
    default: undefined,
  })
  services?: BookingServiceSnapshot[];

  @Prop({ required: true, trim: true })
  groomer!: string;

  @Prop({ required: true })
  bookingAt!: Date;

  @Prop({ required: true })
  estimatedEndAt!: Date;

  @Prop({ enum: bookingStatuses, default: 'Menunggu' })
  status!: BookingStatus;

  @Prop({ trim: true, default: '' })
  notes!: string;

  @Prop({ default: 0 })
  price!: number;

  @Prop({
    type: [
      {
        method: { type: String, enum: paymentMethods, required: true },
        amount: { type: Number, required: true, min: 0 },
        paidAt: { type: Date, default: Date.now },
      },
    ],
    default: [],
  })
  payments!: BookingPayment[];

  @Prop({ enum: paymentStatuses, default: 'Belum Lunas' })
  paymentStatus!: PaymentStatus;

  @Prop({ enum: bookingDeliveryModes, default: 'self' })
  deliveryMode!: BookingDeliveryMode;

  @Prop({ trim: true, default: '' })
  pickupAddress!: string;

  @Prop({ type: Number, min: 0 })
  pickupDistanceKm?: number;

  @Prop({ default: 0, min: 0 })
  pickupFee!: number;

  @Prop({ trim: true, default: '' })
  mobilePaymentMethod!: string;

  @Prop({ trim: true, default: '' })
  mobilePaymentProofPath!: string;

  @Prop()
  mobilePaymentProofUploadedAt?: Date;

  @Prop({ enum: bookingDeliveryStatuses, default: 'Tidak Ada' })
  deliveryStatus!: BookingDeliveryStatus;
}

export type TtBookingDocument = HydratedDocument<TtBooking>;
export const TtBookingSchema = SchemaFactory.createForClass(TtBooking);
TtBookingSchema.index({ bookingAt: 1 });
TtBookingSchema.index({ status: 1, bookingAt: 1 });
TtBookingSchema.index({ paymentStatus: 1, bookingAt: 1 });
TtBookingSchema.index({ 'serviceSnapshot.serviceId': 1, bookingAt: 1 });
TtBookingSchema.index({ 'services.serviceId': 1, bookingAt: 1 });
TtBookingSchema.index({ customerId: 1, bookingAt: -1 });
TtBookingSchema.index({ petId: 1, bookingAt: -1 });
TtBookingSchema.index({
  petName: 'text',
  ownerName: 'text',
  ownerPhone: 'text',
});
