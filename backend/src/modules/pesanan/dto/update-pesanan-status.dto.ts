import { IsIn } from 'class-validator';
import { pesananStatuses, type PesananStatus } from '../schemas/pesanan.schema';

export class UpdatePesananStatusDto {
  @IsIn(pesananStatuses)
  status!: PesananStatus;
}
