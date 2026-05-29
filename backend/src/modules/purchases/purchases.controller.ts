import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { ListPurchasesDto } from './dto/list-purchases.dto';
import { PurchasesService } from './purchases.service';

@Controller('purchases')
@UseGuards(JwtAuthGuard)
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Get()
  async findAll(@Query() query: ListPurchasesDto) {
    return {
      success: true,
      message: 'Purchases list',
      data: await this.purchasesService.findAll(query),
    };
  }

  @Get('next-number')
  async nextNumber(@Query('date') date?: string) {
    const purchaseDate = date ? new Date(date) : new Date();
    return {
      success: true,
      message: 'Next purchase number',
      data: {
        no_pembelian: await this.purchasesService.getNextNumber(purchaseDate),
      },
    };
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return {
      success: true,
      message: 'Purchase detail',
      data: await this.purchasesService.findById(id),
    };
  }

  @Post()
  async create(
    @Body() dto: CreatePurchaseDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Purchase saved',
      data: await this.purchasesService.create(dto, userId),
    };
  }
}
