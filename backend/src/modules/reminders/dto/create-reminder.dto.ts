import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import {
  reminderChannels,
  reminderRepeats,
  reminderTypes,
  type ReminderChannel,
  type ReminderRepeat,
  type ReminderType,
} from '../schemas/reminder.schema';

export class CreateReminderDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  message!: string;

  @IsOptional()
  @IsIn(reminderTypes)
  type?: ReminderType;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsMongoId()
  customerId?: string;

  @IsOptional()
  @IsMongoId()
  petId?: string;

  @IsOptional()
  @IsString()
  targetName?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsIn(reminderChannels)
  channel?: ReminderChannel;

  @IsDateString()
  scheduledAt!: string;

  @IsOptional()
  @IsIn(reminderRepeats)
  repeat?: ReminderRepeat;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  remindBeforeMinutes?: number;
}
