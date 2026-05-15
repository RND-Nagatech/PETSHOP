import { IsOptional, IsString } from 'class-validator';

export class ListGroomersDto {
  @IsOptional()
  @IsString()
  search?: string;
}
