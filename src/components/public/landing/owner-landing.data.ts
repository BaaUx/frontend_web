import type { LandingFaq, LandingItem } from "./landing.data";
import {
  BarChart3,
  Camera,
  Clock3,
  Link2,
  Mail,
  MapPin,
  Share2,
  ShoppingBasket,
  Store,
  type LucideIcon,
} from "lucide-react";

export interface OwnerContactDetail {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
}

export const ownerContactDetails: OwnerContactDetail[] = [
  {
    icon: Mail,
    label: "Correo",
    value: "hola@baaux.app",
    href: "mailto:hola@baaux.app",
  },
  {
    icon: MapPin,
    label: "Ubicación",
    value: "Mérida, Yucatán",
  },
  {
    icon: Clock3,
    label: "Horario",
    value: "Lun–Sáb · 9:00–19:00",
  },
];

export const ownerSteps: LandingItem[] = [
  {
    icon: Camera,
    title: "Registra la oferta",
    description: "Foto, producto, precio y unidades. Menos de un minuto desde el celular.",
  },
  {
    icon: Link2,
    title: "Genera link y QR",
    description: "baaUx crea el flyer, el enlace único y el código listo para compartir.",
  },
  {
    icon: Share2,
    title: "Difunde por WhatsApp",
    description: "Manda el enlace a tus clientes o publícalo en tus redes como siempre.",
  },
  {
    icon: ShoppingBasket,
    title: "Confirma la recogida",
    description: "Valida el ticket, cobra en caja y libera stock sin hojas de cálculo.",
  },
];

export const ownerProblems: LandingItem[] = [
  {
    icon: Clock3,
    title: "La merma no espera",
    description:
      "Cuando la fruta madura o el pan sobra, tienes horas —no días— para recuperar parte del valor.",
  },
  {
    icon: Store,
    title: "WhatsApp no gestiona stock",
    description:
      "Publicar es fácil; responder veinte mensajes para saber quién apartó qué, no lo es.",
  },
  {
    icon: BarChart3,
    title: "No sabes qué funcionó",
    description:
      "Sin registro de visitas, apartados y recogidas, cada promoción empieza otra vez desde cero.",
  },
];

export const ownerFaqs: LandingFaq[] = [
  {
    question: "¿Necesito instalar una aplicación?",
    answer:
      "No. baaUx funciona en el navegador del celular o de la computadora. Tus clientes apartan con su cuenta de baaUx y recogen sin instalar nada.",
  },
  {
    question: "¿Cómo se paga la oferta?",
    answer:
      "En esta primera versión el pago y la recogida son en tienda. El cliente solicita apartar, tú confirmas y registras la recogida cuando entrega el dinero.",
  },
  {
    question: "¿Puedo vender productos próximos a caducar?",
    answer:
      "Solo productos aptos para consumo. La plataforma no permite publicar alimentos caducados y cada comercio sigue siendo responsable de su calidad y conservación.",
  },
  {
    question: "¿Qué pasa si un cliente no recoge?",
    answer:
      "Puedes cancelar la reserva y liberar las unidades. Si sigue pendiente dos horas después de la hora acordada, el sistema la marca como vencida automáticamente.",
  },
];

export const ownerMetrics = [
  { value: "< 1 min", label: "para publicar una oferta" },
  { value: "0%", label: "de comisión por venta" },
  { value: "QR + link", label: "listos para compartir" },
  { value: "100%", label: "recogida y pago en tienda" },
];
