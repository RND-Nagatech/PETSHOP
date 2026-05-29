import { Injectable } from '@nestjs/common';
import { BookingsService } from '../bookings/bookings.service';
import { ProductsService } from '../products/products.service';
import { RemindersService } from '../reminders/reminders.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly productsService: ProductsService,
    private readonly remindersService: RemindersService,
  ) { }

  async summary(date?: string) {
    const [data, lowStocks] = await Promise.all([
      this.bookingsService.getDashboard(date),
      this.productsService.getLowStock(5),
    ]);

    // fetch upcoming reminders (next 3)
    const remindersResp = await this.remindersService.findAll({
      tab: 'upcoming',
      page: 1,
      limit: 3,
    } as any);
    const formattedReminders = (remindersResp.items || []).map((r) => {
      const scheduled = new Date(r.scheduledAt);
      const due = new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(scheduled);
      const time = new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(scheduled);
      return { title: r.title, due, time };
    });

    return {
      ...data,
      metrics: {
        ...data.metrics,
        lowStockItems: lowStocks.length,
      },
      lowStocks,
      reminders: formattedReminders,
    };
  }
}
