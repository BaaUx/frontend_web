export interface User {
  id: number;
  email: string;
  full_name: string;
}

export interface Customer {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  address: string | null;
  city: string | null;
}

export interface Business {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  address: string | null;
  colony: string;
  city: string;
  state: string;
  phone: string | null;
  whatsapp: string | null;
  logo_url: string | null;
  opens_at?: string | null;
  closes_at?: string | null;
  plan: "free" | "pro" | string;
  is_active: boolean;
  is_admin: boolean;
  is_demo: boolean;
  demo_expires_at: string | null;
  loyalty_enabled: boolean;
  points_per_currency: number;
  points_per_purchase: number;
  created_at: string;
}

export interface PublicBusiness {
  name: string;
  slug: string;
  description: string | null;
  address: string | null;
  colony: string;
  city: string;
  state: string;
  phone: string | null;
  whatsapp: string | null;
  logo_url: string | null;
  opens_at?: string | null;
  closes_at?: string | null;
}

export type OfferStatus = "active" | "paused" | "closed" | "expired" | "sold_out";

export interface Offer {
  id: number;
  public_id: string;
  title: string;
  description: string | null;
  category: string;
  image_url: string | null;
  price_cents: number;
  original_price_cents: number;
  stock: number;
  branch_id: number | null;
  max_per_customer: number;
  payment_mode: "in_store" | "prepaid" | string;
  points_enabled: boolean;
  points_award: number;
  redeem_enabled: boolean;
  redeem_points_cost: number;
  redeem_benefit: string | null;
  pickup_note: string | null;
  status: "active" | "paused" | "closed" | string;
  effective_status: OfferStatus;
  expires_at: string;
  created_at: string;
  available_units: number;
  reserved_units: number;
  views_count: number;
  reservations_count: number;
}

export interface OfferPublic {
  public_id: string;
  title: string;
  description: string | null;
  category: string;
  image_url: string | null;
  price_cents: number;
  original_price_cents: number;
  available_units: number;
  max_per_customer: number;
  points_enabled: boolean;
  points_award: number;
  redeem_enabled: boolean;
  redeem_points_cost: number;
  redeem_benefit: string | null;
  pickup_note: string | null;
  status: OfferStatus;
  expires_at: string;
  business: PublicBusiness;
}

export interface OfferAiDraft {
  title: string;
  description: string | null;
  original_price_cents: number;
  price_cents: number;
  stock: number;
  expires_time_local: string;
}

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "picked_up"
  | "rejected"
  | "cancelled"
  | "expired";

export interface ReservationOffer {
  id: number;
  public_id: string;
  title: string;
  image_url: string | null;
  price_cents: number;
  original_price_cents: number;
  expires_at: string;
  business_name?: string | null;
  business_slug?: string | null;
}

export interface Reservation {
  id: number;
  public_code: string;
  branch_id: number | null;
  customer_name: string;
  customer_phone: string;
  quantity: number;
  pickup_at: string;
  expires_at: string | null;
  notes: string | null;
  status: ReservationStatus;
  payment_status: string;
  created_at: string;
  confirmed_at: string | null;
  picked_up_at: string | null;
  redeemed_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  customer_id: number | null;
  subtotal_cents?: number;
  points_redeemed?: number;
  redeem_discount_cents?: number;
  amount_due_cents?: number;
  points_awarded?: number;
  offer: ReservationOffer;
}

export interface PublicReservation {
  public_code: string;
  branch_id: number | null;
  customer_name: string;
  quantity: number;
  pickup_at: string;
  expires_at: string | null;
  notes: string | null;
  status: ReservationStatus;
  created_at: string;
  subtotal_cents?: number;
  points_redeemed?: number;
  redeem_discount_cents?: number;
  amount_due_cents?: number;
  points_awarded?: number;
  offer: ReservationOffer;
  business: PublicBusiness;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface DailyPoint {
  date: string;
  views: number;
  reservations: number;
  pickups: number;
  revenue_cents: number;
}

export interface TopOffer {
  id: number;
  public_id: string;
  title: string;
  image_url: string | null;
  views: number;
  reservations: number;
  picked_up: number;
  revenue_cents: number;
  available_units: number;
  stock: number;
  price_cents: number;
  effective_status: OfferStatus;
}

export interface Dashboard {
  offers_active: number;
  offers_total: number;
  reservations_pending: number;
  reservations_confirmed: number;
  views_total: number;
  reservations_total: number;
  picked_up_total: number;
  units_sold: number;
  revenue_cents: number;
  savings_cents: number;
  reservation_rate: number;
  pickup_rate: number;
  recent_reservations: Reservation[];
  top_offers: TopOffer[];
  weekly: DailyPoint[];
}

export interface Analytics {
  days: number;
  totals: {
    views: number;
    reservations: number;
    pickups: number;
    revenue_cents: number;
    savings_cents: number;
    reservation_rate: number;
    pickup_rate: number;
  };
  by_status: Record<string, number>;
  series: DailyPoint[];
  top_offers: TopOffer[];
}

export interface PublicBusinessPage {
  business: PublicBusiness;
  offers: Page<OfferPublic>;
}
