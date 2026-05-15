import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, versionKey: false })
export class User {
  @Prop({ required: true })
  fullName!: string;

  @Prop({ required: true, unique: true, trim: true })
  username!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ trim: true, sparse: true, index: true })
  phone?: string;

  @Prop({ enum: ['male', 'female'] })
  gender?: 'male' | 'female';

  @Prop({ required: true, select: false })
  passwordHash!: string;

  @Prop({ type: [String], default: ['Customer'] })
  roles!: string[];

  @Prop({ type: Object, default: {} })
  permissions!: Record<string, boolean>;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop({ default: false, index: true })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;

  @Prop({ select: false })
  refreshTokenHash?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
