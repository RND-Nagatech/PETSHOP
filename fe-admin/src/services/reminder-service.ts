import { api } from "./api";

export type ReminderType =
  | "grooming"
  | "health"
  | "membership"
  | "stock"
  | "custom";
export type ReminderStatus =
  | "scheduled"
  | "processing"
  | "sent"
  | "failed"
  | "completed"
  | "cancelled";
export type ReminderRepeat = "none" | "daily" | "weekly" | "monthly" | "yearly";
export type ReminderTab = "all" | "upcoming" | "overdue" | "completed";

export interface ReminderCustomer {
  id: string;
  kode_customer: string;
  nama_customer: string;
  no_hp: string;
  email: string;
  alamat: string;
}

export interface ReminderPet {
  id: string;
  kode_hewan: string;
  nama_hewan: string;
  jenis: string;
  ras: string;
  last_grooming_at?: string;
  last_grooming_service?: string;
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  message: string;
  type: ReminderType;
  category: string;
  customerId: string;
  petId: string;
  targetName: string;
  phone: string;
  channel: "whatsapp";
  scheduledAt: string;
  repeat: ReminderRepeat;
  remindBeforeMinutes: number;
  status: ReminderStatus;
  sentAt?: string;
  completedAt?: string;
  failedReason?: string;
  customer: ReminderCustomer | null;
  pet: ReminderPet | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReminderSummary {
  total: number;
  upcoming: number;
  overdue: number;
  completed: number;
}

export interface ReminderListResponse {
  items: Reminder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: ReminderSummary;
}

export interface ReminderPayload {
  title: string;
  description?: string;
  message: string;
  type?: ReminderType;
  category?: string;
  customerId?: string;
  petId?: string;
  targetName?: string;
  phone?: string;
  scheduledAt: string;
  repeat?: ReminderRepeat;
  remindBeforeMinutes?: number;
  status?: ReminderStatus;
}

export async function getReminders(params?: {
  search?: string;
  type?: ReminderType | "all";
  status?: ReminderStatus | "all";
  tab?: ReminderTab;
  page?: number;
  limit?: number;
}) {
  const response = await api.get("/reminders", {
    params: {
      ...params,
      type: params?.type === "all" ? undefined : params?.type,
      status: params?.status === "all" ? undefined : params?.status,
    },
  });
  return response.data.data as ReminderListResponse;
}

export async function createReminder(payload: ReminderPayload) {
  const response = await api.post("/reminders", payload);
  return response.data.data as Reminder;
}

export async function updateReminder(
  id: string,
  payload: Partial<ReminderPayload>,
) {
  const response = await api.patch(`/reminders/${id}`, payload);
  return response.data.data as Reminder;
}

export async function deleteReminder(id: string) {
  const response = await api.delete(`/reminders/${id}`);
  return response.data.data as Reminder;
}

export async function sendReminderNow(id: string) {
  const response = await api.post(`/reminders/${id}/send-now`);
  return response.data.data as Reminder;
}

export async function completeReminder(id: string) {
  const response = await api.post(`/reminders/${id}/complete`);
  return response.data.data as Reminder;
}
