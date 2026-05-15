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
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateGroomingServiceDto } from './dto/create-grooming-service.dto';
import { ListGroomingServicesDto } from './dto/list-grooming-services.dto';
import { UpdateGroomingServiceDto } from './dto/update-grooming-service.dto';
import { GroomingsService } from './groomings.service';

@Controller('groomings')
@UseGuards(JwtAuthGuard)
export class GroomingsController {
  constructor(private readonly groomingsService: GroomingsService) {}

  @Get()
  async findAll(@Query() query: ListGroomingServicesDto) {
    return {
      success: true,
      message: 'Grooming services list',
      data: await this.groomingsService.findAll(query),
    };
  }

  @Get('summary')
  async summary() {
    return {
      success: true,
      message: 'Grooming services summary',
      data: await this.groomingsService.getSummary(),
    };
  }

  @Post()
  async create(
    @Body() dto: CreateGroomingServiceDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Grooming service created',
      data: await this.groomingsService.create(dto, userId),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateGroomingServiceDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Grooming service updated',
      data: await this.groomingsService.update(id, dto, userId),
    };
  }

  @Delete(':id')
  async deactivate(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Grooming service deactivated',
      data: await this.groomingsService.deactivate(id, userId),
    };
  }
}
