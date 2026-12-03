import { http } from "@/lib/api";

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  read_at: string | null;
  created_at: string;
}

export const notificationsService = {
  customerList: () => http.get<NotificationItem[]>("/customer/notifications"),
  customerRead: (id: number) => http.post(`/customer/notifications/${id}/read`),
  customerReadAll: () => http.post("/customer/notifications/read-all"),
  businessList: () => http.get<NotificationItem[]>("/business/notifications"),
  businessRead: (id: number) => http.post(`/business/notifications/${id}/read`),
  businessReadAll: () => http.post("/business/notifications/read-all"),
  customerUnread: () => http.get<{ count: number }>("/customer/notifications/unread-count"),
  businessUnread: () => http.get<{ count: number }>("/business/notifications/unread-count"),
};
