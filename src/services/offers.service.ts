import { http } from "@/lib/api";
import type { Offer, Page } from "@/types";

export interface OfferPayload {
  title: string;
  description?: string | null;
  category: string;
  image_url?: string | null;
  price_cents: number;
  original_price_cents: number;
  stock: number;
  pickup_note?: string | null;
  expires_at: string;
}

export interface OfferListParams {
  status?: string;
  q?: string;
  page?: number;
  page_size?: number;
}

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) search.set(key, String(value));
  });
  const result = search.toString();
  return result ? `?${result}` : "";
}

export const offersService = {
  list: (params: OfferListParams = {}) =>
    http.get<Page<Offer>>(`/offers${query({ ...params })}`),
  get: (id: number) => http.get<Offer>(`/offers/${id}`),
  create: (payload: OfferPayload) => http.post<Offer>("/offers", payload),
  update: (id: number, payload: Partial<OfferPayload> & { status?: string }) =>
    http.patch<Offer>(`/offers/${id}`, payload),
  updateStatus: (id: number, status: "active" | "paused" | "closed") =>
    http.patch<Offer>(`/offers/${id}/status`, { status }),
};

export const uploadsService = {
  image: (file: File) => http.upload<{ url: string }>("/uploads/image", file),
};
