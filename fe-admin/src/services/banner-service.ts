import { api } from './api';

export type BannerCtaType = 'product' | 'service' | 'category' | 'url' | 'none';
export type BannerStatus = 'active' | 'inactive';

export interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  image_path: string;
  cta_text: string;
  cta_type: BannerCtaType;
  cta_target: string;
  sort_order: number;
  starts_at?: string;
  ends_at?: string;
  status: BannerStatus;
  status_delete: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerPayload {
  title: string;
  subtitle?: string;
  image_path: string;
  cta_text?: string;
  cta_type?: BannerCtaType;
  cta_target?: string;
  sort_order?: number;
  starts_at?: string;
  ends_at?: string;
  status?: BannerStatus;
}

export async function getBanners() {
  const response = await api.get('/banners');
  return response.data.data as BannerItem[];
}

export async function createBanner(payload: BannerPayload) {
  const response = await api.post('/banners', payload);
  return response.data.data as BannerItem;
}

export async function updateBanner(id: string, payload: Partial<BannerPayload>) {
  const response = await api.patch(`/banners/${id}`, payload);
  return response.data.data as BannerItem;
}

export async function deleteBanner(id: string) {
  const response = await api.delete(`/banners/${id}`);
  return response.data.data as BannerItem;
}
