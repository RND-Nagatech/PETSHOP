import { IsIn, IsOptional, IsString } from 'class-validator';
import { pesananStatuses, type PesananStatus } from '../schemas/pesanan.schema';

export class ListPesananDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(pesananStatuses)
  status?: PesananStatus;

  @IsOptional()
  @IsString()
  date?: string;
}
