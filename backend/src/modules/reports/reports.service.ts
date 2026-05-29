import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  TtBooking,
  TtBookingDocument,
} from '../bookings/schemas/booking.schema';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import {
  Purchase,
  PurchaseDocument,
} from '../purchases/schemas/purchase.schema';
import { FinancialReportDto } from './dto/financial-report.dto';

export interface FinancialReportRow {
  no: number;
  kategori: string;
  deskripsi?: string;
  uangMasuk: number;
  uangKeluar: number;
  tanggal?: Date;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(TtBooking.name)
    private readonly bookingModel: Model<TtBookingDocument>,
    @InjectModel(Purchase.name)
    private readonly purchaseModel: Model<PurchaseDocument>,
  ) {}

  async getFinancialReport(query: FinancialReportDto) {
    const { start, end } = this.getDateRange(query.startDate, query.endDate);
    const detailRows = await this.getFinancialDetailRows(start, end);
    const rows =
      query.type === 'summary'
        ? this.toSummaryRows(detailRows)
        : detailRows.map((row, index) => ({ ...row, no: index + 1 }));

    return {
      type: query.type,
      period: { startDate: query.startDate, endDate: query.endDate },
      totals: {
        uangMasuk: rows.reduce((total, row) => total + row.uangMasuk, 0),
        uangKeluar: rows.reduce((total, row) => total + row.uangKeluar, 0),
      },
      rows,
    };
  }

  private getDateRange(startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException('Format tanggal tidak valid');
    }
    if (start > end) {
      throw new BadRequestException(
        'Tanggal awal tidak boleh lebih besar dari tanggal akhir',
      );
    }

    return { start, end };
  }

  private async getFinancialDetailRows(start: Date, end: Date) {
    const [orders, bookingPayments, purchases] = await Promise.all([
      this.orderModel
        .find({ status: 'completed', createdAt: { $gte: start, $lte: end } })
        .sort({ createdAt: 1 })
        .lean<Array<Order & { createdAt?: Date }>>(),
      this.bookingModel.aggregate<{
        no_transaksi: string;
        kategori: string;
        deskripsi: string;
        uangMasuk: number;
        uangKeluar: number;
        tanggal: Date;
      }>([
        { $unwind: '$payments' },
        {
          $match: {
            'payments.paidAt': { $gte: start, $lte: end },
            status: { $ne: 'Dibatalkan' },
          },
        },
        {
          $project: {
            kategori: { $literal: 'Grooming' },
            deskripsi: {
              $concat: [
                'INV-GROOM-',
                { $toString: '$_id' },
                ' - ',
                '$service',
                ' - ',
                '$petName',
                ' / ',
                '$ownerName',
              ],
            },
            uangMasuk: '$payments.amount',
            uangKeluar: { $literal: 0 },
            tanggal: '$payments.paidAt',
          },
        },
        { $sort: { tanggal: 1 } },
      ]),
      this.purchaseModel
        .find({
          status: 'completed',
          purchaseDate: { $gte: start, $lte: end },
        })
        .sort({ purchaseDate: 1 })
        .lean<Array<Purchase & { purchaseDate?: Date }>>(),
    ]);

    const orderRows = orders.map((order) => ({
      no: 0,
      kategori: 'Penjualan Produk',
      deskripsi: `${order.no_transaksi} - ${order.items
        .map((item) => `${item.nama_produk} x${item.qty}`)
        .join(', ')}`,
      uangMasuk: order.total,
      uangKeluar: 0,
      tanggal: order.createdAt,
    }));

    const groomingRows = bookingPayments.map((payment) => ({
      no: 0,
      kategori: payment.kategori,
      deskripsi: payment.deskripsi,
      uangMasuk: payment.uangMasuk,
      uangKeluar: payment.uangKeluar,
      tanggal: payment.tanggal,
    }));

    const purchaseRows = purchases.map((purchase) => ({
      no: 0,
      kategori: 'Pembelian Produk',
      deskripsi: `${purchase.no_pembelian} - ${purchase.supplierName} - ${purchase.items
        .map((item) => `${item.nama_produk} x${item.qty}`)
        .join(', ')}`,
      uangMasuk: 0,
      uangKeluar: purchase.total,
      tanggal: purchase.purchaseDate,
    }));

    return [...orderRows, ...groomingRows, ...purchaseRows].sort(
      (a, b) =>
        new Date(a.tanggal ?? 0).getTime() - new Date(b.tanggal ?? 0).getTime(),
    );
  }

  private toSummaryRows(rows: FinancialReportRow[]) {
    const grouped = rows.reduce<Record<string, FinancialReportRow>>(
      (acc, row) => {
        acc[row.kategori] ??= {
          no: 0,
          kategori: row.kategori,
          uangMasuk: 0,
          uangKeluar: 0,
        };
        acc[row.kategori].uangMasuk += row.uangMasuk;
        acc[row.kategori].uangKeluar += row.uangKeluar;
        return acc;
      },
      {},
    );

    return Object.values(grouped).map((row, index) => ({
      ...row,
      no: index + 1,
    }));
  }
}
