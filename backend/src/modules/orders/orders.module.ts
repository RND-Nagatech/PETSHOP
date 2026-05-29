import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuditModule } from '../audit/audit.module';
import { Counter, CounterSchema } from '../customers/schemas/counter.schema';
import { Product, ProductSchema } from '../products/schemas/product.schema';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { Order, OrderSchema } from './schemas/order.schema';
import { NotificationsModule } from '../notifications/notifications.module';
import { EventsGateway } from '../../gateways/events.gateway';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
    AuditModule,
    NotificationsModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService, EventsGateway],
  exports: [OrdersService],
})
export class OrdersModule {}
