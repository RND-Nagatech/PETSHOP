import { api } from "./api";

export type PesananStatus =
  | "menunggu_pembayaran"
  | "menunggu"
  | "diproses"
  | "dikirim"
  | "selesai"
  | "dibatalkan";
export type PesananPaymentMethod = "qris" | "cod";
export type PesananPaymentStatus =
  | "menunggu_pembayaran"
  | "menunggu_verifikasi"
  | "lunas"
  | "gagal";

export interface PesananItem {
  productId: string;
  kode_produk: string;
  nama_produk: string;
  kategori: string;
  satuan: string;
  foto_url: string;
  harga_jual: number;
  qty: number;
  subtotal: number;
}

export interface PesananData {
  id: string;
  no_pesanan: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  source: string;
  items: PesananItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  paymentMethod: PesananPaymentMethod;
  paymentStatus: PesananPaymentStatus;
  status: PesananStatus;
  paymentProofPath: string;
  paymentExpiresAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  stockRestoredAt?: string;
  shippingAddress?: {
    label?: string;
    receiverName?: string;
    receiverPhone?: string;
    address?: string;
    distanceKm?: number;
  };
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function getPesanan(params?: {
  search?: string;
  status?: PesananStatus | "all";
  date?: string;
}) {
  const response = await api.get("/pesanan", {
    params: {
      ...params,
      status: params?.status === "all" ? undefined : params?.status,
    },
  });
  return response.data.data as PesananData[];
}

export async function updatePesananStatus(id: string, status: PesananStatus) {
  const response = await api.patch(`/pesanan/${id}/status`, { status });
  return response.data.data as PesananData;
}
