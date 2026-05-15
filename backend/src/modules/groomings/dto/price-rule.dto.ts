import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class PriceRuleDto {
  @IsString()
  label!: string;

  @IsOptional()
  @IsString()
  condition?: string;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  durationMinutes?: number;
}
