import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CartsModule } from '../carts/carts.module';
import { Counter, CounterSchema } from '../customers/schemas/counter.schema';
import { Customer, CustomerSchema } from '../customers/schemas/customer.schema';
import { NotificationsModule } from '../notifications/notifications.module';
import { Product, ProductSchema } from '../products/schemas/product.schema';
import { SettingsModule } from '../settings/settings.module';
import { User, UserSchema } from '../../database/schemas/user.schema';
import { PesananController } from './pesanan.controller';
import { PesananExpiryScheduler } from './pesanan-expiry.scheduler';
import { PesananService } from './pesanan.service';
import { Pesanan, PesananSchema } from './schemas/pesanan.schema';

@Module({
  imports: [
    CartsModule,
    SettingsModule,
    NotificationsModule,
    MongooseModule.forFeature([
      { name: Pesanan.name, schema: PesananSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Customer.name, schema: CustomerSchema },
      { name: User.name, schema: UserSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  controllers: [PesananController],
  providers: [PesananService, PesananExpiryScheduler],
  exports: [PesananService],
})
export class PesananModule {}
