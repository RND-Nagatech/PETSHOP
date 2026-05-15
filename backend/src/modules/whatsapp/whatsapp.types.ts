export type WhatsappLogType = 'grooming_reminder' | 'invoice' | 'manual';

export type WhatsappLogStatus = 'pending' | 'sent' | 'failed';

export interface WhatsappJobPayload {
    type: WhatsappLogType;
    customerId?: string;
    petId?: string;
    phone: string;
    message: string;
}
