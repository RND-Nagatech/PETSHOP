import { api } from './api';
import { normalizeBooking, type Booking } from './booking-service';

export interface DashboardMetricData {
  revenueToday: number;
  bookingsToday: number;
  completedToday: number;
  activeBookings: number;
  lowStockItems: number;
}

export interface RevenueChartPoint {
  day: string;
  value: number;
}

export interface ServiceBreakdownItem {
  name: string;
  value: number;
  amount: number;
  color: string;
}

export interface TopGroomer {
  rank: number;
  name: string;
  done: number;
  revenue: number;
}

export interface DashboardData {
  metrics: DashboardMetricData;
  todaySchedule: Booking[];
  upcomingBookings: Booking[];
  revenueChart: RevenueChartPoint[];
  serviceBreakdown: ServiceBreakdownItem[];
  lowStocks: Array<{ item: string; stock: number; level: string }>;
  topGroomers: TopGroomer[];
  reminders: Array<{ title: string; due: string; time: string }>;
}

export async function getDashboard(date?: string) {
  const response = await api.get('/dashboard', { params: { date } });
  const data = response.data.data as DashboardData;
  return {
    ...data,
    todaySchedule: data.todaySchedule.map(normalizeBooking),
    upcomingBookings: data.upcomingBookings.map(normalizeBooking),
  } satisfies DashboardData;
}
