import { Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ListNotificationsDto } from './dto/list-notifications.dto';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async findAll(@Query() query: ListNotificationsDto) {
    return {
      success: true,
      message: 'Notifications list',
      data: await this.notificationsService.findAll(query),
    };
  }

  @Patch('read-all')
  async markAllRead() {
    return {
      success: true,
      message: 'All notifications marked as read',
      data: await this.notificationsService.markAllRead(),
    };
  }

  @Patch(':id/read')
  async markRead(@Param('id') id: string) {
    return {
      success: true,
      message: 'Notification marked as read',
      data: await this.notificationsService.markRead(id),
    };
  }
}
