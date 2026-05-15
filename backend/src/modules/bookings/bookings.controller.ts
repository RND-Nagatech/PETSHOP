import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { ListBookingsDto } from './dto/list-bookings.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { AddBookingPaymentDto } from './dto/add-booking-payment.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) { }

  @Get()
  async findAll(@Query() query: ListBookingsDto) {
    return {
      success: true,
      message: 'Bookings list',
      data: await this.bookingsService.findAll(query),
    };
  }

  @Get('summary')
  async summary(@Query('date') date?: string) {
    return {
      success: true,
      message: 'Bookings summary',
      data: await this.bookingsService.getSummary(date),
    };
  }

  @Post()
  async create(
    @Body() dto: CreateBookingDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Booking created',
      data: await this.bookingsService.create(dto, userId),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBookingDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Booking updated',
      data: await this.bookingsService.update(id, dto, userId),
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return {
      success: true,
      message: 'Booking detail',
      data: await this.bookingsService.findById(id),
    };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBookingStatusDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Booking status updated',
      data: await this.bookingsService.updateStatus(id, dto.status, userId),
    };
  }

  @Post(':id/payments')
  async addPayment(
    @Param('id') id: string,
    @Body() dto: AddBookingPaymentDto,
    @CurrentUser('sub') userId: string,
  ) {
    return {
      success: true,
      message: 'Booking payment added',
      data: await this.bookingsService.addPayment(id, dto, userId),
    };
  }
}
