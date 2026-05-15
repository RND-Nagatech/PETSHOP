import { api } from "./api";

export type CustomerSource = "admin" | "mobile_app" | "import";
export type CustomerStatus = "active" | "inactive";
export type PetSpecies = "dog" | "cat" | "other";
export type PetGender = "male" | "female";
export type PetStatus = "active" | "inactive";

export interface CustomerSummary {
  id: string;
  kode_customer: string;
  nama_customer: string;
  no_hp: string;
  email: string;
  alamat: string;
  source: CustomerSource;
  status: CustomerStatus;
  status_delete: boolean;
}

export interface CustomerPet {
  id: string;
  kode_hewan: string;
  nama_hewan: string;
  jenis: PetSpecies;
  ras: string;
  gender?: PetGender;
  tanggal_lahir?: string;
  berat?: number;
  warna: string;
  foto_url: string;
  catatan_khusus: string;
  status: PetStatus;
  status_delete: boolean;
  last_grooming_at?: string;
  last_grooming_service: string;
  createdAt?: string;
  updatedAt?: string;
  customer: CustomerSummary;
}

export interface CustomerPetSummary {
  total: number;
  dogs: number;
  cats: number;
  active: number;
  inactive: number;
}

export interface CreateCustomerPetPayload {
  nama_customer: string;
  no_hp: string;
  email?: string;
  alamat?: string;
  source?: CustomerSource;
  nama_hewan: string;
  jenis: PetSpecies;
  ras?: string;
  gender?: PetGender;
  tanggal_lahir?: string;
  berat?: number;
  warna?: string;
  foto_url?: string;
  catatan_khusus?: string;
}

export type UpdateCustomerPayload = Partial<
  Pick<
    CustomerSummary,
    "nama_customer" | "no_hp" | "email" | "alamat" | "status"
  >
>;
export type CreatePetPayload = Pick<
  CreateCustomerPetPayload,
  | "nama_hewan"
  | "jenis"
  | "ras"
  | "gender"
  | "tanggal_lahir"
  | "berat"
  | "warna"
  | "foto_url"
  | "catatan_khusus"
>;
export type UpdatePetPayload = Partial<
  CreatePetPayload & { status: PetStatus }
>;

export async function getCustomerPets(params?: {
  search?: string;
  jenis?: PetSpecies;
  status?: PetStatus;
  source?: CustomerSource;
  limit?: number;
}) {
  const response = await api.get("/customers/pets", { params });
  return response.data.data as CustomerPet[];
}

export async function getCustomerPetSummary() {
  const response = await api.get("/customers/summary");
  return response.data.data as CustomerPetSummary;
}

export async function createCustomerPet(payload: CreateCustomerPetPayload) {
  const response = await api.post("/customers", payload);
  return response.data.data as CustomerPet;
}

export async function updateCustomer(
  id: string,
  payload: UpdateCustomerPayload,
) {
  const response = await api.patch(`/customers/${id}`, payload);
  return response.data.data as CustomerSummary;
}

export async function addCustomerPet(
  customerId: string,
  payload: CreatePetPayload,
) {
  const response = await api.post(`/customers/${customerId}/pets`, payload);
  return response.data.data as CustomerPet;
}

export async function updatePet(id: string, payload: UpdatePetPayload) {
  const response = await api.patch(`/pets/${id}`, payload);
  return response.data.data as CustomerPet;
}

export async function deletePet(id: string) {
  const response = await api.delete(`/pets/${id}`);
  return response.data.data as CustomerPet;
}

export interface GroomingReminderResponse {
  phone: string;
  message: string;
  pet: CustomerPet;
}

export async function sendPetGroomingReminder(id: string) {
  const response = await api.post(`/customers/pets/${id}/grooming-reminder`);
  return response.data.data as GroomingReminderResponse;
}
