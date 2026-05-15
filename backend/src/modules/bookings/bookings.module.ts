import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuditModule } from '../audit/audit.module';
import { EventsGateway } from '../../gateways/events.gateway';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { TtBooking, TtBookingSchema } from './schemas/booking.schema';
import {
  GroomingService,
  GroomingServiceSchema,
} from '../groomings/schemas/grooming-service.schema';
import { Pet, PetSchema } from '../pets/schemas/pet.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TtBooking.name, schema: TtBookingSchema },
      { name: GroomingService.name, schema: GroomingServiceSchema },
      { name: Pet.name, schema: PetSchema },
    ]),
    AuditModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService, EventsGateway],
  exports: [BookingsService],
})
export class BookingsModule {}
