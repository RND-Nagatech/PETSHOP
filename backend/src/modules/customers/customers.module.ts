import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuditModule } from '../audit/audit.module';
import { Pet, PetSchema } from '../pets/schemas/pet.schema';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { Counter, CounterSchema } from './schemas/counter.schema';
import { Customer, CustomerSchema } from './schemas/customer.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Customer.name, schema: CustomerSchema },
      { name: Pet.name, schema: PetSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
    AuditModule,
    WhatsappModule,
  ],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}
