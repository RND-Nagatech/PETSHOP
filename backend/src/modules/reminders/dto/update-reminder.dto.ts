import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional } from 'class-validator';
import { CreateReminderDto } from './create-reminder.dto';
import {
  reminderStatuses,
  type ReminderStatus,
} from '../schemas/reminder.schema';

export class UpdateReminderDto extends PartialType(CreateReminderDto) {
  @IsOptional()
  @IsIn(reminderStatuses)
  status?: ReminderStatus;
}
