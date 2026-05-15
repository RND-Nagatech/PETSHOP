import { Inject, Injectable, Logger } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Pet, PetDocument } from '../pets/schemas/pet.schema';
import { Customer, CustomerDocument } from '../customers/schemas/customer.schema';
import { TtBooking, TtBookingDocument } from '../bookings/schemas/booking.schema';
import { WhatsappJobPayload } from '../whatsapp/whatsapp.types';
import { Queue } from 'bullmq';

@Injectable()
export class GroomingReminderService {
    private readonly logger = new Logger(GroomingReminderService.name);

    constructor(
        @InjectModel(Pet.name) private readonly petModel: Model<PetDocument>,
        @InjectModel(Customer.name) private readonly customerModel: Model<CustomerDocument>,
        @InjectModel(TtBooking.name) private readonly bookingModel: Model<TtBookingDocument>,
        @Inject('WHATSAPP_QUEUE') private readonly whatsappQueue: Queue,
    ) { }

    async enqueueReminders(pets: PetDocument[], messageForPet: (pet: PetDocument, customer: CustomerDocument, lastGroom: Date, daysAfter: number) => string, daysAfter: number) {
        if (!this.whatsappQueue) {
            this.logger.warn('WHATSAPP_QUEUE not configured; skipping enqueue');
            return;
        }

        for (const pet of pets) {
            try {
                const customer = await this.customerModel.findById(pet.customer_id).lean();
                if (!customer) continue;
                const phone = (customer.no_hp || '').trim();
                if (!phone) continue;

                // find latest completed booking
                const last = await this.bookingModel.findOne({ petId: pet._id, status: 'Selesai' }).sort({ bookingAt: -1 }).lean();
                if (!last) continue;
                const lastDate = last.bookingAt as Date;

                const message = messageForPet(pet, customer as any, lastDate, daysAfter);

                const payload: WhatsappJobPayload = {
                    type: 'grooming_reminder',
                    customerId: String(pet.customer_id),
                    petId: String(pet._id),
                    phone,
                    message,
                };

                await this.whatsappQueue.add('grooming-reminder', payload, {
                    attempts: 3,
                    backoff: { type: 'exponential', delay: 1000 },
                    removeOnComplete: true,
                });
            } catch (err) {
                this.logger.error('Failed to enqueue reminder for pet ' + String(pet._id), err as any);
            }
        }
    }
}
