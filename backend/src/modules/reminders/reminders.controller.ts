import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { ListRemindersDto } from './dto/list-reminders.dto';
import { MobileCreateReminderDto } from './dto/mobile-create-reminder.dto';
import { UpdateReminderDto } from './dto/update-reminder.dto';
import { RemindersService } from './reminders.service';

@Controller('reminders')
@UseGuards(JwtAuthGuard)
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Get()
  async findAll(@Query() query: ListRemindersDto) {
    return {
      success: true,
      message: 'Reminders list',
      data: await this.remindersService.findAll(query),
    };
  }

  @Get('mobile/my')
  async mobileMine(@CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Mobile reminders list',
      data: await this.remindersService.findMobile(userId),
    };
  }

  @Post('mobile')
  async createMobile(
    @Body() dto: MobileCreateReminderDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Mobile reminder created',
      data: await this.remindersService.createMobile(dto, userId),
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return {
      success: true,
      message: 'Reminder detail',
      data: await this.remindersService.findById(id),
    };
  }

  @Post()
  async create(
    @Body() dto: CreateReminderDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Reminder created',
      data: await this.remindersService.create(dto, userId),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateReminderDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Reminder updated',
      data: await this.remindersService.update(id, dto, userId),
    };
  }

  @Post(':id/send-now')
  async sendNow(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Reminder sent',
      data: await this.remindersService.sendNow(id, userId),
    };
  }

  @Post(':id/complete')
  async complete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Reminder completed',
      data: await this.remindersService.markCompleted(id, userId),
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Reminder deleted',
      data: await this.remindersService.softDelete(id, userId),
    };
  }
}
