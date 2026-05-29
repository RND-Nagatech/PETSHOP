import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ListPesananDto } from './dto/list-pesanan.dto';
import { UpdatePesananStatusDto } from './dto/update-pesanan-status.dto';
import { PesananService } from './pesanan.service';

@Controller('pesanan')
@UseGuards(JwtAuthGuard)
export class PesananController {
  constructor(private readonly pesananService: PesananService) {}

  @Get()
  async findAll(@Query() query: ListPesananDto) {
    return {
      success: true,
      message: 'Data pesanan',
      data: await this.pesananService.findAll(query),
    };
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return {
      success: true,
      message: 'Detail pesanan',
      data: await this.pesananService.findById(id),
    };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePesananStatusDto,
  ) {
    return {
      success: true,
      message: 'Status pesanan berhasil diperbarui',
      data: await this.pesananService.updateStatus(id, dto),
    };
  }
}
