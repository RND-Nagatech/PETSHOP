import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  purchasePaymentMethods,
  purchaseStatuses,
} from '../schemas/purchase.schema';

export class CreatePurchaseItemDto {
  @IsString()
  productId!: string;

  @IsOptional()
  @IsString()
  satuan?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  harga_beli!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  qty!: number;
}

export class CreatePurchaseDto {
  @IsString()
  supplierId!: string;

  @IsDateString()
  purchaseDate!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseItemDto)
  items!: CreatePurchaseItemDto[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discount?: number;

  @IsIn(purchasePaymentMethods)
  paymentMethod!: (typeof purchasePaymentMethods)[number];

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsIn(purchaseStatuses)
  status?: (typeof purchaseStatuses)[number];
}
