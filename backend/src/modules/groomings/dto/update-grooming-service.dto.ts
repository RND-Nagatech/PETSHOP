import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  groomingCategories,
  groomingPetTypes,
  groomingPricingTypes,
  groomingStatuses,
  type GroomingCategory,
  type GroomingPetType,
  type GroomingPricingType,
  type GroomingStatus,
} from '../schemas/grooming-service.schema';
import { PriceRuleDto } from './price-rule.dto';

export class UpdateGroomingServiceDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsIn(groomingCategories)
  category?: GroomingCategory;

  @IsOptional()
  @IsIn(groomingPetTypes)
  petType?: GroomingPetType;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  durationMinutes?: number;

  @IsOptional()
  @IsIn(groomingPricingTypes)
  pricingType?: GroomingPricingType;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriceRuleDto)
  prices?: PriceRuleDto[];

  @IsOptional()
  @IsIn(groomingStatuses)
  status?: GroomingStatus;

  @IsOptional()
  @IsBoolean()
  isPackageEligible?: boolean;

  @IsOptional()
  @IsBoolean()
  isPromoEligible?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  galleryUrls?: string[];

  @IsOptional()
  @IsString()
  foto_layanan?: string;

  @IsOptional()
  @IsString()
  internalNote?: string;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}
