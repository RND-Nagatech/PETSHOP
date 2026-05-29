import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import {
  reminderStatuses,
  reminderTypes,
  type ReminderStatus,
  type ReminderType,
} from '../schemas/reminder.schema';

export class ListRemindersDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(reminderTypes)
  type?: ReminderType;

  @IsOptional()
  @IsIn(reminderStatuses)
  status?: ReminderStatus;

  @IsOptional()
  @IsString()
  tab?: 'all' | 'upcoming' | 'overdue' | 'completed';

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number;
}
