import {
  IsDateString,
  IsInt,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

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
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;
}
