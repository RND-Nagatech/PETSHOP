import { Type } from 'class-transformer';
import { IsMongoId, IsNumber, IsOptional, Min } from 'class-validator';

export class AddCartItemDto {
  @IsMongoId()
  productId!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  qty?: number;
}
