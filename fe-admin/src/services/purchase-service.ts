import { api } from "./api";
import type { ProductUnit } from "./product-service";

export type PurchaseStatus = "draft" | "completed" | "cancelled";
export type PurchasePaymentMethod =
  | "cash"
  | "bank_transfer"
  | "non_cash"
  | "credit";

export interface PurchaseItem {
  productId: string;
  kode_produk: string;
  nama_produk: string;
  barcode: string;
  satuan: ProductUnit | string;
  stockBefore: number;
  stockAfter: number;
  harga_beli: number;
  qty: number;
  subtotal: number;
}

export interface PurchaseRecord {
  id: string;
  no_pembelian: string;
  supplierId: string;
  supplierCode: string;
  supplierName: string;
  supplierPhone: string;
  supplierAddress: string;
  purchaseDate: string;
  notes: string;
  items: PurchaseItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PurchasePaymentMethod;
  dueDate?: string;
  status: PurchaseStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface PurchasePayload {
  supplierId: string;
  purchaseDate: string;
  notes?: string;
  items: Array<{
    productId: string;
    satuan?: string;
    harga_beli: number;
    qty: number;
  }>;
  discount?: number;
  paymentMethod: PurchasePaymentMethod;
  dueDate?: string;
  status?: PurchaseStatus;
}

export async function getPurchases(params?: {
  search?: string;
  status?: PurchaseStatus;
  startDate?: string;
  endDate?: string;
}) {
  const response = await api.get("/purchases", { params });
  return response.data.data as PurchaseRecord[];
}

export async function getNextPurchaseNumber(date?: string) {
  const response = await api.get("/purchases/next-number", {
    params: { date },
  });
  return response.data.data as { no_pembelian: string };
}

export async function createPurchase(payload: PurchasePayload) {
  const response = await api.post("/purchases", payload);
  return response.data.data as PurchaseRecord;
}
