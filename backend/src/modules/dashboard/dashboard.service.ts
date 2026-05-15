import { Injectable } from '@nestjs/common';
import { BookingsService } from '../bookings/bookings.service';
import { ProductsService } from '../products/products.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly productsService: ProductsService,
  ) {}

  async summary(date?: string) {
    const [data, lowStocks] = await Promise.all([
      this.bookingsService.getDashboard(date),
      this.productsService.getLowStock(5),
    ]);

    return {
      ...data,
      metrics: {
        ...data.metrics,
        lowStockItems: lowStocks.length,
      },
      lowStocks,
    };
  }
}
