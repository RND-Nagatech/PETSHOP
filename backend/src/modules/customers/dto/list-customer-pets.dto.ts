import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { customerSources } from '../schemas/customer.schema';
import { petSpecies, petStatuses } from '../../pets/schemas/pet.schema';

export class ListCustomerPetsDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(petSpecies)
  jenis?: (typeof petSpecies)[number];

  @IsOptional()
  @IsIn(petStatuses)
  status?: (typeof petStatuses)[number];

  @IsOptional()
  @IsIn(customerSources)
  source?: (typeof customerSources)[number];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
