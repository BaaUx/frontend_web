import { http } from "@/lib/api";
import type { Business, User } from "@/types";

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
  business: Business;
}

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  business_name: string;
  category: string;
  colony: string;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AccountPayload {
  full_name?: string;
  current_password?: string;
  new_password?: string;
}

export const authService = {
  login: (payload: LoginPayload) => http.post<AuthResponse>("/auth/login", payload),
  register: (payload: RegisterPayload) => http.post<AuthResponse>("/auth/register", payload),
  me: () => http.get<{ user: User; business: Business }>("/auth/me"),
  updateAccount: (payload: AccountPayload) => http.patch<User>("/auth/account", payload),
};

export type BusinessPayload = Partial<
  Pick<
    Business,
    | "name"
    | "category"
    | "description"
    | "address"
    | "colony"
    | "city"
    | "state"
    | "phone"
    | "whatsapp"
    | "logo_url"
    | "opens_at"
    | "closes_at"
  >
>;

export const businessService = {
  get: () => http.get<Business>("/business"),
  update: (payload: BusinessPayload) => http.patch<Business>("/business", payload),
};
