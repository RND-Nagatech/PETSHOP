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
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async findAll(@Query() query: ListProductsDto) {
    return {
      success: true,
      message: 'Products list',
      data: await this.productsService.findAll(query),
    };
  }

  @Get('summary')
  async summary() {
    return {
      success: true,
      message: 'Products summary',
      data: await this.productsService.getSummary(),
    };
  }

  @Post()
  async create(
    @Body() dto: CreateProductDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Product created',
      data: await this.productsService.create(dto, userId),
    };
  }

  @Patch(':id/stock')
  async adjustStock(
    @Param('id') id: string,
    @Body() dto: AdjustStockDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Stock adjusted',
      data: await this.productsService.adjustStock(id, dto, userId),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Product updated',
      data: await this.productsService.update(id, dto, userId),
    };
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Product deleted',
      data: await this.productsService.softDelete(id, userId),
    };
  }
}
