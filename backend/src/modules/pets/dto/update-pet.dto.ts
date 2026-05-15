import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { petGenders, petSpecies, petStatuses } from '../schemas/pet.schema';

export class UpdatePetDto {
  @IsOptional()
  @IsString()
  nama_hewan?: string;

  @IsOptional()
  @IsIn(petSpecies)
  jenis?: (typeof petSpecies)[number];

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

  @IsOptional()
  @IsIn(petStatuses)
  status?: (typeof petStatuses)[number];
}
