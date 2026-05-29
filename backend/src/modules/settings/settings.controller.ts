import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DeliveryQuoteDto } from './dto/delivery-quote.dto';
import { UpdateBusinessSettingsDto } from './dto/update-business-settings.dto';
import { UpdateGeneralSettingsDto } from './dto/update-general-settings.dto';
import { SettingsService } from './settings.service';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('mobile')
  async mobileSettings() {
    return {
      success: true,
      message: 'Mobile settings',
      data: await this.settingsService.getMobileSettings(),
    };
  }

  @Post('delivery-quote')
  async deliveryQuote(@Body() dto: DeliveryQuoteDto) {
    return {
      success: true,
      message: 'Delivery quote calculated',
      data: await this.settingsService.quoteDelivery(dto),
    };
  }

  @Get('general')
  @UseGuards(JwtAuthGuard)
  async general() {
    return {
      success: true,
      message: 'General settings',
      data: await this.settingsService.getGeneral(),
    };
  }

  @Patch('general')
  @UseGuards(JwtAuthGuard)
  async updateGeneral(
    @Body() dto: UpdateGeneralSettingsDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'General settings updated',
      data: await this.settingsService.updateGeneral(dto, userId),
    };
  }

  @Get('business')
  @UseGuards(JwtAuthGuard)
  async business() {
    return {
      success: true,
      message: 'Business settings',
      data: await this.settingsService.getBusiness(),
    };
  }

  @Patch('business')
  @UseGuards(JwtAuthGuard)
  async updateBusiness(
    @Body() dto: UpdateBusinessSettingsDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Business settings updated',
      data: await this.settingsService.updateBusiness(dto, userId),
    };
  }
}
