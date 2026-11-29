import { http } from "@/lib/api";
import type {
  OfferPublic,
  Page,
  PublicBusinessPage,
  PublicReservation,
  Reservation,
} from "@/types";
import type { PublicReservationPayload } from "@/services/reservations.service";

export interface PublicOfferParams {
  q?: string;
  colony?: string;
  category?: string;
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

export const publicService = {
  offers: (params: PublicOfferParams = {}) =>
    http.get<Page<OfferPublic>>(`/public/offers${query({ ...params })}`),
  colonies: () => http.get<string[]>("/public/offers/colonies"),
  commercial: () => http.get<{
    monthly_price_cents: number; annual_price_cents: number;
    extra_branch_monthly_cents: number; extra_branch_annual_cents: number;
    trial_days: number; demo_enabled: boolean; is_available: boolean;
    title: string; description: string | null; terms: string | null;
  }>("/public/commercial"),
  offer: (publicId: string, track = true) =>
    http.get<OfferPublic>(`/public/offers/${publicId}${track ? "" : "?track=false"}`),
  reserve: (publicId: string, payload: PublicReservationPayload) =>
    http.post<Reservation>(`/public/offers/${publicId}/reservations`, payload),
  reservation: (code: string) =>
    http.get<PublicReservation>(`/public/reservations/${encodeURIComponent(code)}`),
  business: (slug: string, page = 1) =>
    http.get<PublicBusinessPage>(`/public/businesses/${slug}?page=${page}`),
};
