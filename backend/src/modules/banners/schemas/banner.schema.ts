import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const bannerCtaTypes = [
  'product',
  'service',
  'category',
  'url',
  'none',
] as const;
export type BannerCtaType = (typeof bannerCtaTypes)[number];

export const bannerStatuses = ['active', 'inactive'] as const;
export type BannerStatus = (typeof bannerStatuses)[number];

@Schema({ collection: 'mst_banners', timestamps: true, versionKey: false })
export class Banner {
  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ trim: true, default: '' })
  subtitle!: string;

  @Prop({ required: true, trim: true })
  image_path!: string;

  @Prop({ trim: true, default: '' })
  cta_text!: string;

  @Prop({ enum: bannerCtaTypes, default: 'none' })
  cta_type!: BannerCtaType;

  @Prop({ trim: true, default: '' })
  cta_target!: string;

  @Prop({ default: 0 })
  sort_order!: number;

  @Prop()
  starts_at?: Date;

  @Prop()
  ends_at?: Date;

  @Prop({ enum: bannerStatuses, default: 'active', index: true })
  status!: BannerStatus;

  @Prop({ default: false, index: true })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;
}

export type BannerDocument = HydratedDocument<Banner>;
export const BannerSchema = SchemaFactory.createForClass(Banner);
BannerSchema.index({ status_delete: 1, status: 1, sort_order: 1 });
BannerSchema.index({ starts_at: 1, ends_at: 1 });
