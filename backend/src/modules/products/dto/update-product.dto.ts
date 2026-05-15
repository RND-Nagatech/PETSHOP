import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import {
  productCategories,
  productStatuses,
  productUnits,
} from '../schemas/product.schema';

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  nama_produk?: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsOptional()
  @IsIn(productCategories)
  kategori?: (typeof productCategories)[number];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  harga_jual?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  harga_beli?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stok?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stok_minimum?: number;

  @IsOptional()
  @IsIn(productUnits)
  satuan?: (typeof productUnits)[number];

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsOptional()
  @IsString()
  foto_url?: string;

  @IsOptional()
  @IsString()
  foto_produk?: string;

  @IsOptional()
  @IsIn(productStatuses)
  status?: (typeof productStatuses)[number];
}
