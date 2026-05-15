import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const petSpecies = ['dog', 'cat', 'other'] as const;
export type PetSpecies = (typeof petSpecies)[number];

export const petGenders = ['male', 'female'] as const;
export type PetGender = (typeof petGenders)[number];

export const petStatuses = ['active', 'inactive'] as const;
export type PetStatus = (typeof petStatuses)[number];

export type PetDocument = HydratedDocument<Pet>;

@Schema({ collection: 'mst_pets', timestamps: true, versionKey: false })
export class Pet {
  @Prop({ required: true, unique: true, trim: true })
  kode_hewan!: string;

  @Prop({ type: Types.ObjectId, ref: 'Customer', required: true, index: true })
  customer_id!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  nama_hewan!: string;

  @Prop({ enum: petSpecies, required: true, index: true })
  jenis!: PetSpecies;

  @Prop({ trim: true, default: '' })
  ras!: string;

  @Prop({ enum: petGenders })
  gender?: PetGender;

  @Prop()
  tanggal_lahir?: Date;

  @Prop({ min: 0 })
  berat?: number;

  @Prop({ trim: true, default: '' })
  warna!: string;

  @Prop({ trim: true, default: '' })
  foto_url!: string;

  @Prop({ trim: true, default: '' })
  catatan_khusus!: string;

  @Prop({ enum: petStatuses, default: 'active', index: true })
  status!: PetStatus;

  @Prop({ default: false, index: true })
  status_delete!: boolean;

  @Prop()
  deletedAt?: Date;

  @Prop()
  last_grooming_at?: Date;

  @Prop({ trim: true, default: '' })
  last_grooming_service!: string;
}

export const PetSchema = SchemaFactory.createForClass(Pet);
PetSchema.index({ kode_hewan: 1, status_delete: 1 });
PetSchema.index({ customer_id: 1, status_delete: 1 });
PetSchema.index({ nama_hewan: 'text', ras: 'text', kode_hewan: 'text' });
