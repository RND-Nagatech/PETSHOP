import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { GroomingReminderService } from './grooming-reminder.service';
import { GroomingReminderProcessor } from './grooming-reminder.processor';
import { GroomingReminderScheduler } from './grooming-reminder.scheduler';
import { MongooseModule } from '@nestjs/mongoose';
import { Pet, PetSchema } from '../pets/schemas/pet.schema';
import { Customer, CustomerSchema } from '../customers/schemas/customer.schema';
import { TtBooking, TtBookingSchema } from '../bookings/schemas/booking.schema';
import { WhatsappLog, WhatsappLogSchema } from '../whatsapp/schemas/whatsapp-log.schema';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { EventsGateway } from '../../gateways/events.gateway';
import {
  AppNotification,
  AppNotificationSchema,
} from './schemas/notification.schema';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Pet.name, schema: PetSchema },
      { name: Customer.name, schema: CustomerSchema },
      { name: TtBooking.name, schema: TtBookingSchema },
      { name: WhatsappLog.name, schema: WhatsappLogSchema },
      { name: AppNotification.name, schema: AppNotificationSchema },
    ]),
    WhatsappModule,
  ],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    GroomingReminderService,
    GroomingReminderProcessor,
    GroomingReminderScheduler,
    EventsGateway,
  ],
  exports: [NotificationsService, GroomingReminderService],
})
export class NotificationsModule { }
