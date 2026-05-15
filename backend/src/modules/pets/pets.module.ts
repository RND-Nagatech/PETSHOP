import { Module } from '@nestjs/common';
import { CustomersModule } from '../customers/customers.module';
import { PetsController } from './pets.controller';

@Module({
  imports: [CustomersModule],
  controllers: [PetsController],
})
export class PetsModule {}
