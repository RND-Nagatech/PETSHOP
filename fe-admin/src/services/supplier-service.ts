import { api } from "./api";

export type SupplierStatus = "active" | "inactive";

export interface SupplierItem {
  id: string;
  kode_supplier: string;
  nama_supplier: string;
  no_hp: string;
  email: string;
  alamat: string;
  catatan: string;
  status: SupplierStatus;
  status_delete: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SupplierSummary {
  total: number;
  active: number;
  inactive: number;
}

export interface SupplierPayload {
  nama_supplier: string;
  no_hp?: string;
  email?: string;
  alamat?: string;
  catatan?: string;
  status?: SupplierStatus;
}

export async function getSuppliers(params?: {
  search?: string;
  status?: SupplierStatus;
}) {
  const response = await api.get("/suppliers", { params });
  return response.data.data as SupplierItem[];
}

export async function getSupplierSummary() {
  const response = await api.get("/suppliers/summary");
  return response.data.data as SupplierSummary;
}

export async function createSupplier(payload: SupplierPayload) {
  const response = await api.post("/suppliers", payload);
  return response.data.data as SupplierItem;
}

export async function updateSupplier(
  id: string,
  payload: Partial<SupplierPayload>,
) {
  const response = await api.patch(`/suppliers/${id}`, payload);
  return response.data.data as SupplierItem;
}

export async function deleteSupplier(id: string) {
  const response = await api.delete(`/suppliers/${id}`);
  return response.data.data as SupplierItem;
}
