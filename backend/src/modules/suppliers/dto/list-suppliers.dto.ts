import { IsIn, IsOptional, IsString } from 'class-validator';
import { supplierStatuses } from '../schemas/supplier.schema';

export class ListSuppliersDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(supplierStatuses)
  status?: (typeof supplierStatuses)[number];
}
