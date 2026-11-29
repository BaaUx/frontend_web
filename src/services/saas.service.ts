import { http } from "@/lib/api";

export const superAdminService = {
  me: () => http.get<{ id: number; email: string; full_name: string; type: string }>("/superadmin/auth/me"),
  summary: () => http.get<Record<string, unknown>>("/admin/summary"),
  businesses: () => http.get<{ id: number; name: string; slug: string; is_active: boolean; plan: string }[]>("/admin/businesses"),
  detail: (id: number) => http.get<Record<string, unknown>>(`/admin/businesses/${id}`),
  createBusiness: (payload: { name: string; owner_name: string; owner_email: string; owner_password: string; category?: string; colony?: string; city?: string }) => http.post("/admin/businesses", payload),
  toggleBusiness: (id: number, is_active: boolean) => http.patch(`/admin/businesses/${id}/status`, { is_active }),
  plans: () => http.get<{ id: number; name: string; price_cents: number; branch_limit: number }[]>("/admin/plans"),
  createPlan: (payload: Record<string, unknown>) => http.post("/admin/plans", payload),
  assignPlan: (business_id: number, plan_id: number) => http.post("/admin/plans/assign", { business_id, plan_id }),
  audit: () => http.get<{ id: number; action: string; details: string | null }[]>("/admin/audit"),
  commercial: () => http.get<Record<string, unknown>>("/admin/commercial"),
  saveCommercial: (payload: Record<string, unknown>) => http.patch("/admin/commercial", payload),
  payments: () => http.get<{ id: number; business_id: number; amount_cents: number; concept: string; created_at: string }[]>("/admin/payments"),
  registerPayment: (payload: Record<string, unknown>) => http.post("/admin/payments", payload),
  subscriptions: () => http.get<{ id: number; business_id: number; status: string; period: string; expires_at: string | null }[]>("/admin/subscriptions"),
  setSubscriptionStatus: (id: number, status: string) => http.post(`/admin/subscriptions/${id}/status`, { status }),
  setSubscriptionPeriod: (id: number, period: string) => http.post(`/admin/subscriptions/${id}/period`, { period }),
  contractRequests: () => http.get<{ id: number; business_name: string; email: string; period: string; status: string }[]>("/admin/contract-requests"),
  demoAccounts: () => http.get<{ id: number; name: string; demo_expires_at: string | null }[]>("/admin/demo"),
  extendDemo: (id: number, days: number) => http.post(`/admin/demo/${id}/extend`, { days }),
};

export const branchService = {
  list: () => http.get<{ id: number; name: string; is_active: boolean; is_default: boolean; city: string | null }[]>("/business/branches"),
  create: (payload: { name: string; address?: string; colony?: string; city?: string; phone?: string; hours?: string }) => http.post("/business/branches", payload),
  toggle: (id: number, is_active: boolean) => http.post(`/business/branches/${id}/status`, { is_active }),
};
