import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateCartItemDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  qty?: number;

  @IsOptional()
  @IsBoolean()
  selected?: boolean;
}
