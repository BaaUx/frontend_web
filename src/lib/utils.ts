import { clsx, type ClassValue } from "clsx";
import { format, formatDistanceToNowStrict, isToday, isTomorrow } from "date-fns";
import { es } from "date-fns/locale";
import { twMerge } from "tailwind-merge";
import { ApiError, apiOrigin } from "@/lib/api";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Desplaza a una sección sin tocar el historial del navegador.
 * Las landings renderizan móvil y escritorio a la vez, así que prioriza el ancla visible.
 */
export function scrollToSection(id: string, behavior: ScrollBehavior = "smooth"): boolean {
  if (id === "inicio") {
    window.scrollTo({ top: 0, behavior });
    return true;
  }
  const candidates = Array.from(document.querySelectorAll<HTMLElement>(`[id="${id}"]`));
  const element =
    candidates.find((candidate) => candidate.getClientRects().length > 0) ?? candidates[0];
  if (!element) return false;
  element.scrollIntoView({ behavior, block: "start" });
  return true;
}

/**
 * Resuelve archivos servidos por el backend (`/uploads/...`).
 * En producción el frontend vive en Vercel y la API en Render, así que hay que
 * anteponer `VITE_API_URL`; las rutas locales (`/images/...`, `/demo/...`),
 * `http(s)://`, `data:` y `blob:` quedan intactas.
 */
export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (!url.startsWith("/uploads/") && !url.startsWith("uploads/")) return url;
  const base = apiOrigin().replace(/\/+$/, "");
  if (!base) return url;
  return `${base}/${url.replace(/^\/+/, "")}`;
}

const moneyFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function money(cents: number): string {
  return moneyFormatter.format(cents / 100);
}

export function compactMoney(cents: number): string {
  const value = cents / 100;
  if (value >= 10000) return `$${Math.round(value / 1000)}k`;
  return moneyFormatter.format(value);
}

export function compactNumber(value: number): string {
  return new Intl.NumberFormat("es-MX", { notation: "compact", maximumFractionDigits: 1 }).format(
    value,
  );
}

export function percent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function discount(price: number, original: number): number {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

const FALLBACK = "—";

function toValidDate(value: string | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
  value: string | Date | null | undefined,
  pattern = "d MMM yyyy",
): string {
  const date = toValidDate(value);
  return date ? format(date, pattern, { locale: es }) : FALLBACK;
}

export function formatDateTime(value: string | Date | null | undefined): string {
  const date = toValidDate(value);
  return date ? format(date, "d MMM · HH:mm", { locale: es }) : FALLBACK;
}

export function formatTime(value: string | Date | null | undefined): string {
  const date = toValidDate(value);
  return date ? format(date, "HH:mm", { locale: es }) : FALLBACK;
}

export function relativeTime(value: string | Date | null | undefined): string {
  const date = toValidDate(value);
  return date ? formatDistanceToNowStrict(date, { addSuffix: true, locale: es }) : FALLBACK;
}

export function pickupLabel(value: string | null | undefined): string {
  const date = toValidDate(value);
  if (!date) return FALLBACK;
  const time = format(date, "HH:mm");
  if (isToday(date)) return `Hoy · ${time}`;
  if (isTomorrow(date)) return `Mañana · ${time}`;
  return `${format(date, "EEE d MMM", { locale: es })} · ${time}`;
}

export function expiryLabel(value: string | null | undefined): string {
  const date = toValidDate(value);
  if (!date) return FALLBACK;
  if (date.getTime() <= Date.now()) return "Vencida";
  const hours = (date.getTime() - Date.now()) / 3_600_000;
  if (hours < 1) return `Vence en ${Math.max(1, Math.round(hours * 60))} min`;
  if (hours < 24) return `Vence en ${Math.round(hours)} h`;
  return `Vence ${format(date, "d MMM", { locale: es })}`;
}

export function todayInputValue(offsetMinutes = 90): string {
  const date = new Date(Date.now() + offsetMinutes * 60_000);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function toDateInputValue(value: string | Date): string {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function offerPath(publicId: string): string {
  return `/ofertas/${publicId}`;
}

export function absoluteOfferUrl(publicId: string): string {
  return `${window.location.origin}${offerPath(publicId)}`;
}

export function whatsappLink(phone: string | null | undefined, text: string): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  const normalized = digits.length === 10 ? `52${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function mapsLink(address: string | null | undefined, colony: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [address, colony, "Mérida"].filter(Boolean).join(", "),
  )}`;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Ocurrió un error inesperado.";
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
