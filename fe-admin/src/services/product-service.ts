import { api } from "./api";

export type ProductCategory =
  | "Makanan"
  | "Pasir & Kandang"
  | "Perawatan"
  | "Aksesoris"
  | "Vitamin & Obat"
  | "Lainnya";
export type ProductUnit = "pcs" | "kg" | "pack";
export type ProductStatus = "active" | "inactive";
export type ProductStockStatus = "Tersedia" | "Stok Rendah" | "Habis";

export interface ProductStockHistory {
  type: "initial" | "adjustment" | "sale" | "restock";
  qtyBefore: number;
  qtyAfter: number;
  delta: number;
  note: string;
  createdAt: string;
}

export interface ProductItem {
  id: string;
  kode_produk: string;
  nama_produk: string;
  barcode: string;
  kategori: ProductCategory;
  harga_jual: number;
  harga_beli: number;
  stok: number;
  stok_minimum: number;
  satuan: ProductUnit;
  deskripsi: string;
  foto_url: string;
  foto_produk?: string;
  status: ProductStatus;
  status_delete: boolean;
  stockHistory: ProductStockHistory[];
  stockStatus: ProductStockStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductSummary {
  total: number;
  active: number;
  lowStock: number;
  outOfStock: number;
  categories: number;
}

export interface ProductPayload {
  nama_produk: string;
  barcode?: string;
  kategori: ProductCategory;
  harga_jual: number;
  harga_beli: number;
  stok: number;
  stok_minimum?: number;
  satuan: ProductUnit;
  deskripsi?: string;
  foto_url?: string;
  foto_produk?: string;
  status?: ProductStatus;
}

export async function getProducts(params?: {
  search?: string;
  kategori?: ProductCategory;
  status?: ProductStatus;
}) {
  const response = await api.get("/products", { params });
  return response.data.data as ProductItem[];
}

export async function getProductSummary() {
  const response = await api.get("/products/summary");
  return response.data.data as ProductSummary;
}

export async function createProduct(payload: ProductPayload) {
  const response = await api.post("/products", payload);
  return response.data.data as ProductItem;
}

export async function updateProduct(
  id: string,
  payload: Partial<ProductPayload>,
) {
  const response = await api.patch(`/products/${id}`, payload);
  return response.data.data as ProductItem;
}

export async function deleteProduct(id: string) {
  const response = await api.delete(`/products/${id}`);
  return response.data.data as ProductItem;
}

export interface AdjustStockPayload {
  type: "add" | "subtract";
  qty: number;
  note?: string;
}

export async function adjustProductStock(
  id: string,
  payload: AdjustStockPayload,
) {
  const response = await api.patch(`/products/${id}/stock`, payload);
  return response.data.data as ProductItem;
}
