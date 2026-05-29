import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { Counter, CounterDocument } from '../customers/schemas/counter.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { EventsGateway } from '../../gateways/events.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ListOrdersDto } from './dto/list-orders.dto';
import { Order, OrderDocument } from './schemas/order.schema';

type OrderWithId = Order & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<CounterDocument>,
    private readonly auditService: AuditService,
    private readonly eventsGateway: EventsGateway,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(
    dto: CreateOrderDto,
    actorId?: string,
    source: 'admin' | 'mobile' = 'admin',
  ) {
    // 1. Validate and fetch products
    const productIds = dto.items.map((item) => item.productId);
    const products = await this.productModel.find({
      _id: { $in: productIds },
      status_delete: false,
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('Beberapa produk tidak ditemukan');
    }

    // 2. Check stock for each item
    for (const item of dto.items) {
      const product = products.find((p) => String(p._id) === item.productId);
      if (!product) throw new BadRequestException('Produk tidak ditemukan');
      if (product.stok < item.qty) {
        throw new BadRequestException(
          `Stok ${product.nama_produk} tidak cukup. Tersedia: ${product.stok}`,
        );
      }
    }

    // 3. Build order items and compute totals
    const orderItems = dto.items.map((item) => {
      const product = products.find((p) => String(p._id) === item.productId)!;
      return {
        productId: item.productId,
        kode_produk: product.kode_produk,
        nama_produk: product.nama_produk,
        harga_jual: product.harga_jual,
        qty: item.qty,
        subtotal: product.harga_jual * item.qty,
      };
    });

    const subtotal = orderItems.reduce((s, i) => s + i.subtotal, 0);
    const discount = dto.discount ?? 0;
    const shippingFee = dto.shippingFee ?? 0;
    const total = Math.max(0, subtotal - discount + shippingFee);
    const cashReceived = dto.cashReceived ?? 0;
    const cashChange =
      dto.paymentMethod === 'cash' || dto.paymentMethod === 'cod'
        ? Math.max(0, cashReceived - total)
        : 0;

    // 4. Generate no_transaksi with date prefix
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = String(now.getFullYear());
    const dateStr = `${dd}${mm}${yyyy}`;
    const counterKey = `order_${dateStr}`;

    const counter = await this.counterModel.findOneAndUpdate(
      { key: counterKey },
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    );
    const no_transaksi = `INV-${dateStr}-${String(counter.seq).padStart(4, '0')}`;

    // 5. Create the order
    const status = dto.status ?? 'completed';
    const order = await this.orderModel.create({
      no_transaksi,
      customerId: dto.customerId
        ? new Types.ObjectId(dto.customerId)
        : undefined,
      customerName: dto.customerName ?? '',
      customerPhone: dto.customerPhone ?? '',
      isMember: dto.isMember ?? false,
      items: orderItems,
      subtotal,
      discount,
      shippingFee,
      total,
      paymentMethod: dto.paymentMethod,
      cashReceived,
      cashChange,
      notes: dto.notes ?? '',
      shippingAddress: dto.shippingAddress,
      status,
    });

    // 6. Deduct stock when order is completed
    if (status === 'completed') {
      for (const item of orderItems) {
        const product = products.find((p) => String(p._id) === item.productId)!;
        const qtyBefore = product.stok;
        const qtyAfter = qtyBefore - item.qty;
        await this.productModel.findByIdAndUpdate(item.productId, {
          $set: { stok: qtyAfter },
          $push: {
            stockHistory: {
              type: 'sale',
              qtyBefore,
              qtyAfter,
              delta: -item.qty,
              note: `Terjual via POS - ${no_transaksi}`,
              createdAt: new Date(),
            },
          },
        });
      }
    }

    await this.auditService.log({
      actorId,
      action: 'order.created',
      resource: 'tt_orders',
      resourceId: order.id,
      meta: { no_transaksi, total },
    });

    const response = this.toResponse(order);
    this.eventsGateway.emit('orderCreated', response);
    await this.notificationsService.create({
      type: 'order_created',
      source,
      title: source === 'mobile' ? 'Pesanan mobile baru' : 'Transaksi baru',
      message: `${no_transaksi} berhasil dibuat dengan total Rp ${total.toLocaleString('id-ID')}.`,
      resource: 'tt_orders',
      resourceId: order.id,
      payload: response,
    });

    return response;
  }

  async findAll(query: ListOrdersDto) {
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    if (query.search) {
      const re = new RegExp(query.search, 'i');
      filter.$or = [
        { no_transaksi: re },
        { customerName: re },
        { customerPhone: re },
      ];
    }
    if (query.date) {
      const start = new Date(query.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(query.date);
      end.setHours(23, 59, 59, 999);
      filter.createdAt = { $gte: start, $lte: end };
    }

    const orders = await this.orderModel
      .find(filter)
      .sort({ createdAt: -1 })
      .lean<OrderWithId[]>();
    return orders.map((o) => this.toResponse(o));
  }

  async findById(id: string) {
    const order = await this.orderModel.findById(id).lean<OrderWithId>();
    if (!order) throw new NotFoundException('Transaksi tidak ditemukan');
    return this.toResponse(order);
  }

  private toResponse(order: OrderWithId) {
    return {
      id: order.id ?? String(order._id),
      no_transaksi: order.no_transaksi,
      customerId: order.customerId ? String(order.customerId) : undefined,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      isMember: order.isMember,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      shippingFee: order.shippingFee ?? 0,
      total: order.total,
      paymentMethod: order.paymentMethod,
      cashReceived: order.cashReceived,
      cashChange: order.cashChange,
      notes: order.notes,
      shippingAddress: order.shippingAddress,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
