import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { Cart, CartDocument, CartItem } from './schemas/cart.schema';

type CartWithId = Cart & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

type ProductWithId = Product & {
  _id?: unknown;
  id?: string;
};

@Injectable()
export class CartsService {
  constructor(
    @InjectModel(Cart.name) private readonly cartModel: Model<CartDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async findMine(userId: string) {
    const cart = await this.getOrCreateCart(userId);
    await this.refreshSnapshots(cart);
    return this.toResponse(cart);
  }

  async addItem(userId: string, dto: AddCartItemDto) {
    const product = await this.findProduct(dto.productId);
    const cart = await this.getOrCreateCart(userId);
    const qtyToAdd = dto.qty ?? 1;
    const existing = cart.items.find((item) => item.productId === dto.productId);

    if (existing) {
      existing.qty = Math.min(product.stok, existing.qty + qtyToAdd);
      Object.assign(existing, this.toCartItem(product, existing.qty));
    } else {
      cart.items.push(this.toCartItem(product, Math.min(product.stok, qtyToAdd)));
    }

    await cart.save();
    return this.toResponse(cart);
  }

  async updateItem(userId: string, productId: string, dto: UpdateCartItemDto) {
    const cart = await this.getOrCreateCart(userId);
    const item = cart.items.find((entry) => entry.productId === productId);
    if (!item) throw new NotFoundException('Produk tidak ada di keranjang');

    const product = await this.findProduct(productId);
    if (dto.qty !== undefined) item.qty = Math.min(product.stok, dto.qty);
    if (dto.selected !== undefined) item.selected = dto.selected;
    Object.assign(item, {
      kode_produk: product.kode_produk,
      nama_produk: product.nama_produk,
      kategori: product.kategori,
      satuan: product.satuan,
      foto_url: product.foto_url || product.foto_produk || '',
      harga_jual: product.harga_jual,
      stok: product.stok,
    });

    await cart.save();
    return this.toResponse(cart);
  }

  async removeItem(userId: string, productId: string) {
    const cart = await this.getOrCreateCart(userId);
    cart.items = cart.items.filter((item) => item.productId !== productId);
    await cart.save();
    return this.toResponse(cart);
  }

  async clear(userId: string) {
    const cart = await this.getOrCreateCart(userId);
    cart.items = [];
    await cart.save();
    return this.toResponse(cart);
  }

  private async getOrCreateCart(userId: string) {
    const cart = await this.cartModel.findOne({ userId });
    if (cart) return cart;
    return this.cartModel.create({ userId, items: [] });
  }

  private async findProduct(productId: string) {
    const product = await this.productModel.findOne({
      _id: productId,
      status_delete: false,
      status: 'active',
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan');
    if (product.stok <= 0) {
      throw new BadRequestException('Stok produk sedang kosong');
    }
    return product;
  }

  private toCartItem(product: ProductWithId, qty: number): CartItem {
    return {
      productId: String(product.id ?? product._id),
      kode_produk: product.kode_produk,
      nama_produk: product.nama_produk,
      kategori: product.kategori,
      satuan: product.satuan,
      foto_url: product.foto_url || product.foto_produk || '',
      harga_jual: product.harga_jual,
      stok: product.stok,
      qty: Math.max(1, Math.min(product.stok, qty)),
      selected: true,
    };
  }

  private async refreshSnapshots(cart: CartDocument) {
    if (cart.items.length === 0) return;
    const productIds = cart.items.map((item) => item.productId);
    const products = await this.productModel
      .find({ _id: { $in: productIds }, status_delete: false })
      .lean<ProductWithId[]>();

    cart.items = cart.items
      .map((item) => {
        const product = products.find(
          (entry) => String(entry._id) === item.productId,
        );
        if (!product) return null;
        return {
          ...item,
          kode_produk: product.kode_produk,
          nama_produk: product.nama_produk,
          kategori: product.kategori,
          satuan: product.satuan,
          foto_url: product.foto_url || product.foto_produk || '',
          harga_jual: product.harga_jual,
          stok: product.stok,
          qty: Math.max(1, Math.min(product.stok, item.qty)),
        };
      })
      .filter(Boolean) as CartItem[];
    await cart.save();
  }

  private toResponse(cart: CartWithId) {
    const items = cart.items.map((item) => this.toItemResponse(item));
    const selectedItems = items.filter((item) => item.selected);
    const subtotal = selectedItems.reduce((sum, item) => sum + item.subtotal, 0);
    return {
      id: cart.id ?? String(cart._id),
      userId: cart.userId,
      items,
      totalItems: items.reduce((sum, item) => sum + item.qty, 0),
      selectedItems: selectedItems.reduce((sum, item) => sum + item.qty, 0),
      subtotal,
      shippingFee: 0,
      total: subtotal,
      updatedAt: cart.updatedAt,
    };
  }

  private toItemResponse(item: CartItem) {
    const qty = Number(item.qty) || 0;
    const hargaJual = Number(item.harga_jual) || 0;

    return {
      productId: item.productId,
      kode_produk: item.kode_produk,
      nama_produk: item.nama_produk,
      kategori: item.kategori,
      satuan: item.satuan,
      foto_url: item.foto_url,
      harga_jual: hargaJual,
      stok: Number(item.stok) || 0,
      qty,
      selected: item.selected !== false,
      subtotal: hargaJual * qty,
    };
  }
}
