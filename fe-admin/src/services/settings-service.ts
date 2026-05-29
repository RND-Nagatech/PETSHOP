import { api } from "./api";

export interface GeneralSettings {
  storeName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  latitude: number | null;
  longitude: number | null;
  openingHours: string;
  logoUrl: string;
}

export type DeliveryCalculationMode = "flat_over_radius" | "per_km_over_radius";

export interface BusinessSettings {
  enablePickupDelivery: boolean;
  freeDeliveryRadiusKm: number;
  deliveryCalculationMode: DeliveryCalculationMode;
  flatDeliveryFee: number;
  deliveryFeePerKm: number;
  minimumDeliveryFee: number;
}

export interface DeliveryQuote {
  enabled: boolean;
  distanceKm: number;
  freeDeliveryRadiusKm: number;
  chargeableDistanceKm: number;
  isFree: boolean;
  fee: number;
  currency: "IDR";
  calculationMode: DeliveryCalculationMode;
}

export async function getGeneralSettings() {
  const response = await api.get("/settings/general");
  return response.data.data as GeneralSettings;
}

export async function updateGeneralSettings(payload: Partial<GeneralSettings>) {
  const response = await api.patch("/settings/general", payload);
  return response.data.data as GeneralSettings;
}

export async function getBusinessSettings() {
  const response = await api.get("/settings/business");
  return response.data.data as BusinessSettings;
}

export async function updateBusinessSettings(
  payload: Partial<BusinessSettings>,
) {
  const response = await api.patch("/settings/business", payload);
  return response.data.data as BusinessSettings;
}

export async function getDeliveryQuote(distanceKm: number) {
  const response = await api.post("/settings/delivery-quote", { distanceKm });
  return response.data.data as DeliveryQuote;
}
