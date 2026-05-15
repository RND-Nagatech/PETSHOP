import { IsIn, IsOptional, IsString } from 'class-validator';
import { productCategories, productStatuses } from '../schemas/product.schema';

export class ListProductsDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(productCategories)
  kategori?: (typeof productCategories)[number];

  @IsOptional()
  @IsIn(productStatuses)
  status?: (typeof productStatuses)[number];
}
