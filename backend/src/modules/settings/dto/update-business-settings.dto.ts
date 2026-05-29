import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsNumber, IsOptional } from 'class-validator';

export const deliveryCalculationModes = [
  'flat_over_radius',
  'per_km_over_radius',
] as const;

export type DeliveryCalculationMode = (typeof deliveryCalculationModes)[number];

export class UpdateBusinessSettingsDto {
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  enablePickupDelivery?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  freeDeliveryRadiusKm?: number;

  @IsOptional()
  @IsIn(deliveryCalculationModes)
  deliveryCalculationMode?: DeliveryCalculationMode;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  flatDeliveryFee?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  deliveryFeePerKm?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minimumDeliveryFee?: number;
}
