import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Pet, PetDocument } from '../pets/schemas/pet.schema';
import { GroomingReminderService } from './grooming-reminder.service';

@Injectable()
export class GroomingReminderScheduler implements OnModuleInit {
    private readonly logger = new Logger(GroomingReminderScheduler.name);

    private timer: NodeJS.Timeout | null = null;

    constructor(
        private readonly config: ConfigService,
        @InjectModel(Pet.name) private readonly petModel: Model<PetDocument>,
        private readonly reminderService: GroomingReminderService,
    ) { }

    onModuleInit() {
        const enabled = this.config.get<string>('WHATSAPP_REMINDER_ENABLED') !== 'false';
        if (!enabled) {
            this.logger.log('WhatsApp reminders disabled by config');
            return;
        }

        const sendTime = this.config.get<string>('WHATSAPP_REMINDER_SEND_TIME') || '09:00';
        this.scheduleDaily(sendTime);
    }

    private scheduleDaily(time: string) {
        const [hh, mm] = time.split(':').map((s) => Number(s));
        const now = new Date();
        const next = new Date();
        next.setHours(hh, mm, 0, 0);
        if (next <= now) next.setDate(next.getDate() + 1);

        const delay = next.getTime() - now.getTime();
        this.logger.log(`Scheduling grooming reminder in ${Math.round(delay / 1000)}s at ${next.toISOString()}`);
        this.timer = setTimeout(() => this.runAndReschedule(time), delay);
    }

    private async runAndReschedule(time: string) {
        try {
            await this.runReminders();
        } catch (err) {
            this.logger.error('Error running grooming reminders', err as any);
        }
        // schedule next day
        this.scheduleDaily(time);
    }

    private async runReminders() {
        const daysAfter = Number(this.config.get<string>('WHATSAPP_REMINDER_DAYS_AFTER') || '30');
        const threshold = new Date();
        threshold.setDate(threshold.getDate() - daysAfter);

        // find pets with last_grooming_at <= threshold
        const pets = await this.petModel.find({ last_grooming_at: { $lte: threshold }, status_delete: { $ne: true } }).lean();
        if (!pets || pets.length === 0) {
            this.logger.log('No pets eligible for grooming reminder');
            return;
        }

        const messageTemplate = this.config.get<string>('WHATSAPP_REMINDER_TEMPLATE') || 'Halo Kak {{customer_name}}, {{pet_name}} sudah waktunya grooming lagi di PawCare. Terakhir grooming pada {{last_grooming_date}}. Yuk booking jadwal grooming sekarang.';

        const messageForPet = (pet: any, customer: any, lastGroom: Date, days: number) => {
            return messageTemplate
                .replace('{{customer_name}}', customer.nama_customer || customer.name || '')
                .replace('{{pet_name}}', pet.nama_hewan || '')
                .replace('{{last_grooming_date}}', new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(lastGroom)))
                .replace('{{days_after}}', String(days))
                .replace('{{business_name}}', 'PawCare');
        };

        await this.reminderService.enqueueReminders(pets as any, messageForPet, daysAfter);
    }
}
