import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class AdjustStockDto {
  @IsIn(['add', 'subtract'])
  type: 'add' | 'subtract';

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  qty: number;

  @IsOptional()
  @IsString()
  note?: string;
}
