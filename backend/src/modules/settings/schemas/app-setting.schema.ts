import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type AppSettingDocument = HydratedDocument<AppSetting>;
export type SettingKey = 'general' | 'business';

@Schema({ collection: 'mst_settings', timestamps: true, versionKey: false })
export class AppSetting {
  @Prop({ required: true, unique: true, index: true, trim: true })
  key!: SettingKey;

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  value!: Record<string, unknown>;
}

export const AppSettingSchema = SchemaFactory.createForClass(AppSetting);
