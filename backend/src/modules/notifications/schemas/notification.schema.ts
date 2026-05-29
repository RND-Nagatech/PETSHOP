import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const notificationTypes = [
  'booking_created',
  'order_created',
  'pickup_delivery_created',
  'system',
] as const;

export type NotificationType = (typeof notificationTypes)[number];

export const notificationSources = ['mobile', 'admin', 'system'] as const;
export type NotificationSource = (typeof notificationSources)[number];

@Schema({ collection: 'tt_notifications', timestamps: true, versionKey: false })
export class AppNotification {
  @Prop({ enum: notificationTypes, required: true })
  type!: NotificationType;

  @Prop({ enum: notificationSources, default: 'system' })
  source!: NotificationSource;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true, trim: true })
  message!: string;

  @Prop({ trim: true, default: '' })
  resource!: string;

  @Prop({ trim: true, default: '' })
  resourceId!: string;

  @Prop({ type: Object, default: {} })
  payload!: Record<string, unknown>;

  @Prop()
  readAt?: Date;

  @Prop({ default: false })
  status_delete!: boolean;
}

export type AppNotificationDocument = HydratedDocument<AppNotification>;
export const AppNotificationSchema =
  SchemaFactory.createForClass(AppNotification);

AppNotificationSchema.index({ status_delete: 1, readAt: 1, createdAt: -1 });
AppNotificationSchema.index({ type: 1, createdAt: -1 });
AppNotificationSchema.index({ resource: 1, resourceId: 1 });
