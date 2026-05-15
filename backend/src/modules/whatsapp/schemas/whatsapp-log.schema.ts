import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type WhatsappLogDocument = HydratedDocument<WhatsappLog>;

@Schema({ collection: 'whatsapp_logs', timestamps: true, versionKey: false })
export class WhatsappLog {
    @Prop({ required: true })
    type!: string;

    @Prop({ type: Types.ObjectId, ref: 'Customer' })
    customerId?: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Pet' })
    petId?: Types.ObjectId;

    @Prop({ required: true })
    phone!: string;

    @Prop({ required: true })
    message!: string;

    @Prop({ default: 'fonnte' })
    provider!: string;

    @Prop({ type: Object })
    providerResponse?: any;

    @Prop({ enum: ['pending', 'sent', 'failed'], default: 'pending' })
    status!: string;

    @Prop()
    errorMessage?: string;

    @Prop()
    sentAt?: Date;
}

export const WhatsappLogSchema = SchemaFactory.createForClass(WhatsappLog);
WhatsappLogSchema.index({ customerId: 1 });
WhatsappLogSchema.index({ petId: 1 });
WhatsappLogSchema.index({ phone: 1 });
