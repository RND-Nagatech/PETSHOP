import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TtBooking, TtBookingSchema } from '../bookings/schemas/booking.schema';
import { Order, OrderSchema } from '../orders/schemas/order.schema';
import { Purchase, PurchaseSchema } from '../purchases/schemas/purchase.schema';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
      { name: TtBooking.name, schema: TtBookingSchema },
      { name: Purchase.name, schema: PurchaseSchema },
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
