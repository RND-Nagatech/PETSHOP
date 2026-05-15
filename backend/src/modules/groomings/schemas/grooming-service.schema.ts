import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const groomingCategories = [
  'grooming',
  'treatment',
  'addon',
  'package',
] as const;
export type GroomingCategory = (typeof groomingCategories)[number];

export const groomingPetTypes = ['dog', 'cat', 'both'] as const;
export type GroomingPetType = (typeof groomingPetTypes)[number];

export const groomingPricingTypes = ['fixed', 'by_size', 'by_coat'] as const;
export type GroomingPricingType = (typeof groomingPricingTypes)[number];

export const groomingStatuses = ['active', 'inactive'] as const;
export type GroomingStatus = (typeof groomingStatuses)[number];

export interface GroomingPriceRule {
  label: string;
  condition?: string;
  price: number;
  durationMinutes?: number;
}

@Schema({
  collection: 'mst_grooming_services',
  timestamps: true,
  versionKey: false,
})
export class GroomingService {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ enum: groomingCategories, required: true, index: true })
  category!: GroomingCategory;

  @Prop({ enum: groomingPetTypes, required: true, index: true })
  petType!: GroomingPetType;

  @Prop({ required: true, trim: true })
  shortDescription!: string;

  @Prop({ trim: true, default: '' })
  description!: string;

  @Prop({ default: 60, min: 0 })
  durationMinutes!: number;

  @Prop({ enum: groomingPricingTypes, required: true })
  pricingType!: GroomingPricingType;

  @Prop({
    type: [
      {
        label: { type: String, required: true, trim: true },
        condition: { type: String, trim: true, default: '' },
        price: { type: Number, required: true, min: 0 },
        durationMinutes: { type: Number, min: 0 },
      },
    ],
    default: [],
  })
  prices!: GroomingPriceRule[];

  @Prop({ enum: groomingStatuses, default: 'active', index: true })
  status!: GroomingStatus;

  @Prop({ default: false })
  isPackageEligible!: boolean;

  @Prop({ default: true })
  isPromoEligible!: boolean;

  @Prop({ type: [String], default: [] })
  galleryUrls!: string[];

  @Prop({ trim: true, default: '' })
  foto_layanan!: string;

  @Prop({ trim: true, default: '' })
  internalNote!: string;

  @Prop({ default: 0 })
  sortOrder!: number;
}

export type GroomingServiceDocument = HydratedDocument<GroomingService>;
export const GroomingServiceSchema =
  SchemaFactory.createForClass(GroomingService);
GroomingServiceSchema.index({
  name: 'text',
  shortDescription: 'text',
  description: 'text',
});
GroomingServiceSchema.index({ category: 1, petType: 1, status: 1 });
