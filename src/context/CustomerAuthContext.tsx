import { customerAuthService, customerReservationsService } from "@/services/customer.service";
import type { Customer, Reservation } from "@/types";
import { tokenKind, tokenStore } from "@/lib/api";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface CustomerAuthValue {
  customer: Customer | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { email: string; password: string; full_name: string; phone?: string }) => Promise<void>;
  logout: () => void;
  reservations: Reservation[];
  refreshReservations: () => Promise<void>;
  updateCustomer: (payload: { full_name: string; phone?: string | null; address?: string | null; city?: string | null }) => Promise<void>;
}

const Ctx = createContext<CustomerAuthValue | null>(null);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setCustomer(null);
    setReservations([]);
  }, []);

  const refresh = useCallback(async () => {
    if (!tokenStore.get() || tokenKind() !== "customer") {
      setLoading(false);
      return;
    }
    try {
      const data = await customerAuthService.me();
      setCustomer(data);
      const page = await customerReservationsService.list(1, 50);
      setReservations(page.items);
    } catch {
      // Could be a merchant session; don't clobber token here.
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await customerAuthService.login({ email, password });
    tokenStore.set(data.access_token);
    setCustomer(data.customer);
    const page = await customerReservationsService.list(1, 50);
    setReservations(page.items);
  }, []);

  const register = useCallback(async (payload: { email: string; password: string; full_name: string; phone?: string }) => {
    const data = await customerAuthService.register(payload);
    tokenStore.set(data.access_token);
    setCustomer(data.customer);
    setReservations([]);
  }, []);

  const refreshReservations = useCallback(async () => {
    if (!tokenStore.get()) return;
    try {
      const page = await customerReservationsService.list(1, 50);
      setReservations(page.items);
    } catch {
      /* ignore */
    }
  }, []);

  const updateCustomer = useCallback(async (payload: { full_name: string; phone?: string | null; address?: string | null; city?: string | null }) => {
    const updated = await customerAuthService.updateProfile(payload);
    setCustomer(updated);
  }, []);

  const value = useMemo<CustomerAuthValue>(
    () => ({ customer, loading, isAuthenticated: Boolean(customer), login, register, logout, reservations, refreshReservations, updateCustomer }),
    [customer, loading, login, register, logout, reservations, refreshReservations, updateCustomer],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCustomerAuth(): CustomerAuthValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCustomerAuth debe usarse dentro de CustomerAuthProvider");
  return ctx;
}