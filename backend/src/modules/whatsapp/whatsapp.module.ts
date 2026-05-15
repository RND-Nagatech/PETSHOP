import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WhatsappService } from './whatsapp.service';
import { MongooseModule } from '@nestjs/mongoose';
import { WhatsappLog, WhatsappLogSchema } from './schemas/whatsapp-log.schema';

@Module({
    imports: [ConfigModule, MongooseModule.forFeature([{ name: WhatsappLog.name, schema: WhatsappLogSchema }])],
    providers: [WhatsappService],
    exports: [WhatsappService],
})
export class WhatsappModule { }
