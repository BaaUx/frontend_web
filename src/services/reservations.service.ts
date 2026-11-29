import { http } from "@/lib/api";
import type { Page, Reservation, ReservationStatus } from "@/types";

export interface ReservationListParams {
  status?: string;
  q?: string;
  offer_id?: number;
  page?: number;
  page_size?: number;
}

export interface PublicReservationPayload {
  customer_name: string;
  customer_phone: string;
  quantity: number;
  pickup_at: string;
  notes?: string;
}

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) search.set(key, String(value));
  });
  const result = search.toString();
  return result ? `?${result}` : "";
}

export const reservationsService = {
  list: (params: ReservationListParams = {}) =>
    http.get<Page<Reservation>>(`/reservations${query({ ...params })}`),
  lookup: (q: string) => http.get<Reservation[]>(`/reservations/lookup?q=${encodeURIComponent(q)}`),
  get: (id: number) => http.get<Reservation>(`/reservations/${id}`),
  updateStatus: (id: number, status: Exclude<ReservationStatus, "pending" | "expired">) =>
    http.patch<Reservation>(`/reservations/${id}/status`, { status }),
  redeem: (id: number) => http.post<Reservation>(`/reservations/${id}/redeem`),
  correctDelivery: (id: number) => http.post<Reservation>(`/reservations/${id}/correct-delivery`),
};
