import {
  Apple,
  Carrot,
  Clock3,
  Cookie,
  CupSoda,
  Gift,
  Milk,
  Package,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Store,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface LandingItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface LandingFaq {
  question: string;
  answer: string;
}

export const steps: LandingItem[] = [
  { icon: Search, title: "Descubre", description: "Explora ofertas de comercios de tu colonia: fruta, pan, abarrotes y más." },
  { icon: ShoppingBasket, title: "Aparta", description: "Elige unidades y hora de recogida. Sin pagar en línea." },
  { icon: QrCode, title: "Recoge", description: "Muestra tu código QR o dicta tu código en la tienda y paga al recoger." },
  { icon: Gift, title: "Gana puntos", description: "En comercios con programa de recompensas, acumula puntos por tus compras." },
];

export const benefits: LandingItem[] = [
  { icon: Zap, title: "Precios especiales reales", description: "Aprovecha productos de temporada, pan del día y abarrotes a mejor precio." },
  { icon: ShieldCheck, title: "Sin pagos en línea", description: "Apartas ahora y pagas directamente en la tienda al recoger." },
  { icon: Clock3, title: "Recogida a tu ritmo", description: "Elige la hora que mejor te acomode dentro de la vigencia de la oferta." },
  { icon: Store, title: "Apoya lo local", description: "Cada compra ayuda a un comercio de tu colonia a recuperar valor." },
];

export const faqs: LandingFaq[] = [
  { question: "¿Necesito crear una cuenta para comprar?", answer: "Sí. Crea una cuenta gratis una sola vez: con ella puedes apartar en cualquier comercio, ver tus códigos QR, tu historial y acumular puntos." },
  { question: "¿Cómo pago?", answer: "El pago y la entrega ocurren en la tienda. Apartas en baaUx y pagas al recoger." },
  { question: "¿Cómo canjeo mi compra?", answer: "Muestra el código QR o dicta tu código de reserva al empleado. Él valida y entrega el producto." },
  { question: "¿Qué pasa si no puedo recoger?", answer: "Puedes cancelar tu reserva desde tu código. Si sigue pendiente dos horas después de la hora acordada, el sistema la marca como vencida." },
  { question: "¿Cómo acumulo puntos?", answer: "En los comercios que tengan activo su programa de recompensas, tus compras suman puntos. Cada negocio tiene sus propias reglas y tus saldos no se mezclan." },
];

export const ownerHighlights: LandingItem[] = [
  { icon: Smartphone, title: "Publica en 20 segundos desde tu celular", description: "Crea tu oferta y publícala al instante." },
  { icon: Wallet, title: "Cobro directo en tienda", description: "Recibe el pago al entregar el producto." },
  { icon: Users, title: "Nuevos vecinos con puntos", description: "Fideliza clientes con recompensas." },
];

export const categoryIcons: Record<string, LucideIcon> = {
  Frutas: Apple,
  Verduras: Carrot,
  Panadería: Cookie,
  Lácteos: Milk,
  Abarrotes: ShoppingBasket,
  Básicos: Package,
  Bebidas: CupSoda,
  Otros: Store,
};
