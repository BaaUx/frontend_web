import { http, tokenStore } from "@/lib/api";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

interface Admin { id: number; email: string; full_name: string }

interface SuperAdminValue {
  admin: Admin | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<SuperAdminValue | null>(null);

export function SuperAdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const login = useCallback(async (email: string, password: string) => {
    const r = await http.post<{ access_token: string; admin: Admin }>("/superadmin/auth/login", { email, password });
    tokenStore.set("superadmin", r.access_token);
    setAdmin(r.admin);
  }, []);
  const logout = useCallback(() => { tokenStore.clear("superadmin"); setAdmin(null); }, []);
  const value = useMemo(() => ({ admin, login, logout }), [admin, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSuperAdmin() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSuperAdmin debe usarse dentro de SuperAdminProvider");
  return ctx;
}
