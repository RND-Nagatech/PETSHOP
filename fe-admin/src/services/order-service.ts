import { api } from "./api";

export type OrderPaymentMethod = "cash" | "non_cash";
export type OrderStatus = "completed" | "draft" | "cancelled";

export interface OrderItem {
    productId: string;
    kode_produk: string;
    nama_produk: string;
    harga_jual: number;
    qty: number;
    subtotal: number;
}

export interface Order {
    id: string;
    no_transaksi: string;
    customerId?: string;
    customerName: string;
    customerPhone: string;
    isMember: boolean;
    items: OrderItem[];
    subtotal: number;
    discount: number;
    total: number;
    paymentMethod: OrderPaymentMethod;
    cashReceived: number;
    cashChange: number;
    notes: string;
    status: OrderStatus;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateOrderPayload {
    customerId?: string;
    customerName?: string;
    customerPhone?: string;
    isMember?: boolean;
    items: { productId: string; qty: number }[];
    discount?: number;
    paymentMethod: OrderPaymentMethod;
    cashReceived?: number;
    notes?: string;
    status?: "completed" | "draft";
}

export interface CustomerSearchResult {
    id: string;
    kode_customer: string;
    nama_customer: string;
    no_hp: string;
    email: string;
    source: string;
}

export async function getOrders(params?: {
    search?: string;
    status?: string;
    date?: string;
}) {
    const response = await api.get("/orders", { params });
    return response.data.data as Order[];
}

export async function createOrder(payload: CreateOrderPayload) {
    const response = await api.post("/orders", payload);
    return response.data.data as Order;
}

export async function searchCustomers(q: string) {
    const response = await api.get("/customers/search", { params: { q } });
    return response.data.data as CustomerSearchResult[];
}
