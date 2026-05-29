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
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { ListSuppliersDto } from './dto/list-suppliers.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { SuppliersService } from './suppliers.service';

@Controller('suppliers')
@UseGuards(JwtAuthGuard)
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  async findAll(@Query() query: ListSuppliersDto) {
    return {
      success: true,
      message: 'Suppliers list',
      data: await this.suppliersService.findAll(query),
    };
  }

  @Get('summary')
  async summary() {
    return {
      success: true,
      message: 'Suppliers summary',
      data: await this.suppliersService.getSummary(),
    };
  }

  @Post()
  async create(
    @Body() dto: CreateSupplierDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Supplier created',
      data: await this.suppliersService.create(dto, userId),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateSupplierDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Supplier updated',
      data: await this.suppliersService.update(id, dto, userId),
    };
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Supplier deleted',
      data: await this.suppliersService.softDelete(id, userId),
    };
  }
}
