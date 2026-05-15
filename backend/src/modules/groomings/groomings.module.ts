import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuditModule } from '../audit/audit.module';
import { GroomingsController } from './groomings.controller';
import { GroomingsService } from './groomings.service';
import {
  GroomingService,
  GroomingServiceSchema,
} from './schemas/grooming-service.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GroomingService.name, schema: GroomingServiceSchema },
    ]),
    AuditModule,
  ],
  controllers: [GroomingsController],
  providers: [GroomingsService],
  exports: [GroomingsService],
})
export class GroomingsModule {}
