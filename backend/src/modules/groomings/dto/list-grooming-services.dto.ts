import { IsIn, IsOptional, IsString } from 'class-validator';
import {
  groomingCategories,
  groomingPetTypes,
  groomingStatuses,
  type GroomingCategory,
  type GroomingPetType,
  type GroomingStatus,
} from '../schemas/grooming-service.schema';

export class ListGroomingServicesDto {
  @IsOptional()
  @IsIn(groomingCategories)
  category?: GroomingCategory;

  @IsOptional()
  @IsIn(groomingPetTypes)
  petType?: GroomingPetType;

  @IsOptional()
  @IsIn(groomingStatuses)
  status?: GroomingStatus;

  @IsOptional()
  @IsString()
  search?: string;
}
