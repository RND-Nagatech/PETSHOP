import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GroomersController } from './groomers.controller';
import { GroomersService } from './groomers.service';
import { Groomer, GroomerSchema } from './schemas/groomer.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Groomer.name, schema: GroomerSchema }]),
  ],
  controllers: [GroomersController],
  providers: [GroomersService],
  exports: [GroomersService],
})
export class GroomersModule {}
