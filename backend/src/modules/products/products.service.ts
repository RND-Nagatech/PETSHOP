import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { Counter, CounterDocument } from '../customers/schemas/counter.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product, ProductDocument } from './schemas/product.schema';

type ProductWithId = Product & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<CounterDocument>,
    private readonly auditService: AuditService,
  ) {}

  async findAll(query: ListProductsDto) {
    const filter: Record<string, unknown> = { status_delete: false };
    if (query.kategori) filter.kategori = query.kategori;
    if (query.status) filter.status = query.status;
    if (query.search) {
      const pattern = new RegExp(query.search, 'i');
      filter.$or = [
        { kode_produk: pattern },
        { nama_produk: pattern },
        { barcode: pattern },
        { kategori: pattern },
      ];
    }

    const products = await this.productModel
      .find(filter)
      .sort({ updatedAt: -1 })
      .lean<ProductWithId[]>();
    return products.map((product) => this.toResponse(product));
  }

  async getSummary() {
    const base = { status_delete: false };
    const [total, active, lowStock, outOfStock, categories] = await Promise.all(
      [
        this.productModel.countDocuments(base),
        this.productModel.countDocuments({ ...base, status: 'active' }),
        this.productModel.countDocuments({
          ...base,
          stok: { $gt: 0 },
          $expr: { $lte: ['$stok', '$stok_minimum'] },
        }),
        this.productModel.countDocuments({ ...base, stok: 0 }),
        this.productModel.distinct('kategori', base),
      ],
    );
    return {
      total,
      active,
      lowStock,
      outOfStock,
      categories: categories.length,
    };
  }

  async create(dto: CreateProductDto, actorId?: string) {
    const kodeProduk = await this.nextCode('product', 'PRD');
    const barcode = dto.barcode?.trim() || this.generateBarcode(kodeProduk);
    const fotoProduk = dto.foto_produk ?? dto.foto_url ?? '';
    await this.ensureBarcodeAvailable(barcode);

    const product = await this.productModel.create({
      kode_produk: kodeProduk,
      nama_produk: dto.nama_produk,
      barcode,
      kategori: dto.kategori,
      harga_jual: dto.harga_jual,
      harga_beli: dto.harga_beli,
      stok: dto.stok,
      stok_minimum: dto.stok_minimum ?? 0,
      satuan: dto.satuan,
      deskripsi: dto.deskripsi ?? '',
      foto_url: fotoProduk,
      foto_produk: fotoProduk,
      status: 'active',
      status_delete: false,
      stockHistory: [
        {
          type: 'initial',
          qtyBefore: 0,
          qtyAfter: dto.stok,
          delta: dto.stok,
          note: 'Stok awal produk',
          createdAt: new Date(),
        },
      ],
    });

    await this.auditService.log({
      actorId,
      action: 'product.created',
      resource: 'mst_products',
      resourceId: product.id,
      meta: { kodeProduk, barcode },
    });
    return this.toResponse(product);
  }

  async update(id: string, dto: UpdateProductDto, actorId?: string) {
    const product = await this.productModel.findOne({
      _id: id,
      status_delete: false,
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan');

    if (dto.barcode && dto.barcode !== product.barcode)
      await this.ensureBarcodeAvailable(dto.barcode, id);

    const patch = { ...dto } as Partial<UpdateProductDto> & { stok?: number };
    delete patch.stok;
    if (dto.foto_produk !== undefined && dto.foto_url === undefined) {
      patch.foto_url = dto.foto_produk;
    }
    if (dto.foto_url !== undefined && dto.foto_produk === undefined) {
      patch.foto_produk = dto.foto_url;
    }
    Object.assign(product, patch);
    await product.save();

    await this.auditService.log({
      actorId,
      action: 'product.updated',
      resource: 'mst_products',
      resourceId: product.id,
      meta: { kodeProduk: product.kode_produk },
    });
    return this.toResponse(product);
  }

  async softDelete(id: string, actorId?: string) {
    const product = await this.productModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      {
        $set: {
          status_delete: true,
          status: 'inactive',
          deletedAt: new Date(),
        },
      },
      { new: true },
    );
    if (!product) throw new NotFoundException('Produk tidak ditemukan');
    await this.auditService.log({
      actorId,
      action: 'product.deleted',
      resource: 'mst_products',
      resourceId: product.id,
      meta: { kodeProduk: product.kode_produk },
    });
    return this.toResponse(product);
  }

  private async ensureBarcodeAvailable(barcode: string, ignoreId?: string) {
    const conflict = await this.productModel.findOne({
      barcode,
      status_delete: false,
      ...(ignoreId ? { _id: { $ne: ignoreId } } : {}),
    });
    if (conflict)
      throw new BadRequestException('Barcode sudah digunakan produk lain');
  }

  private generateBarcode(kodeProduk: string) {
    const digits = kodeProduk.replace(/\D/g, '').padStart(8, '0');
    return `899${digits}${Math.floor(10 + Math.random() * 90)}`;
  }

  private async nextCode(key: string, prefix: string) {
    const counter = await this.counterModel.findOneAndUpdate(
      { key },
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    );
    return `${prefix}-${String(counter.seq).padStart(6, '0')}`;
  }

  private toResponse(product: ProductWithId) {
    const stockStatus =
      product.stok <= 0
        ? 'Habis'
        : product.stok <= product.stok_minimum
          ? 'Stok Rendah'
          : 'Tersedia';
    return { id: product.id ?? String(product._id), ...product, stockStatus };
  }

  async getLowStock(limit = 5) {
    const products = await this.productModel
      .find({
        status_delete: false,
        status: 'active',
        $expr: { $lte: ['$stok', '$stok_minimum'] },
      })
      .sort({ stok: 1 })
      .limit(limit)
      .lean();

    return products.map((p) => ({
      item: p.nama_produk,
      stock: p.stok,
      level: p.stok <= 0 ? 'Habis' : 'Rendah',
    }));
  }
}
