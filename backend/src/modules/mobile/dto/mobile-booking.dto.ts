import {
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export const mobileDeliveryModes = ['pickup', 'self'] as const;
export type MobileDeliveryMode = (typeof mobileDeliveryModes)[number];

export const mobileBookingPaymentMethods = ['qris', 'cod'] as const;
export type MobileBookingPaymentMethod =
  (typeof mobileBookingPaymentMethods)[number];

export class MobileBookingServiceDto {
  @IsMongoId()
  serviceId!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  selectedPriceRuleIndex?: number;

  @IsOptional()
  @IsString()
  selectedPriceRuleLabel?: string;
}

export class MobileBookingDto {
  @IsMongoId()
  petId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return value;
    }
  })
  @Type(() => MobileBookingServiceDto)
  services!: MobileBookingServiceDto[];

  @IsDateString()
  bookingAt!: string;

  @IsIn(mobileDeliveryModes)
  deliveryMode!: MobileDeliveryMode;

  @IsOptional()
  @IsString()
  addressId?: string;

  @IsIn(mobileBookingPaymentMethods)
  paymentMethod!: MobileBookingPaymentMethod;

  @IsOptional()
  @IsString()
  notes?: string;
}
