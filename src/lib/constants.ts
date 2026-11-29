export const CATEGORIES = [
  "Frutas",
  "Verduras",
  "Panadería",
  "Lácteos",
  "Abarrotes",
  "Básicos",
  "Bebidas",
  "Otros",
];

export const BUSINESS_CATEGORIES = [
  "Frutería",
  "Verdulería",
  "Abarrotes",
  "Panadería",
  "Carnicería",
  "Tienda de barrio",
  "Otro",
];

export const COLONIES = [
  "Centro",
  "Santa Lucía",
  "García Ginerés",
  "Itzimná",
  "Chuburná",
  "Mérida Norte",
  "Mérida Oriente",
  "Mérida Poniente",
  "Mérida Sur",
  "Otra",
];

export const OFFER_STATUS_LABEL: Record<string, string> = {
  active: "Activa",
  paused: "Pausada",
  closed: "Cerrada",
  expired: "Vencida",
  sold_out: "Agotada",
};

export const RESERVATION_STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  picked_up: "Recogida",
  rejected: "Rechazada",
  cancelled: "Cancelada",
  expired: "Vencida",
};

export const RESERVATION_TABS = [
  { value: "", label: "Todas" },
  { value: "pending", label: "Pendientes" },
  { value: "confirmed", label: "Confirmadas" },
  { value: "picked_up", label: "Recogidas" },
  { value: "rejected", label: "Rechazadas" },
  { value: "cancelled", label: "Canceladas" },
];
