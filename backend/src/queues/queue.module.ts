import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { Queue } from 'bullmq';

type RedisConnection = Redis | null;
type NotificationQueue = Queue | null;

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CONNECTION',
      inject: [ConfigService],
      useFactory: (configService: ConfigService): RedisConnection => {
        if (!configService.get<boolean>('redis.enabled')) {
          return null;
        }

        return new Redis({
          host: configService.getOrThrow<string>('redis.host'),
          port: configService.getOrThrow<number>('redis.port'),
          password: configService.get<string>('redis.password'),
          maxRetriesPerRequest: null,
        });
      },
    },
    {
      provide: 'NOTIFICATION_QUEUE',
      inject: ['REDIS_CONNECTION'],
      useFactory: (connection: RedisConnection): NotificationQueue => {
        if (!connection) {
          return null;
        }

        return new Queue('notifications', { connection });
      },
    },
    {
      provide: 'WHATSAPP_QUEUE',
      inject: ['REDIS_CONNECTION'],
      useFactory: (connection: RedisConnection): NotificationQueue => {
        if (!connection) return null;
        return new Queue('whatsapp-notification', { connection });
      },
    },
  ],
  exports: ['REDIS_CONNECTION', 'NOTIFICATION_QUEUE', 'WHATSAPP_QUEUE'],
})
export class QueueModule { }
