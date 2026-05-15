import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BannersService } from './banners.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Controller('banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Get('active')
  async active() {
    return {
      success: true,
      message: 'Active banners',
      data: await this.bannersService.findActive(),
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    return {
      success: true,
      message: 'Banners list',
      data: await this.bannersService.findAll(),
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() dto: CreateBannerDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Banner created',
      data: await this.bannersService.create(dto, userId),
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBannerDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Banner updated',
      data: await this.bannersService.update(id, dto, userId),
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Banner deleted',
      data: await this.bannersService.softDelete(id, userId),
    };
  }
}
