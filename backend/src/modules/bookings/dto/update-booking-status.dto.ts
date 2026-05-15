import { IsIn } from 'class-validator';
import { bookingStatuses, type BookingStatus } from '../schemas/booking.schema';

export class UpdateBookingStatusDto {
  @IsIn(bookingStatuses)
  status!: BookingStatus;
}
