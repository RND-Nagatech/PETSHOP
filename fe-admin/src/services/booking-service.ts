import { api } from "./api";
import type { GroomingPricingType } from "./grooming-service";

export type BookingStatus =
  | "Menunggu"
  | "Sedang Mandi"
  | "Sedang Grooming"
  | "Pengeringan"
  | "Selesai"
  | "Dibatalkan";

type ApiBookingStatus = BookingStatus | "Sedang Berlangsung";

export type PaymentMethod = "cash" | "non_cash";
export type PaymentStatus = "Belum Lunas" | "Lunas";

export interface BookingPayment {
  method: PaymentMethod;
  amount: number;
  paidAt: string;
}

export interface BookingServiceSnapshot {
  serviceId?: string;
  name: string;
  pricingType: GroomingPricingType;
  selectedRuleIndex?: number;
  selectedRuleLabel?: string;
  selectedRuleCondition?: string;
  petWeightKg?: number;
  coatType?: string;
  basePrice: number;
  finalPrice: number;
  durationMinutes: number;
}

interface ApiBooking extends Omit<
  Booking,
  "status" | "paymentStatus" | "payments"
> {
  status: ApiBookingStatus;
  paymentStatus?: PaymentStatus;
  payments?: BookingPayment[];
}

export interface Booking {
  id: string;
  customerId?: string;
  petId?: string;
  petName: string;
  petType: string;
  ownerName: string;
  ownerPhone: string;
  service: string;
  groomer: string;
  bookingAt: string;
  estimatedEndAt: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  payments: BookingPayment[];
  notes: string;
  price: number;
  serviceSnapshot?: BookingServiceSnapshot;
}

export interface CreateBookingPayload {
  customerId?: string;
  petId?: string;
  petName: string;
  petType: string;
  ownerName: string;
  ownerPhone: string;
  serviceId?: string;
  service: string;
  petWeightKg?: number;
  selectedPriceRuleLabel?: string;
  selectedPriceRuleIndex?: number;
  groomer: string;
  bookingAt: string;
  status?: BookingStatus;
  notes?: string;
}

export interface UpdateBookingPayload {
  customerId?: string;
  petId?: string;
  petName?: string;
  petType?: string;
  ownerName?: string;
  ownerPhone?: string;
  serviceId?: string;
  service?: string;
  petWeightKg?: number;
  selectedPriceRuleLabel?: string;
  selectedPriceRuleIndex?: number;
  groomer?: string;
  bookingAt?: string;
  notes?: string;
}

export interface BookingSummary {
  total: number;
  ongoing: number;
  completed: number;
  cancelled: number;
}

export interface AddBookingPaymentPayload {
  method: PaymentMethod;
  amount: number;
}

export function normalizeBookingStatus(
  status: ApiBookingStatus,
): BookingStatus {
  return status === "Sedang Berlangsung" ? "Sedang Mandi" : status;
}

export function normalizeBooking(booking: ApiBooking): Booking {
  return {
    ...booking,
    status: normalizeBookingStatus(booking.status),
    paymentStatus: booking.paymentStatus ?? "Belum Lunas",
    payments: booking.payments ?? [],
  };
}

export async function getBookings(params?: {
  date?: string;
  status?: BookingStatus;
  search?: string;
}) {
  const response = await api.get("/bookings", { params });
  return (response.data.data as ApiBooking[]).map(normalizeBooking);
}

export async function getBookingSummary(date?: string) {
  const response = await api.get("/bookings/summary", { params: { date } });
  return response.data.data as BookingSummary;
}

export async function createBooking(payload: CreateBookingPayload) {
  const response = await api.post("/bookings", payload);
  return normalizeBooking(response.data.data as ApiBooking);
}

export async function updateBooking(id: string, payload: UpdateBookingPayload) {
  const response = await api.patch(`/bookings/${id}`, payload);
  return normalizeBooking(response.data.data as ApiBooking);
}

export async function updateBookingStatus(id: string, status: BookingStatus) {
  const response = await api.patch(`/bookings/${id}/status`, { status });
  return normalizeBooking(response.data.data as ApiBooking);
}

export async function addBookingPayment(
  id: string,
  payload: AddBookingPaymentPayload,
) {
  const response = await api.post(`/bookings/${id}/payments`, payload);
  return normalizeBooking(response.data.data as ApiBooking);
}
