import { http } from "@/lib/api";
import type { Customer } from "@/types";

export interface CustomerAuthResponse {
  access_token: string;
  token_type: string;
  customer: Customer;
}

export interface CustomerRegisterPayload {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}

export const customerAuthService = {
  login: (payload: { email: string; password: string }) =>
    http.post<CustomerAuthResponse>("/customer/auth/login", payload),
  register: (payload: CustomerRegisterPayload) =>
    http.post<CustomerAuthResponse>("/customer/auth/register", payload),
  me: () => http.get<Customer>("/customer/auth/me"),
  updateProfile: (payload: { full_name: string; phone?: string | null; address?: string | null; city?: string | null }) =>
    http.patch<Customer>("/customer/auth/me", payload),
};

export const customerReservationsService = {
  list: (page = 1, pageSize = 20) =>
    http.get<{ items: import("@/types").Reservation[]; total: number; page: number; pages: number; page_size: number }>(
      `/customer/reservations?page=${page}&page_size=${pageSize}`,
    ),
  cancel: (code: string) => http.post<import("@/types").Reservation>(`/customer/reservations/${code}/cancel`),
};

export const customerFavoritesService = {
  list: () => http.get<{ items: string[] }>("/customer/favorites"),
  add: (publicId: string) => http.post<{ public_id: string; favorited: boolean }>(`/customer/favorites/${publicId}`),
  remove: (publicId: string) => http.delete<{ public_id: string; favorited: boolean }>(`/customer/favorites/${publicId}`),
};
