import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BannersModule } from '../banners/banners.module';
import { BookingsModule } from '../bookings/bookings.module';
import { TtBooking, TtBookingSchema } from '../bookings/schemas/booking.schema';
import { Counter, CounterSchema } from '../customers/schemas/counter.schema';
import { CartsModule } from '../carts/carts.module';
import { Customer, CustomerSchema } from '../customers/schemas/customer.schema';
import { User, UserSchema } from '../../database/schemas/user.schema';
import {
  GroomingService,
  GroomingServiceSchema,
} from '../groomings/schemas/grooming-service.schema';
import { Order, OrderSchema } from '../orders/schemas/order.schema';
import { PesananModule } from '../pesanan/pesanan.module';
import { Pet, PetSchema } from '../pets/schemas/pet.schema';
import { Product, ProductSchema } from '../products/schemas/product.schema';
import { SettingsModule } from '../settings/settings.module';
import { MobileController } from './mobile.controller';
import { MobileService } from './mobile.service';

@Module({
  imports: [
    BannersModule,
    BookingsModule,
    SettingsModule,
    CartsModule,
    PesananModule,
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Order.name, schema: OrderSchema },
      { name: GroomingService.name, schema: GroomingServiceSchema },
      { name: TtBooking.name, schema: TtBookingSchema },
      { name: User.name, schema: UserSchema },
      { name: Customer.name, schema: CustomerSchema },
      { name: Pet.name, schema: PetSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  controllers: [MobileController],
  providers: [MobileService],
})
export class MobileModule {}
