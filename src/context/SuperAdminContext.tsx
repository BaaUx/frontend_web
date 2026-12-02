import { http, tokenStore } from "@/lib/api";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface Admin { id: number; email: string; full_name: string }

interface SuperAdminValue {
  admin: Admin | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<SuperAdminValue | null>(null);

export function SuperAdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get("superadmin")));

  const logout = useCallback(() => {
    tokenStore.clear("superadmin");
    setAdmin(null);
  }, []);

  useEffect(() => {
    const token = tokenStore.get("superadmin");
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    http
      .get<{ id: number; email: string; full_name: string }>("/superadmin/auth/me")
      .then((data) => {
        if (active) setAdmin({ id: data.id, email: data.email, full_name: data.full_name });
      })
      .catch(() => {
        if (active) logout();
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [logout]);

  useEffect(() => {
    const handler = (event: Event) => {
      const kind = (event as CustomEvent<{ kind?: string }>).detail?.kind;
      if (!kind || kind === "superadmin") logout();
    };
    window.addEventListener("baaux:unauthorized", handler);
    return () => window.removeEventListener("baaux:unauthorized", handler);
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const r = await http.post<{ access_token: string; admin: Admin }>("/superadmin/auth/login", { email, password });
    tokenStore.set("superadmin", r.access_token);
    setAdmin(r.admin);
  }, []);

  const value = useMemo(() => ({ admin, loading, login, logout }), [admin, loading, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSuperAdmin() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSuperAdmin debe usarse dentro de SuperAdminProvider");
  return ctx;
}
