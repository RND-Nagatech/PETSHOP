import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RemindersService } from './reminders.service';

@Injectable()
export class RemindersScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RemindersScheduler.name);
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    private readonly config: ConfigService,
    private readonly remindersService: RemindersService,
  ) {}

  onModuleInit() {
    const enabled =
      this.config.get<string>('REMINDER_SCHEDULER_ENABLED') !== 'false';
    if (!enabled) {
      this.logger.log('Reminder scheduler disabled by config');
      return;
    }
    const intervalMs = Number(
      this.config.get<string>('REMINDER_SCHEDULER_INTERVAL_MS') || 60000,
    );
    this.timer = setInterval(() => void this.tick(), intervalMs);
    void this.tick();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private async tick() {
    if (this.running) return;
    this.running = true;
    try {
      await this.remindersService.processDueReminders();
    } catch (err) {
      this.logger.error('Failed to process reminders', err as Error);
    } finally {
      this.running = false;
    }
  }
}
