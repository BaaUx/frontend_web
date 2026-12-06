export const RESERVATION_RULES = {
  maxUnitsPerReservation: 3,
  maxActiveReservations: 2,
  pickupToleranceMinutes: 15,
} as const;

export const RESERVATION_RULES_TEXT =
  "Máx. 3 unidades por apartado, máx. 2 apartados activos y 15 min de tolerancia.";

function timeToMinutes(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours > 23 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
}

export interface BusinessHoursStatus {
  hasSchedule: boolean;
  isOpen: boolean;
  opensAt: string | null;
  closesAt: string | null;
}

export function formatBusinessHours(
  opensAt: string | null | undefined,
  closesAt: string | null | undefined,
): string | null {
  if (!opensAt || !closesAt) return null;
  return `${opensAt} a ${closesAt}`;
}

export function getBusinessHoursStatus(
  opensAt: string | null | undefined,
  closesAt: string | null | undefined,
  now: Date = new Date(),
): BusinessHoursStatus {
  const openMinutes = timeToMinutes(opensAt);
  const closeMinutes = timeToMinutes(closesAt);
  if (openMinutes === null || closeMinutes === null) {
    return {
      hasSchedule: false,
      isOpen: true,
      opensAt: opensAt ?? null,
      closesAt: closesAt ?? null,
    };
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const isOpen =
    closeMinutes > openMinutes
      ? currentMinutes >= openMinutes && currentMinutes < closeMinutes
      : currentMinutes >= openMinutes || currentMinutes < closeMinutes;

  return {
    hasSchedule: true,
    isOpen,
    opensAt: opensAt ?? null,
    closesAt: closesAt ?? null,
  };
}

export function closedScheduleNotice(opensAt: string | null | undefined): string {
  if (opensAt) {
    return `El comercio está cerrado ahora. Tu apartado queda programado para recoger a partir de la próxima apertura (${opensAt}).`;
  }
  return "El comercio está cerrado ahora. Tu apartado queda programado para recoger a partir de la próxima apertura.";
}
