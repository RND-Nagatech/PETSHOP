import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../../database/schemas/user.schema';
import { AuditModule } from '../audit/audit.module';
import { Customer, CustomerSchema } from '../customers/schemas/customer.schema';
import { Pet, PetSchema } from '../pets/schemas/pet.schema';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { Reminder, ReminderSchema } from './schemas/reminder.schema';
import { RemindersController } from './reminders.controller';
import { RemindersScheduler } from './reminders.scheduler';
import { RemindersService } from './reminders.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Reminder.name, schema: ReminderSchema },
      { name: Customer.name, schema: CustomerSchema },
      { name: Pet.name, schema: PetSchema },
      { name: User.name, schema: UserSchema },
    ]),
    AuditModule,
    WhatsappModule,
  ],
  controllers: [RemindersController],
  providers: [RemindersService, RemindersScheduler],
  exports: [RemindersService],
})
export class RemindersModule {}
