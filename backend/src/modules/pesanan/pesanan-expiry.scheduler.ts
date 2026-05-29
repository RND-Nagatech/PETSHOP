import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PesananService } from './pesanan.service';

@Injectable()
export class PesananExpiryScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PesananExpiryScheduler.name);
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    private readonly config: ConfigService,
    private readonly pesananService: PesananService,
  ) {}

  onModuleInit() {
    const enabled =
      this.config.get<string>('PESANAN_EXPIRY_SCHEDULER_ENABLED') !== 'false';
    if (!enabled) {
      this.logger.log('Pesanan expiry scheduler disabled by config');
      return;
    }

    const intervalMs = Number(
      this.config.get<string>('PESANAN_EXPIRY_SCHEDULER_INTERVAL_MS') || 60000,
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
      const count = await this.pesananService.cancelExpiredPendingPayments();
      if (count > 0) {
        this.logger.log(`Cancelled ${count} expired pending pesanan`);
      }
    } catch (error) {
      this.logger.error(
        'Failed to cancel expired pending pesanan',
        error as Error,
      );
    } finally {
      this.running = false;
    }
  }
}
