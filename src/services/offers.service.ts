import { http } from "@/lib/api";
import type { Offer, OfferAiDraft, Page } from "@/types";

export interface OfferPayload {
  title: string;
  description?: string | null;
  category: string;
  image_url?: string | null;
  price_cents: number;
  original_price_cents: number;
  stock: number;
  branch_id?: number | null;
  max_per_customer?: number;
  payment_mode?: "in_store" | "prepaid";
  points_enabled?: boolean;
  points_award?: number;
  redeem_enabled?: boolean;
  redeem_points_cost?: number;
  redeem_benefit?: string | null;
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
  aiDraft: (payload: { prompt?: string; image?: File | null }): Promise<OfferAiDraft> => {
    const form = new FormData();
    const prompt = payload.prompt?.trim();
    if (prompt) form.append("prompt", prompt);
    if (payload.image) form.append("image", payload.image);
    return http.post<OfferAiDraft>("/offers/ai-draft", form);
  },
  update: (id: number, payload: Partial<OfferPayload> & { status?: string }) =>
    http.patch<Offer>(`/offers/${id}`, payload),
  updateStatus: (id: number, status: "active" | "paused" | "closed") =>
    http.patch<Offer>(`/offers/${id}/status`, { status }),
};

export const uploadsService = {
  image: (file: File) => http.upload<{ url: string }>("/uploads/image", file),
};
