import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  bannerCtaTypes,
  bannerStatuses,
  type BannerCtaType,
  type BannerStatus,
} from '../schemas/banner.schema';

export class CreateBannerDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsString()
  image_path!: string;

  @IsOptional()
  @IsString()
  cta_text?: string;

  @IsOptional()
  @IsIn(bannerCtaTypes)
  cta_type?: BannerCtaType;

  @IsOptional()
  @IsString()
  cta_target?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sort_order?: number;

  @IsOptional()
  @IsDateString()
  starts_at?: string;

  @IsOptional()
  @IsDateString()
  ends_at?: string;

  @IsOptional()
  @IsIn(bannerStatuses)
  status?: BannerStatus;
}
