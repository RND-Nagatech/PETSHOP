import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateGroomerDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  kode_groomer?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  nama_groomer?: string;
}
