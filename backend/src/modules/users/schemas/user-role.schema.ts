import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserRoleDocument = HydratedDocument<UserRole>;

@Schema({ collection: 'mst_user_roles', timestamps: true, versionKey: false })
export class UserRole {
  @Prop({ required: true, unique: true, trim: true })
  name!: string;

  @Prop({ trim: true, default: '' })
  description!: string;

  @Prop({ type: Object, default: {} })
  permissions!: Record<string, boolean>;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop({ default: false, index: true })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;
}

export const UserRoleSchema = SchemaFactory.createForClass(UserRole);
UserRoleSchema.index({ name: 1, status_delete: 1 });
