import { IsString, MinLength } from 'class-validator';

export class CreateGroomerDto {
  @IsString()
  @MinLength(1)
  kode_groomer!: string;

  @IsString()
  @MinLength(1)
  nama_groomer!: string;
}
