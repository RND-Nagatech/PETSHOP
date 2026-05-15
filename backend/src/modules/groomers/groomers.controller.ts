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
import { IsString, MinLength } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateGroomerDto } from './dto/create-groomer.dto';
import { ListGroomersDto } from './dto/list-groomers.dto';
import { UpdateGroomerDto } from './dto/update-groomer.dto';
import { GroomersService } from './groomers.service';

class ReactivateGroomerDto {
  @IsString()
  @MinLength(1)
  nama_groomer!: string;
}

@UseGuards(JwtAuthGuard)
@Controller('groomers')
export class GroomersController {
  constructor(private readonly groomersService: GroomersService) {}

  @Get()
  async findAll(@Query() query: ListGroomersDto) {
    return {
      success: true,
      data: await this.groomersService.findAll(query),
    };
  }

  @Post()
  async create(@Body() dto: CreateGroomerDto) {
    return {
      success: true,
      message: 'Groomer berhasil ditambahkan',
      data: await this.groomersService.create(dto),
    };
  }

  @Patch(':id/reactivate')
  async reactivate(@Param('id') id: string, @Body() dto: ReactivateGroomerDto) {
    return {
      success: true,
      message: 'Groomer berhasil diaktifkan kembali',
      data: await this.groomersService.reactivate(id, dto.nama_groomer),
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateGroomerDto) {
    return {
      success: true,
      message: 'Groomer berhasil diperbarui',
      data: await this.groomersService.update(id, dto),
    };
  }

  @Delete(':id')
  async softDelete(@Param('id') id: string) {
    return {
      success: true,
      message: 'Groomer berhasil dihapus',
      data: await this.groomersService.softDelete(id),
    };
  }
}
