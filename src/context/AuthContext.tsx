import { tokenStore } from "@/lib/api";
import { customerAuthService } from "@/services/customer.service";
import { authService, businessService, type BusinessPayload, type LoginPayload, type RegisterPayload } from "@/services/auth.service";
import type { Business, User } from "@/types";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface AuthContextValue {
  user: User | null;
  business: Business | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  setBusiness: (business: Business) => void;
  updateBusiness: (payload: BusinessPayload) => Promise<Business>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusinessState] = useState<Business | null>(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get("merchant")));

  const logout = useCallback(() => {
    tokenStore.clear("merchant");
    setUser(null);
    setBusinessState(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!tokenStore.get("merchant")) {
      setLoading(false);
      return;
    }
    try {
      const data = await authService.me();
      setUser(data.user);
      setBusinessState(data.business);
    } catch {
      // Could be a customer session; don't destroy it.
      try {
        await customerAuthService.me();
        setUser(null);
        setBusinessState(null);
      } catch {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const handler = (event: Event) => {
      const kind = (event as CustomEvent<{ kind?: string }>).detail?.kind;
      if (!kind || kind === "merchant") logout();
    };
    window.addEventListener("baaux:unauthorized", handler);
    return () => window.removeEventListener("baaux:unauthorized", handler);
  }, [logout]);

  const login = useCallback(async (payload: LoginPayload) => {
    const data = await authService.login(payload);
    tokenStore.set("merchant", data.access_token);
    setUser(data.user);
    setBusinessState(data.business);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await authService.register(payload);
    tokenStore.set("merchant", data.access_token);
    setUser(data.user);
    setBusinessState(data.business);
  }, []);

  const updateBusiness = useCallback(async (payload: BusinessPayload) => {
    const updated = await businessService.update(payload);
    setBusinessState(updated);
    return updated;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      business,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refresh,
      setBusiness: setBusinessState,
      updateBusiness,
      updateUser: setUser,
    }),
    [user, business, loading, login, register, logout, refresh, updateBusiness],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
