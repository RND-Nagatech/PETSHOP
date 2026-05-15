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
import { CartsService } from './carts.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  @Get()
  async findMine(@CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Cart detail',
      data: await this.cartsService.findMine(userId),
    };
  }

  @Post('items')
  async addItem(
    @CurrentUser('sub') userId: string,
    @Body() dto: AddCartItemDto,
  ) {
    return {
      success: true,
      message: 'Produk ditambahkan ke keranjang',
      data: await this.cartsService.addItem(userId, dto),
    };
  }

  @Patch('items/:productId')
  async updateItem(
    @CurrentUser('sub') userId: string,
    @Param('productId') productId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return {
      success: true,
      message: 'Keranjang diperbarui',
      data: await this.cartsService.updateItem(userId, productId, dto),
    };
  }

  @Delete('items/:productId')
  async removeItem(
    @CurrentUser('sub') userId: string,
    @Param('productId') productId: string,
  ) {
    return {
      success: true,
      message: 'Produk dihapus dari keranjang',
      data: await this.cartsService.removeItem(userId, productId),
    };
  }

  @Delete()
  async clear(@CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Keranjang dikosongkan',
      data: await this.cartsService.clear(userId),
    };
  }
}
