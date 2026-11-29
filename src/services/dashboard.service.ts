import { http } from "@/lib/api";
import type { Analytics, Dashboard } from "@/types";

export const dashboardService = {
  get: () => http.get<Dashboard>("/dashboard"),
  analytics: (days: number) => http.get<Analytics>(`/analytics?days=${days}`),
};
