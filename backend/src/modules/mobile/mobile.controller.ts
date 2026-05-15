import { Controller, Get } from '@nestjs/common';
import { MobileService } from './mobile.service';

@Controller('mobile')
export class MobileController {
  constructor(private readonly mobileService: MobileService) {}

  @Get('home')
  async home() {
    return {
      success: true,
      message: 'Mobile home data',
      data: await this.mobileService.getHome(),
    };
  }

  @Get('categories')
  async categories() {
    return {
      success: true,
      message: 'Mobile categories data',
      data: await this.mobileService.getCategories(),
    };
  }
}
