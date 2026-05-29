import {
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { bookingStatuses, type BookingStatus } from '../schemas/booking.schema';

export class BookingServiceSelectionDto {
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
}

export class CreateBookingDto {
  @IsOptional()
  @IsMongoId()
  customerId?: string;

  @IsOptional()
  @IsMongoId()
  petId?: string;

  @IsString()
  @IsNotEmpty()
  petName!: string;

  @IsString()
  @IsNotEmpty()
  petType!: string;

  @IsString()
  @IsNotEmpty()
  ownerName!: string;

  @IsString()
  @IsNotEmpty()
  ownerPhone!: string;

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

  @IsString()
  @IsNotEmpty()
  groomer!: string;

  @IsDateString()
  bookingAt!: string;

  @IsOptional()
  @IsDateString()
  estimatedEndAt?: string;

  @IsOptional()
  @IsIn(bookingStatuses)
  status?: BookingStatus;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;
}
