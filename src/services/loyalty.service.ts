import { http } from "@/lib/api";

export const loyaltyService = {
  myPoints: () => http.get<{ business_id: number; business_name: string; business_slug: string; points: number }[]>("/customer/points"),
  movements: (businessId: number) => http.get<{ id: number; delta: number; reason: string; reference: string | null; created_at: string }[]>(`/customer/points/${businessId}/movements`),
  rewards: () => http.get<{ id: number; business_id: number; name: string; description: string | null; points_cost: number; stock: number }[]>("/customer/rewards"),
  redeem: (id: number) => http.post<{ code: string; status: string }>(`/customer/rewards/${id}/redeem`),
  businessRewards: () => http.get<{ id: number; name: string; points_cost: number; stock: number; is_active: boolean }[]>("/business/rewards"),
  createReward: (payload: { name: string; description?: string; points_cost: number; stock: number }) => http.post("/business/rewards", payload),
  businessMovements: () => http.get<{ id: number; customer_id: number; customer_name?: string; delta: number; reason: string; reference: string | null; reservation_code?: string | null; offer_title?: string | null; created_at: string }[]>("/business/movements"),
  configure: (payload: { loyalty_enabled: boolean; points_per_currency: number; points_per_purchase: number }) => http.patch("/business/loyalty", payload),
};

export const adminService = {
  overview: () => http.get<{ businesses: number; customers: number; offers: number; reservations: number; active_businesses: number }>("/admin/overview"),
  businesses: () => http.get<{ id: number; name: string; slug: string; is_active: boolean; is_admin: boolean; plan: string }[]>("/admin/businesses"),
  toggleBusiness: (id: number, is_active: boolean) => http.patch(`/admin/businesses/${id}/status`, { is_active }),
  reservations: () => http.get<{ id: number; code: string; status: string; quantity: number; customer_name: string; created_at: string }[]>("/admin/reservations"),
  audit: () => http.get<{ id: number; action: string; details: string | null; created_at: string }[]>("/admin/audit"),
};
