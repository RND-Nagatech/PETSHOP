import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CounterDocument = HydratedDocument<Counter>;

@Schema({ collection: 'sys_counters', versionKey: false })
export class Counter {
  @Prop({ required: true, unique: true, trim: true })
  key!: string;

  @Prop({ default: 0, min: 0 })
  seq!: number;
}

export const CounterSchema = SchemaFactory.createForClass(Counter);
