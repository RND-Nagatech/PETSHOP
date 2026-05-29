import { IsIn, IsOptional, IsString } from 'class-validator';
import { supplierStatuses } from '../schemas/supplier.schema';

export class UpdateSupplierDto {
  @IsOptional()
  @IsString()
  nama_supplier?: string;

  @IsOptional()
  @IsString()
  no_hp?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  alamat?: string;

  @IsOptional()
  @IsString()
  catatan?: string;

  @IsOptional()
  @IsIn(supplierStatuses)
  status?: (typeof supplierStatuses)[number];
}
