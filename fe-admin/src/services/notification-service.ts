import { api } from "./api";

export type AppNotificationType =
  | "booking_created"
  | "order_created"
  | "pickup_delivery_created"
  | "system";

export interface AppNotification {
  id: string;
  type: AppNotificationType;
  source: "mobile" | "admin" | "system";
  title: string;
  message: string;
  resource: string;
  resourceId: string;
  payload: Record<string, unknown>;
  readAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NotificationListResponse {
  items: AppNotification[];
  unreadCount: number;
}

export async function getNotifications(params?: { unreadOnly?: boolean }) {
  const response = await api.get("/notifications", { params });
  return response.data.data as NotificationListResponse;
}

export async function markNotificationRead(id: string) {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data.data as AppNotification;
}

export async function markAllNotificationsRead() {
  const response = await api.patch("/notifications/read-all");
  return response.data.data as { unreadCount: number };
}
