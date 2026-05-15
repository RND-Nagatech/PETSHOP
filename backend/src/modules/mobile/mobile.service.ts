import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BannersService } from '../banners/banners.service';
import {
  TtBooking,
  TtBookingDocument,
} from '../bookings/schemas/booking.schema';
import {
  GroomingService,
  GroomingServiceDocument,
  groomingCategories,
} from '../groomings/schemas/grooming-service.schema';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import {
  Product,
  ProductDocument,
  productCategories,
} from '../products/schemas/product.schema';

type ProductLean = Product & { _id?: unknown; id?: string; createdAt?: Date };
type GroomingLean = GroomingService & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
};

interface ProductSalesAgg {
  _id: string;
  sold_qty: number;
}

interface ServiceBookingAgg {
  _id: Types.ObjectId;
  booked_count: number;
}

interface CategoryCountAgg {
  _id: string;
  count: number;
}

@Injectable()
export class MobileService {
  constructor(
    private readonly bannersService: BannersService,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
    @InjectModel(GroomingService.name)
    private readonly groomingModel: Model<GroomingServiceDocument>,
    @InjectModel(TtBooking.name)
    private readonly bookingModel: Model<TtBookingDocument>,
  ) {}

  async getHome() {
    const [banners, recommendedProducts, popularServices] = await Promise.all([
      this.bannersService.findActive(5),
      this.getRecommendedProducts(10),
      this.getPopularServices(10),
    ]);

    return {
      banners,
      categories: this.getMobileCategories(),
      recommendedProducts,
      popularServices,
    };
  }

  async getCategories() {
    const [productCounts, serviceCounts, productSamples, serviceSamples] =
      await Promise.all([
        this.productModel.aggregate<CategoryCountAgg>([
          {
            $match: {
              status: 'active',
              status_delete: { $ne: true },
            },
          },
          { $group: { _id: '$kategori', count: { $sum: 1 } } },
        ]),
        this.groomingModel.aggregate<CategoryCountAgg>([
          { $match: { status: 'active' } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ]),
        this.productModel
          .find({
            status: 'active',
            status_delete: { $ne: true },
          })
          .sort({ createdAt: -1 })
          .lean<ProductLean[]>(),
        this.groomingModel
          .find({ status: 'active' })
          .sort({ sortOrder: 1, createdAt: -1 })
          .lean<GroomingLean[]>(),
      ]);

    const productCountByCategory = new Map(
      productCounts.map((item) => [item._id, item.count]),
    );
    const serviceCountByCategory = new Map(
      serviceCounts.map((item) => [item._id, item.count]),
    );

    return {
      productCategories: productCategories.map((category) => {
        const sample = productSamples.find(
          (product) => product.kategori === category,
        );
        return {
          id: this.slugify(category),
          name: category,
          type: 'product',
          icon: this.productCategoryIcon(category),
          color: this.productCategoryColor(category),
          item_count: productCountByCategory.get(category) ?? 0,
          image_path: sample?.foto_produk || sample?.foto_url || '',
          target_type: 'product_category',
          target_value: category,
        };
      }),
      serviceCategories: groomingCategories.map((category) => {
        const sample = serviceSamples.find(
          (service) => service.category === category,
        );
        return {
          id: category,
          name: this.serviceCategoryName(category),
          type: 'service',
          icon: this.serviceCategoryIcon(category),
          color: this.serviceCategoryColor(category),
          description: this.serviceCategoryDescription(category),
          item_count: serviceCountByCategory.get(category) ?? 0,
          image_path: sample?.foto_layanan || sample?.galleryUrls?.[0] || '',
          target_type: 'service_category',
          target_value: category,
        };
      }),
    };
  }

  private getMobileCategories() {
    return [
      {
        id: 'food',
        name: 'Makanan',
        type: 'product',
        icon: 'bowl',
        color: '#642cff',
        target_type: 'product_category',
        target_value: 'Makanan',
      },
      {
        id: 'grooming',
        name: 'Grooming',
        type: 'service',
        icon: 'scissors',
        color: '#ef3f98',
        target_type: 'service_category',
        target_value: 'grooming',
      },
      {
        id: 'accessories',
        name: 'Aksesoris',
        type: 'product',
        icon: 'collar',
        color: '#f08a00',
        target_type: 'product_category',
        target_value: 'Aksesoris',
      },
      {
        id: 'supplement',
        name: 'Obat & Suplemen',
        type: 'product',
        icon: 'medicine',
        color: '#18a957',
        target_type: 'product_category',
        target_value: 'Vitamin & Obat',
      },
    ];
  }

  private async getRecommendedProducts(limit: number) {
    const sales = await this.orderModel.aggregate<ProductSalesAgg>([
      { $match: { status: 'completed' } },
      { $unwind: '$items' },
      { $group: { _id: '$items.productId', sold_qty: { $sum: '$items.qty' } } },
      { $sort: { sold_qty: -1 } },
      { $limit: limit },
    ]);

    const productIds = sales
      .map((item) => item._id)
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));

    const products = productIds.length
      ? await this.productModel
          .find({
            _id: { $in: productIds },
            status: 'active',
            status_delete: false,
          })
          .lean<ProductLean[]>()
      : [];

    const productsById = new Map(products.map((p) => [String(p._id), p]));
    const ranked = sales
      .map((item) => {
        const product = productsById.get(item._id);
        return product ? this.toMobileProduct(product, item.sold_qty) : null;
      })
      .filter((item): item is ReturnType<typeof this.toMobileProduct> =>
        Boolean(item),
      );

    if (ranked.length) return ranked;

    const fallback = await this.productModel
      .find({ status: 'active', status_delete: false, stok: { $gt: 0 } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<ProductLean[]>();
    return fallback.map((product) => this.toMobileProduct(product, 0));
  }

  private async getPopularServices(limit: number) {
    const serviceHits = await this.bookingModel.aggregate<ServiceBookingAgg>([
      { $match: { 'serviceSnapshot.serviceId': { $exists: true, $ne: null } } },
      {
        $group: {
          _id: '$serviceSnapshot.serviceId',
          booked_count: { $sum: 1 },
        },
      },
      { $sort: { booked_count: -1 } },
      { $limit: limit },
    ]);

    const serviceIds = serviceHits.map((item) => item._id);
    const services = serviceIds.length
      ? await this.groomingModel
          .find({ _id: { $in: serviceIds }, status: 'active' })
          .lean<GroomingLean[]>()
      : [];
    const servicesById = new Map(services.map((s) => [String(s._id), s]));
    const ranked = serviceHits
      .map((item) => {
        const service = servicesById.get(String(item._id));
        return service
          ? this.toMobileService(service, item.booked_count)
          : null;
      })
      .filter((item): item is ReturnType<typeof this.toMobileService> =>
        Boolean(item),
      );

    if (ranked.length) return ranked;

    const fallback = await this.groomingModel
      .find({ status: 'active' })
      .sort({ sortOrder: 1, createdAt: -1 })
      .limit(limit)
      .lean<GroomingLean[]>();
    return fallback.map((service) => this.toMobileService(service, 0));
  }

  private toMobileProduct(product: ProductLean, soldQty: number) {
    return {
      id: product.id ?? String(product._id),
      kode_produk: product.kode_produk,
      nama_produk: product.nama_produk,
      kategori: product.kategori,
      harga_jual: product.harga_jual,
      stok: product.stok,
      image_path: product.foto_produk || product.foto_url || '',
      sold_qty: soldQty,
    };
  }

  private toMobileService(service: GroomingLean, bookedCount: number) {
    const prices = service.prices ?? [];
    const startingPrice = prices.length
      ? Math.min(...prices.map((price) => price.price))
      : 0;
    return {
      id: service.id ?? String(service._id),
      nama_layanan: service.name,
      kategori: service.category,
      petType: service.petType,
      harga_mulai: startingPrice,
      durasi_menit: service.durationMinutes,
      image_path: service.foto_layanan || service.galleryUrls?.[0] || '',
      booked_count: bookedCount,
    };
  }

  private slugify(value: string) {
    return value
      .toLowerCase()
      .replace(/&/g, 'dan')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private productCategoryIcon(category: string) {
    const icons: Record<string, string> = {
      Makanan: 'bowl',
      'Pasir & Kandang': 'litter',
      Perawatan: 'spray',
      Aksesoris: 'collar',
      'Vitamin & Obat': 'medicine',
      Lainnya: 'box',
    };
    return icons[category] ?? 'box';
  }

  private productCategoryColor(category: string) {
    const colors: Record<string, string> = {
      Makanan: '#642cff',
      'Pasir & Kandang': '#7b61ff',
      Perawatan: '#ef3f98',
      Aksesoris: '#f08a00',
      'Vitamin & Obat': '#18a957',
      Lainnya: '#3b82f6',
    };
    return colors[category] ?? '#642cff';
  }

  private serviceCategoryName(category: string) {
    const names: Record<string, string> = {
      grooming: 'Grooming',
      treatment: 'Treatment',
      addon: 'Add On',
      package: 'Paket Grooming',
    };
    return names[category] ?? category;
  }

  private serviceCategoryIcon(category: string) {
    const icons: Record<string, string> = {
      grooming: 'scissors',
      treatment: 'stethoscope',
      addon: 'sparkles',
      package: 'home',
    };
    return icons[category] ?? 'scissors';
  }

  private serviceCategoryColor(category: string) {
    const colors: Record<string, string> = {
      grooming: '#642cff',
      treatment: '#2d8cff',
      addon: '#ef3f98',
      package: '#f08a00',
    };
    return colors[category] ?? '#642cff';
  }

  private serviceCategoryDescription(category: string) {
    const descriptions: Record<string, string> = {
      grooming: 'Mandi, cukur, nail cut, dll',
      treatment: 'Perawatan kesehatan ringan',
      addon: 'Tambahan layanan grooming',
      package: 'Bundling layanan hemat',
    };
    return descriptions[category] ?? 'Layanan PawCare';
  }
}
