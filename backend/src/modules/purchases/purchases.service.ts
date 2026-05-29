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
import {
  Supplier,
  SupplierDocument,
} from '../suppliers/schemas/supplier.schema';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { ListPurchasesDto } from './dto/list-purchases.dto';
import {
  Purchase,
  PurchaseDocument,
  PurchaseItem,
} from './schemas/purchase.schema';

type PurchaseWithId = Purchase & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

type ProductWithObjectId = ProductDocument & { _id: Types.ObjectId };

@Injectable()
export class PurchasesService {
  constructor(
    @InjectModel(Purchase.name)
    private readonly purchaseModel: Model<PurchaseDocument>,
    @InjectModel(Supplier.name)
    private readonly supplierModel: Model<SupplierDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<CounterDocument>,
    private readonly auditService: AuditService,
  ) {}

  async getNextNumber(date = new Date()) {
    return this.buildPurchaseNumber(date, true);
  }

  async create(dto: CreatePurchaseDto, actorId?: string) {
    const supplier = await this.supplierModel.findOne({
      _id: dto.supplierId,
      status_delete: false,
    });
    if (!supplier) throw new NotFoundException('Supplier tidak ditemukan');

    const productIds = dto.items.map((item) => item.productId);
    const products = await this.productModel.find({
      _id: { $in: productIds },
      status_delete: false,
    });
    if (products.length !== productIds.length)
      throw new BadRequestException('Beberapa produk tidak ditemukan');

    const normalizedItems = dto.items.map((item) => {
      const product = products.find((p) => String(p._id) === item.productId) as
        | ProductWithObjectId
        | undefined;
      if (!product) throw new BadRequestException('Produk tidak ditemukan');
      const qty = Number(item.qty);
      const hargaBeli = Number(item.harga_beli);
      const stockBefore = Number(product.stok) || 0;
      const stockAfter =
        dto.status === 'draft' ? stockBefore : stockBefore + qty;
      return {
        productId: String(product._id),
        kode_produk: product.kode_produk,
        nama_produk: product.nama_produk,
        barcode: product.barcode,
        satuan: item.satuan ?? product.satuan,
        stockBefore,
        stockAfter,
        harga_beli: hargaBeli,
        qty,
        subtotal: hargaBeli * qty,
      } satisfies PurchaseItem;
    });

    const purchaseDate = new Date(dto.purchaseDate);
    const subtotal = normalizedItems.reduce(
      (sum, item) => sum + item.subtotal,
      0,
    );
    const discount = Number(dto.discount ?? 0);
    const total = Math.max(0, subtotal - discount);
    const status = dto.status ?? 'completed';
    const noPembelian = await this.buildPurchaseNumber(purchaseDate, false);

    const purchase = await this.purchaseModel.create({
      no_pembelian: noPembelian,
      supplierId: supplier._id,
      supplierCode: supplier.kode_supplier,
      supplierName: supplier.nama_supplier,
      supplierPhone: supplier.no_hp,
      supplierAddress: supplier.alamat,
      purchaseDate,
      notes: dto.notes ?? '',
      items: normalizedItems,
      subtotal,
      discount,
      total,
      paymentMethod: dto.paymentMethod,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      status,
    });

    if (status === 'completed') {
      for (const item of normalizedItems) {
        await this.productModel.findByIdAndUpdate(item.productId, {
          $set: {
            stok: item.stockAfter,
            harga_beli: item.harga_beli,
          },
          $push: {
            stockHistory: {
              type: 'purchase',
              qtyBefore: item.stockBefore,
              qtyAfter: item.stockAfter,
              delta: item.qty,
              note: `Pembelian ${noPembelian} dari ${supplier.nama_supplier}`,
              createdAt: new Date(),
            },
          },
        });
      }
    }

    await this.auditService.log({
      actorId,
      action: status === 'draft' ? 'purchase.drafted' : 'purchase.completed',
      resource: 'tt_purchases',
      resourceId: purchase.id,
      meta: { noPembelian, total, supplier: supplier.kode_supplier },
    });

    return this.toResponse(purchase);
  }

  async findAll(query: ListPurchasesDto) {
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    if (query.search) {
      const pattern = new RegExp(query.search, 'i');
      filter.$or = [
        { no_pembelian: pattern },
        { supplierCode: pattern },
        { supplierName: pattern },
        { 'items.nama_produk': pattern },
      ];
    }
    if (query.startDate || query.endDate) {
      const start = query.startDate
        ? new Date(query.startDate)
        : new Date('1970-01-01');
      const end = query.endDate ? new Date(query.endDate) : new Date();
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      filter.purchaseDate = { $gte: start, $lte: end };
    }

    const purchases = await this.purchaseModel
      .find(filter)
      .sort({ purchaseDate: -1, createdAt: -1 })
      .lean<PurchaseWithId[]>();
    return purchases.map((purchase) => this.toResponse(purchase));
  }

  async findById(id: string) {
    const purchase = await this.purchaseModel
      .findById(id)
      .lean<PurchaseWithId>();
    if (!purchase) throw new NotFoundException('Pembelian tidak ditemukan');
    return this.toResponse(purchase);
  }

  private async buildPurchaseNumber(date: Date, preview: boolean) {
    const yyyy = String(date.getFullYear());
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const key = `purchase_${yyyy}_${mm}`;
    const counter = preview
      ? await this.counterModel.findOne({ key })
      : await this.counterModel.findOneAndUpdate(
          { key },
          { $inc: { seq: 1 } },
          { new: true, upsert: true },
        );
    const nextSeq = preview ? (counter?.seq ?? 0) + 1 : (counter?.seq ?? 1);
    return `PO/${yyyy}/${mm}/${String(nextSeq).padStart(4, '0')}`;
  }

  private toResponse(purchase: PurchaseWithId) {
    return {
      id: purchase.id ?? String(purchase._id),
      no_pembelian: purchase.no_pembelian,
      supplierId: purchase.supplierId ? String(purchase.supplierId) : undefined,
      supplierCode: purchase.supplierCode,
      supplierName: purchase.supplierName,
      supplierPhone: purchase.supplierPhone,
      supplierAddress: purchase.supplierAddress,
      purchaseDate: purchase.purchaseDate,
      notes: purchase.notes,
      items: purchase.items,
      subtotal: purchase.subtotal,
      discount: purchase.discount,
      total: purchase.total,
      paymentMethod: purchase.paymentMethod,
      dueDate: purchase.dueDate,
      status: purchase.status,
      createdAt: purchase.createdAt,
      updatedAt: purchase.updatedAt,
    };
  }
}
