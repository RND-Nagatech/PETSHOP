import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';
import { WhatsappService } from '../whatsapp/whatsapp.service';

@Injectable()
export class GroomingReminderProcessor
  implements OnModuleInit, OnModuleDestroy
{
  private worker: Worker | null = null;
  private readonly logger = new Logger(GroomingReminderProcessor.name);

  constructor(
    private readonly config: ConfigService,
    private readonly whatsapp: WhatsappService,
    @Inject('REDIS_CONNECTION') private readonly redis: Redis | null,
  ) {}

  onModuleInit() {
    if (!this.redis) {
      this.logger.warn('Redis not configured; processor will not start');
      return;
    }

    this.worker = new Worker(
      'whatsapp-notification',
      async (job: Job) => {
        this.logger.log(`Processing job ${job.id} ${job.name}`);
        const data = job.data as any;
        return this.whatsapp.sendText(data.phone, data.message, {
          type: data.type || 'grooming_reminder',
          customerId: data.customerId,
          petId: data.petId,
        });
      },
      { connection: this.redis as any, concurrency: 3 },
    );

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Job ${job?.id ?? 'unknown'} failed: ${err.message}`);
    });

    this.worker.on('completed', (job) => {
      this.logger.log(`Job ${job.id} completed`);
    });
  }

  async onModuleDestroy() {
    if (this.worker) await this.worker.close();
  }
}
