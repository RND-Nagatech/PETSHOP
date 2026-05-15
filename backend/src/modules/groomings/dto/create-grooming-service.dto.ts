import { Type } from 'class-transformer';
import {
  ArrayMinSize,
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

export class CreateGroomingServiceDto {
  @IsString()
  name!: string;

  @IsIn(groomingCategories)
  category!: GroomingCategory;

  @IsIn(groomingPetTypes)
  petType!: GroomingPetType;

  @IsString()
  shortDescription!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(0)
  durationMinutes!: number;

  @IsIn(groomingPricingTypes)
  pricingType!: GroomingPricingType;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PriceRuleDto)
  prices!: PriceRuleDto[];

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
