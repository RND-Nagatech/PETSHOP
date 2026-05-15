import { IsDateString, IsIn, IsOptional, IsString } from 'class-validator';
import { bookingStatuses, type BookingStatus } from '../schemas/booking.schema';

export class ListBookingsDto {
  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsIn(bookingStatuses)
  status?: BookingStatus;

  @IsOptional()
  @IsString()
  search?: string;
}
