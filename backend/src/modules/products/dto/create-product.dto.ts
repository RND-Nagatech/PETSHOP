import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { productCategories, productUnits } from '../schemas/product.schema';

export class CreateProductDto {
  @IsString()
  nama_produk!: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsIn(productCategories)
  kategori!: (typeof productCategories)[number];

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  harga_jual!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  harga_beli!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stok!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stok_minimum?: number;

  @IsIn(productUnits)
  satuan!: (typeof productUnits)[number];

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsOptional()
  @IsString()
  foto_url?: string;

  @IsOptional()
  @IsString()
  foto_produk?: string;
}
