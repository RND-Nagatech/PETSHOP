import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BannersModule } from '../banners/banners.module';
import { TtBooking, TtBookingSchema } from '../bookings/schemas/booking.schema';
import {
  GroomingService,
  GroomingServiceSchema,
} from '../groomings/schemas/grooming-service.schema';
import { Order, OrderSchema } from '../orders/schemas/order.schema';
import { Product, ProductSchema } from '../products/schemas/product.schema';
import { MobileController } from './mobile.controller';
import { MobileService } from './mobile.service';

@Module({
  imports: [
    BannersModule,
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Order.name, schema: OrderSchema },
      { name: GroomingService.name, schema: GroomingServiceSchema },
      { name: TtBooking.name, schema: TtBookingSchema },
    ]),
  ],
  controllers: [MobileController],
  providers: [MobileService],
})
export class MobileModule {}
