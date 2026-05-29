import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { LoggerModule } from 'nestjs-pino';
import appConfig from './config/app.config';
import { validateEnv } from './config/validate-env';
import { AuthModule } from './modules/auth/auth.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { UsersModule } from './modules/users/users.module';
import { CustomersModule } from './modules/customers/customers.module';
import { PetsModule } from './modules/pets/pets.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { GroomingsModule } from './modules/groomings/groomings.module';
import { GroomersModule } from './modules/groomers/groomers.module';
import { ProductsModule } from './modules/products/products.module';
import { PesananModule } from './modules/pesanan/pesanan.module';
import { PurchasesModule } from './modules/purchases/purchases.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { OrdersModule } from './modules/orders/orders.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { MembershipsModule } from './modules/memberships/memberships.module';
import { PromotionsModule } from './modules/promotions/promotions.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReportsModule } from './modules/reports/reports.module';
import { RemindersModule } from './modules/reminders/reminders.module';
import { SettingsModule } from './modules/settings/settings.module';
import { AuditModule } from './modules/audit/audit.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { BannersModule } from './modules/banners/banners.module';
import { CartsModule } from './modules/carts/carts.module';
import { MobileModule } from './modules/mobile/mobile.module';
import { QueueModule } from './queues/queue.module';
import { EventsGateway } from './gateways/events.gateway';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      validate: validateEnv,
      envFilePath: ['.env'],
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        transport:
          process.env.NODE_ENV === 'production'
            ? undefined
            : {
                target: 'pino-pretty',
                options: { colorize: true, singleLine: true },
              },
      },
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('mongo.uri'),
      }),
    }),
    QueueModule,
    AuthModule,
    DashboardModule,
    UsersModule,
    CustomersModule,
    PetsModule,
    BookingsModule,
    GroomingsModule,
    GroomersModule,
    ProductsModule,
    PesananModule,
    SuppliersModule,
    PurchasesModule,
    InventoryModule,
    OrdersModule,
    PaymentsModule,
    MembershipsModule,
    PromotionsModule,
    NotificationsModule,
    ReportsModule,
    RemindersModule,
    SettingsModule,
    AuditModule,
    UploadsModule,
    BannersModule,
    CartsModule,
    MobileModule,
  ],
  providers: [EventsGateway],
})
export class AppModule {}
