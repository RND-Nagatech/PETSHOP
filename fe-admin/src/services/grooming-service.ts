import { api } from './api';

export type GroomingCategory = 'grooming' | 'treatment' | 'addon' | 'package';
export type GroomingPetType = 'dog' | 'cat' | 'both';
export type GroomingPricingType = 'fixed' | 'by_size' | 'by_coat';
export type GroomingStatus = 'active' | 'inactive';

export interface GroomingPriceRule {
  label: string;
  condition?: string;
  price: number;
  durationMinutes?: number;
}

export interface GroomingServiceItem {
  id: string;
  name: string;
  category: GroomingCategory;
  petType: GroomingPetType;
  shortDescription: string;
  description: string;
  durationMinutes: number;
  pricingType: GroomingPricingType;
  prices: GroomingPriceRule[];
  startingPrice: number;
  status: GroomingStatus;
  isPackageEligible: boolean;
  isPromoEligible: boolean;
  galleryUrls: string[];
  foto_layanan?: string;
  internalNote: string;
  sortOrder: number;
}

export interface GroomingSummary {
  total: number;
  active: number;
  packages: number;
  inactive: number;
}

export type GroomingPayload = Omit<GroomingServiceItem, 'id' | 'startingPrice'>;

export async function getGroomingServices(params?: { category?: GroomingCategory; petType?: GroomingPetType; status?: GroomingStatus; search?: string }) {
  const response = await api.get('/groomings', { params });
  return response.data.data as GroomingServiceItem[];
}

export async function getGroomingSummary() {
  const response = await api.get('/groomings/summary');
  return response.data.data as GroomingSummary;
}

export async function createGroomingService(payload: GroomingPayload) {
  const response = await api.post('/groomings', payload);
  return response.data.data as GroomingServiceItem;
}

export async function updateGroomingService(id: string, payload: Partial<GroomingPayload>) {
  const response = await api.patch(`/groomings/${id}`, payload);
  return response.data.data as GroomingServiceItem;
}

export async function deactivateGroomingService(id: string) {
  const response = await api.delete(`/groomings/${id}`);
  return response.data.data as GroomingServiceItem;
}
