import { http } from "@/lib/api";
import { IS_DEMO_MODE } from "@/lib/demo-mode";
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

export interface PublicOfferOptions {
  /** `false` evita registrar la visita (favoritos, comprobaciones internas). */
  track?: boolean;
  /** Fuerza el catálogo demo aunque `VITE_DEMO_MODE` esté en `false`. */
  demo?: boolean;
}

function query(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) search.set(key, String(value));
  });
  const result = search.toString();
  return result ? `?${result}` : "";
}

export const publicService = {
  offers: (params: PublicOfferParams = {}) =>
    http.get<Page<OfferPublic>>(
      `/public/offers${query({ ...params, demo: IS_DEMO_MODE })}`,
    ),
  colonies: () =>
    http.get<string[]>(`/public/offers/colonies${query({ demo: IS_DEMO_MODE })}`),
  commercial: () => http.get<{
    monthly_price_cents: number; annual_price_cents: number;
    extra_branch_monthly_cents: number; extra_branch_annual_cents: number;
    trial_days: number; demo_enabled: boolean; is_available: boolean;
    title: string; description: string | null; terms: string | null;
  }>("/public/commercial"),
  offer: (publicId: string, options: PublicOfferOptions = {}) =>
    http.get<OfferPublic>(
      `/public/offers/${publicId}${query({
        track: options.track === false ? false : undefined,
        demo: options.demo ?? IS_DEMO_MODE,
      })}`,
    ),
  reserve: (publicId: string, payload: PublicReservationPayload) =>
    http.post<Reservation>(`/public/offers/${publicId}/reservations`, payload),
  reservation: (code: string) =>
    http.get<PublicReservation>(`/public/reservations/${encodeURIComponent(code)}`),
  business: (slug: string, page = 1) =>
    http.get<PublicBusinessPage>(
      `/public/businesses/${slug}${query({ page, demo: IS_DEMO_MODE })}`,
    ),
};
