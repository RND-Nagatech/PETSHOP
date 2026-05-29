import { IsDateString, IsIn, IsOptional, IsString } from 'class-validator';
import { purchaseStatuses } from '../schemas/purchase.schema';

export class ListPurchasesDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(purchaseStatuses)
  status?: (typeof purchaseStatuses)[number];

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}
