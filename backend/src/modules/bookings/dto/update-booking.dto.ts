import {
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BookingServiceSelectionDto } from './create-booking.dto';
import { bookingDeliveryStatuses } from '../schemas/booking.schema';
import type { BookingDeliveryStatus } from '../schemas/booking.schema';

export class UpdateBookingDto {
  @IsOptional()
  @IsMongoId()
  customerId?: string;

  @IsOptional()
  @IsMongoId()
  petId?: string;

  @IsOptional()
  @IsString()
  petName?: string;

  @IsOptional()
  @IsString()
  petType?: string;

  @IsOptional()
  @IsString()
  ownerName?: string;

  @IsOptional()
  @IsString()
  ownerPhone?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BookingServiceSelectionDto)
  services?: BookingServiceSelectionDto[];

  @IsOptional()
  @IsMongoId()
  serviceId?: string;

  @IsOptional()
  @IsString()
  service?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  petWeightKg?: number;

  @IsOptional()
  @IsString()
  selectedPriceRuleLabel?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  selectedPriceRuleIndex?: number;

  @IsOptional()
  @IsString()
  groomer?: string;

  @IsOptional()
  @IsDateString()
  bookingAt?: string;

  @IsOptional()
  @IsDateString()
  estimatedEndAt?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsIn(bookingDeliveryStatuses)
  deliveryStatus?: BookingDeliveryStatus;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;
}
