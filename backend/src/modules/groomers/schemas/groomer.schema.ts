import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type GroomerDocument = HydratedDocument<Groomer>;

@Schema({
  collection: 'tm_groomer',
  timestamps: true,
  versionKey: false,
})
export class Groomer {
  @Prop({ required: true, trim: true, unique: true })
  kode_groomer!: string;

  @Prop({ required: true, trim: true })
  nama_groomer!: string;

  @Prop({ default: false })
  status_delete!: boolean;
}

export const GroomerSchema = SchemaFactory.createForClass(Groomer);
