import { IsEmail, IsIn, IsOptional, IsString } from 'class-validator';
import { customerStatuses } from '../schemas/customer.schema';

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  nama_customer?: string;

  @IsOptional()
  @IsString()
  no_hp?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  alamat?: string;

  @IsOptional()
  @IsIn(customerStatuses)
  status?: (typeof customerStatuses)[number];
}
