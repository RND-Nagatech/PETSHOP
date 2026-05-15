import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { customerSources } from '../schemas/customer.schema';
import { petGenders, petSpecies } from '../../pets/schemas/pet.schema';

export class CreateCustomerDto {
  @IsString()
  nama_customer!: string;

  @IsString()
  no_hp!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  alamat?: string;

  @IsOptional()
  @IsIn(customerSources)
  source?: (typeof customerSources)[number];

  @IsString()
  nama_hewan!: string;

  @IsIn(petSpecies)
  jenis!: (typeof petSpecies)[number];

  @IsOptional()
  @IsString()
  ras?: string;

  @IsOptional()
  @IsIn(petGenders)
  gender?: (typeof petGenders)[number];

  @IsOptional()
  @IsDateString()
  tanggal_lahir?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  berat?: number;

  @IsOptional()
  @IsString()
  warna?: string;

  @IsOptional()
  @IsString()
  foto_url?: string;

  @IsOptional()
  @IsString()
  catatan_khusus?: string;
}
