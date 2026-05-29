import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const reminderTypes = [
  'grooming',
  'health',
  'membership',
  'stock',
  'custom',
] as const;
export type ReminderType = (typeof reminderTypes)[number];

export const reminderChannels = ['whatsapp'] as const;
export type ReminderChannel = (typeof reminderChannels)[number];

export const reminderStatuses = [
  'scheduled',
  'processing',
  'sent',
  'failed',
  'completed',
  'cancelled',
] as const;
export type ReminderStatus = (typeof reminderStatuses)[number];

export const reminderRepeats = [
  'none',
  'daily',
  'weekly',
  'monthly',
  'yearly',
] as const;
export type ReminderRepeat = (typeof reminderRepeats)[number];

export type ReminderDocument = HydratedDocument<Reminder>;

@Schema({ collection: 'tt_reminders', timestamps: true, versionKey: false })
export class Reminder {
  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ trim: true, default: '' })
  description!: string;

  @Prop({ required: true })
  message!: string;

  @Prop({ enum: reminderTypes, default: 'custom', index: true })
  type!: ReminderType;

  @Prop({ trim: true, default: '' })
  category!: string;

  @Prop({ type: Types.ObjectId, ref: 'Customer', index: true })
  customerId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Pet', index: true })
  petId?: Types.ObjectId;

  @Prop({ trim: true, default: '' })
  targetName!: string;

  @Prop({ required: true, trim: true })
  phone!: string;

  @Prop({ enum: reminderChannels, default: 'whatsapp' })
  channel!: ReminderChannel;

  @Prop({ required: true, index: true })
  scheduledAt!: Date;

  @Prop({ enum: reminderRepeats, default: 'none' })
  repeat!: ReminderRepeat;

  @Prop({ default: 0, min: 0 })
  remindBeforeMinutes!: number;

  @Prop({ enum: reminderStatuses, default: 'scheduled', index: true })
  status!: ReminderStatus;

  @Prop()
  sentAt?: Date;

  @Prop()
  completedAt?: Date;

  @Prop({ trim: true, default: '' })
  failedReason!: string;

  @Prop({ type: Object })
  providerResponse?: Record<string, unknown>;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;

  @Prop({ default: false, index: true })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;
}

export const ReminderSchema = SchemaFactory.createForClass(Reminder);
ReminderSchema.index({ status: 1, scheduledAt: 1, status_delete: 1 });
ReminderSchema.index({
  title: 'text',
  description: 'text',
  targetName: 'text',
  phone: 'text',
});
