import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CartsService } from '../carts/carts.service';
import { Counter, CounterDocument } from '../customers/schemas/counter.schema';
import {
  Customer,
  CustomerDocument,
} from '../customers/schemas/customer.schema';
import { NotificationsService } from '../notifications/notifications.service';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { SettingsService } from '../settings/settings.service';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { MobileCheckoutDto } from '../mobile/dto/mobile-checkout.dto';
import { ListPesananDto } from './dto/list-pesanan.dto';
import { UpdatePesananStatusDto } from './dto/update-pesanan-status.dto';
import {
  PESANAN_PAYMENT_EXPIRED_REASON,
  PESANAN_PAYMENT_EXPIRY_MS,
} from './pesanan.constants';
import {
  Pesanan,
  PesananDocument,
  PesananItem,
  PesananStatus,
} from './schemas/pesanan.schema';

type PesananWithId = Pesanan & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

type CustomerWithId = Customer & { _id?: unknown; id?: string };
type UserWithId = User & { _id?: unknown; id?: string };

type PrimaryAddress = {
  label?: string;
  address?: string;
  distance_km?: number;
};

@Injectable()
export class PesananService {
  constructor(
    @InjectModel(Pesanan.name)
    private readonly pesananModel: Model<PesananDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Customer.name)
    private readonly customerModel: Model<CustomerDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<CounterDocument>,
    private readonly cartsService: CartsService,
    private readonly settingsService: SettingsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async createFromMobile(
    userId: string,
    dto: MobileCheckoutDto,
    paymentProofPath = '',
  ) {
    const [user, customer, cart, settings] = await Promise.all([
      this.userModel
        .findOne({ _id: userId, status_delete: false })
        .lean<UserWithId>(),
      this.customerModel
        .findOne({ userId: new Types.ObjectId(userId), status_delete: false })
        .lean<CustomerWithId>(),
      this.cartsService.findMine(userId),
      this.settingsService.getMobileSettings(),
    ]);

    if (!user) throw new NotFoundException('User tidak ditemukan');
    if (!customer) throw new NotFoundException('Customer belum terdaftar');

    const selectedItems = cart.items.filter((item) => item.selected);
    if (!selectedItems.length) {
      throw new BadRequestException(
        'Pilih produk di keranjang terlebih dahulu',
      );
    }

    const primaryAddress = this.getPrimaryAddress(customer);
    if (!primaryAddress?.address) {
      throw new BadRequestException('Alamat utama belum tersedia');
    }

    const productIds = selectedItems.map((item) => item.productId);
    const products = await this.productModel.find({
      _id: { $in: productIds },
      status_delete: false,
      status: 'active',
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('Beberapa produk tidak ditemukan');
    }

    const items: PesananItem[] = selectedItems.map((item) => {
      const product = products.find(
        (entry) => String(entry._id) === item.productId,
      );
      if (!product) throw new BadRequestException('Produk tidak ditemukan');
      if (product.stok < item.qty) {
        throw new BadRequestException(
          `Stok ${product.nama_produk} tidak cukup. Tersedia: ${product.stok}`,
        );
      }
      return {
        productId: item.productId,
        kode_produk: product.kode_produk,
        nama_produk: product.nama_produk,
        kategori: product.kategori,
        satuan: product.satuan,
        foto_url: product.foto_url || product.foto_produk || '',
        harga_jual: product.harga_jual,
        qty: item.qty,
        subtotal: product.harga_jual * item.qty,
      };
    });

    const distanceKm =
      primaryAddress.distance_km ?? customer.address_distance_km ?? 0;
    const deliveryQuote = this.settingsService.calculateDeliveryQuote(
      distanceKm,
      settings.business,
    );
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = 0;
    const total = Math.max(0, subtotal - discount + deliveryQuote.fee);
    const no_pesanan = await this.nextOrderNo();
    const isProofUploaded = Boolean(paymentProofPath);
    const initialPaymentStatus =
      dto.paymentMethod === 'qris' && isProofUploaded
        ? 'menunggu_verifikasi'
        : 'menunggu_pembayaran';
    const initialStatus: PesananStatus =
      dto.paymentMethod === 'qris' && isProofUploaded
        ? 'menunggu'
        : 'menunggu_pembayaran';
    const paymentExpiresAt =
      dto.paymentMethod === 'qris' && !isProofUploaded
        ? new Date(Date.now() + PESANAN_PAYMENT_EXPIRY_MS)
        : undefined;

    const pesanan = await this.pesananModel.create({
      no_pesanan,
      userId: new Types.ObjectId(userId),
      customerId: new Types.ObjectId(String(customer._id)),
      customerName: customer.nama_customer || user.fullName || user.username,
      customerPhone: customer.no_hp || user.phone || '',
      customerEmail: customer.email || user.email || '',
      source: 'mobile',
      items,
      subtotal,
      discount,
      shippingFee: deliveryQuote.fee,
      total,
      paymentMethod: dto.paymentMethod,
      paymentStatus: initialPaymentStatus,
      status: initialStatus,
      paymentProofPath,
      paymentProofUploadedAt: paymentProofPath ? new Date() : undefined,
      paymentExpiresAt,
      notes: dto.notes ?? '',
      shippingAddress: {
        label: primaryAddress.label ?? customer.address_label ?? 'Alamat Utama',
        receiverName: customer.nama_customer || user.fullName || user.username,
        receiverPhone: customer.no_hp || user.phone || '',
        address: primaryAddress.address,
        distanceKm,
      },
      status_delete: false,
    });

    for (const item of items) {
      const product = products.find(
        (entry) => String(entry._id) === item.productId,
      )!;
      const qtyBefore = product.stok;
      const qtyAfter = Math.max(0, qtyBefore - item.qty);
      await this.productModel.findByIdAndUpdate(item.productId, {
        $set: { stok: qtyAfter },
        $push: {
          stockHistory: {
            type: 'sale',
            qtyBefore,
            qtyAfter,
            delta: -item.qty,
            note: `Pesanan online - ${no_pesanan}`,
            createdAt: new Date(),
          },
        },
      });
    }

    await Promise.all(
      selectedItems.map((item) =>
        this.cartsService.removeItem(userId, item.productId),
      ),
    );

    const response = this.toResponse(pesanan);
    await this.notificationsService.create({
      type: 'order_created',
      source: 'mobile',
      title: 'Pesanan mobile baru',
      message: `${no_pesanan} dari ${response.customerName} masuk dengan total Rp ${total.toLocaleString('id-ID')}.`,
      resource: 'tt_pesanan',
      resourceId: response.id,
      payload: response,
    });

    return {
      pesanan: response,
      deliveryQuote,
      cart: await this.cartsService.findMine(userId),
    };
  }

  async findAll(query: ListPesananDto) {
    await this.cancelExpiredPendingPayments();
    const filter: Record<string, unknown> = { status_delete: false };
    if (query.status) filter.status = query.status;
    if (query.search) {
      const re = new RegExp(query.search, 'i');
      filter.$or = [
        { no_pesanan: re },
        { customerName: re },
        { customerPhone: re },
        { 'items.nama_produk': re },
      ];
    }
    if (query.date) {
      const start = new Date(query.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(query.date);
      end.setHours(23, 59, 59, 999);
      filter.createdAt = { $gte: start, $lte: end };
    }

    const items = await this.pesananModel
      .find(filter)
      .sort({ createdAt: -1 })
      .lean<PesananWithId[]>();

    return items.map((item) => this.toResponse(item));
  }

  async findMine(userId: string, query: ListPesananDto) {
    await this.cancelExpiredPendingPayments();
    const filter: Record<string, unknown> = {
      userId: new Types.ObjectId(userId),
      status_delete: false,
    };
    if (query.status) filter.status = query.status;
    if (query.search) {
      const re = new RegExp(query.search, 'i');
      filter.$or = [{ no_pesanan: re }, { 'items.nama_produk': re }];
    }

    const items = await this.pesananModel
      .find(filter)
      .sort({ createdAt: -1 })
      .lean<PesananWithId[]>();
    return items.map((item) => this.toResponse(item));
  }

  async findById(id: string) {
    await this.cancelExpiredPendingPayments();
    const item = await this.pesananModel
      .findOne({ _id: id, status_delete: false })
      .lean<PesananWithId>();
    if (!item) throw new NotFoundException('Pesanan tidak ditemukan');
    return this.toResponse(item);
  }

  async findMineById(userId: string, id: string) {
    await this.cancelExpiredPendingPayments();
    const item = await this.pesananModel
      .findOne({
        _id: id,
        userId: new Types.ObjectId(userId),
        status_delete: false,
      })
      .lean<PesananWithId>();
    if (!item) throw new NotFoundException('Pesanan tidak ditemukan');
    return this.toResponse(item);
  }

  async uploadMinePaymentProof(
    userId: string,
    id: string,
    paymentProofPath: string,
  ) {
    if (!paymentProofPath) {
      throw new BadRequestException('Bukti pembayaran wajib diunggah');
    }

    const existing = await this.pesananModel
      .findOne({
        _id: id,
        userId: new Types.ObjectId(userId),
        status_delete: false,
      })
      .lean<PesananWithId>();
    if (!existing) throw new NotFoundException('Pesanan tidak ditemukan');
    if (this.isExpiredPendingPayment(existing)) {
      await this.cancelOrder(existing, PESANAN_PAYMENT_EXPIRED_REASON);
      throw new BadRequestException('Batas waktu pembayaran sudah habis');
    }
    if (existing.status === 'selesai' || existing.status === 'dibatalkan') {
      throw new BadRequestException('Pesanan sudah tidak bisa dibayar');
    }
    if (existing.paymentMethod !== 'qris') {
      throw new BadRequestException(
        'Pesanan COD dibayar saat pesanan diterima',
      );
    }

    const item = await this.pesananModel
      .findOneAndUpdate(
        {
          _id: id,
          userId: new Types.ObjectId(userId),
          status_delete: false,
        },
        {
          $set: {
            paymentProofPath,
            paymentProofUploadedAt: new Date(),
            paymentStatus: 'menunggu_verifikasi',
            status:
              existing.status === 'menunggu_pembayaran'
                ? 'menunggu'
                : existing.status,
          },
          $unset: { paymentExpiresAt: '' },
        },
        { new: true },
      )
      .lean<PesananWithId>();
    if (!item) throw new NotFoundException('Pesanan tidak ditemukan');

    const response = this.toResponse(item);
    await this.notificationsService.create({
      type: 'order_created',
      source: 'mobile',
      title: 'Bukti pembayaran masuk',
      message: `${response.no_pesanan} mengirim bukti pembayaran QRIS.`,
      resource: 'tt_pesanan',
      resourceId: response.id,
      payload: response,
    });

    return response;
  }

  async updateStatus(id: string, dto: UpdatePesananStatusDto) {
    const existing = await this.pesananModel
      .findOne({ _id: id, status_delete: false })
      .lean<PesananWithId>();
    if (!existing) throw new NotFoundException('Pesanan tidak ditemukan');

    const patch: Record<string, unknown> = { status: dto.status };
    if (dto.status === 'selesai') patch.paymentStatus = 'lunas';
    if (dto.status === 'dibatalkan') {
      patch.paymentStatus = 'gagal';
      patch.cancelledAt = new Date();
      patch.cancellationReason =
        existing.cancellationReason || 'Dibatalkan oleh admin';
    }

    const item = await this.pesananModel
      .findOneAndUpdate(
        { _id: id, status_delete: false },
        {
          $set: patch,
          ...(dto.status === 'dibatalkan'
            ? { $unset: { paymentExpiresAt: '' } }
            : {}),
        },
        { new: true },
      )
      .lean<PesananWithId>();
    if (!item) throw new NotFoundException('Pesanan tidak ditemukan');
    if (dto.status === 'dibatalkan') {
      await this.restoreStockIfNeeded(item);
      const refreshed = await this.pesananModel
        .findOne({ _id: id, status_delete: false })
        .lean<PesananWithId>();
      return this.toResponse(refreshed ?? item);
    }
    return this.toResponse(item);
  }

  async cancelExpiredPendingPayments(now = new Date()) {
    const expired = await this.pesananModel
      .find({
        status_delete: false,
        paymentMethod: 'qris',
        status: 'menunggu_pembayaran',
        paymentStatus: 'menunggu_pembayaran',
        paymentExpiresAt: { $lte: now },
      })
      .lean<PesananWithId[]>();

    let cancelled = 0;
    for (const order of expired) {
      const didCancel = await this.cancelOrder(
        order,
        PESANAN_PAYMENT_EXPIRED_REASON,
      );
      if (didCancel) cancelled += 1;
    }
    return cancelled;
  }

  async countMine(userId: string) {
    return this.pesananModel.countDocuments({
      userId: new Types.ObjectId(userId),
      status_delete: false,
    });
  }

  private async nextOrderNo() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = String(now.getFullYear());
    const dateStr = `${yyyy}${mm}${dd}`;
    const counter = await this.counterModel.findOneAndUpdate(
      { key: `pesanan_${dateStr}` },
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    );
    return `ORD-${dateStr}-${String(counter.seq).padStart(4, '0')}`;
  }

  private isExpiredPendingPayment(order: PesananWithId, now = new Date()) {
    return (
      order.paymentMethod === 'qris' &&
      order.status === 'menunggu_pembayaran' &&
      order.paymentStatus === 'menunggu_pembayaran' &&
      Boolean(order.paymentExpiresAt) &&
      new Date(order.paymentExpiresAt as Date).getTime() <= now.getTime()
    );
  }

  private async cancelOrder(order: PesananWithId, reason: string) {
    const updated = await this.pesananModel
      .findOneAndUpdate(
        {
          _id: order._id,
          status_delete: false,
          status: 'menunggu_pembayaran',
          paymentStatus: 'menunggu_pembayaran',
        } as Record<string, unknown>,
        {
          $set: {
            status: 'dibatalkan',
            paymentStatus: 'gagal',
            cancelledAt: new Date(),
            cancellationReason: reason,
          },
          $unset: { paymentExpiresAt: '' },
        },
        { new: true },
      )
      .lean<PesananWithId>();
    if (!updated) return false;

    await this.restoreStockIfNeeded(updated);
    const response = this.toResponse({
      ...updated,
      status: 'dibatalkan',
      paymentStatus: 'gagal',
    });
    await this.notificationsService.create({
      type: 'order_created',
      source: 'system',
      title: 'Pesanan otomatis dibatalkan',
      message: `${response.no_pesanan} dibatalkan karena pembayaran tidak diterima dalam 15 menit.`,
      resource: 'tt_pesanan',
      resourceId: response.id,
      payload: response,
    });
    return true;
  }

  private async restoreStockIfNeeded(order: PesananWithId) {
    if (order.stockRestoredAt) return;
    const locked = await this.pesananModel.findOneAndUpdate(
      {
        _id: order._id,
        status_delete: false,
        stockRestoredAt: { $exists: false },
      } as Record<string, unknown>,
      { $set: { stockRestoredAt: new Date() } },
      { new: true },
    );
    if (!locked) return;

    for (const item of order.items ?? []) {
      const product = await this.productModel.findById(item.productId);
      if (!product) continue;
      const qtyBefore = product.stok;
      const qtyAfter = qtyBefore + item.qty;
      await this.productModel.findByIdAndUpdate(item.productId, {
        $set: { stok: qtyAfter },
        $push: {
          stockHistory: {
            type: 'adjustment',
            qtyBefore,
            qtyAfter,
            delta: item.qty,
            note: `Restore stok pesanan dibatalkan - ${order.no_pesanan}`,
            createdAt: new Date(),
          },
        },
      });
    }
  }

  private getPrimaryAddress(customer: CustomerWithId): PrimaryAddress | null {
    const addresses = Array.isArray(customer.address_book)
      ? customer.address_book
      : [];
    const primary = addresses.find((item) => item.is_primary) ?? addresses[0];
    if (primary?.address) return primary;
    if (customer.alamat) {
      return {
        label: customer.address_label || 'Alamat Utama',
        address: customer.alamat,
        distance_km: customer.address_distance_km,
      };
    }
    return null;
  }

  private toResponse(order: PesananWithId) {
    return {
      id: order.id ?? String(order._id),
      no_pesanan: order.no_pesanan,
      userId: order.userId ? String(order.userId) : '',
      customerId: order.customerId ? String(order.customerId) : '',
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      source: order.source,
      items: order.items ?? [],
      subtotal: order.subtotal,
      discount: order.discount,
      shippingFee: order.shippingFee,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
      paymentProofPath: order.paymentProofPath,
      paymentProofUploadedAt: order.paymentProofUploadedAt,
      paymentExpiresAt: order.paymentExpiresAt,
      cancelledAt: order.cancelledAt,
      cancellationReason: order.cancellationReason,
      stockRestoredAt: order.stockRestoredAt,
      shippingAddress: order.shippingAddress,
      notes: order.notes,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
