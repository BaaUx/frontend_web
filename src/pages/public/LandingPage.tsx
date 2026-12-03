import { motion, useReducedMotion } from "framer-motion";
import { AnimatedSpheres } from "@/components/public/AnimatedSpheres";
import { MobileHome } from "@/components/public/MobileHome";
import { OfferCard } from "@/components/public/OfferCard";
import { PulseMockup } from "@/components/public/PulseMockup";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { CATEGORIES } from "@/lib/constants";
import { publicService } from "@/services/public.service";
import {
  Apple,
  ArrowRight,
  Carrot,
  CheckCircle2,
  Clock3,
  Cookie,
  CupSoda,
  Gift,
  MapPin,
  Milk,
  Package,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const steps = [
  { icon: Search, title: "Descubre", description: "Explora ofertas de comercios de tu colonia: fruta, pan, abarrotes y más." },
  { icon: ShoppingBasket, title: "Aparta", description: "Elige unidades y hora de recogida. Sin pagar en línea." },
  { icon: QrCode, title: "Recoge", description: "Muestra tu código QR o dicta tu código en la tienda y paga al recoger." },
  { icon: Gift, title: "Gana puntos", description: "En comercios con programa de recompensas, acumula puntos por tus compras." },
];

const benefits = [
  { icon: Zap, title: "Precios especiales reales", description: "Aprovecha productos de temporada, pan del día y abarrotes a mejor precio." },
  { icon: ShieldCheck, title: "Sin pagos en línea", description: "Apartas ahora y pagas directamente en la tienda al recoger." },
  { icon: Clock3, title: "Recogida a tu ritmo", description: "Elige la hora que mejor te acomode dentro de la vigencia de la oferta." },
  { icon: Store, title: "Apoya lo local", description: "Cada compra ayuda a un comercio de tu colonia a recuperar valor." },
];

const faqs = [
  { question: "¿Necesito crear una cuenta para comprar?", answer: "Sí. Crea una cuenta gratis una sola vez: con ella puedes apartar en cualquier comercio, ver tus códigos QR, tu historial y acumular puntos." },
  { question: "¿Cómo pago?", answer: "El pago y la entrega ocurren en la tienda. Apartas en baaUx y pagas al recoger." },
  { question: "¿Cómo canjeo mi compra?", answer: "Muestra el código QR o dicta tu código de reserva al empleado. Él valida y entrega el producto." },
  { question: "¿Qué pasa si no puedo recoger?", answer: "Puedes cancelar tu reserva desde tu código. Si sigue pendiente dos horas después de la hora acordada, el sistema la marca como vencida." },
  { question: "¿Cómo acumulo puntos?", answer: "En los comercios que tengan activo su programa de recompensas, tus compras suman puntos. Cada negocio tiene sus propias reglas y tus saldos no se mezclan." },
];

const categoryIcons: Record<string, typeof Apple> = {
  Frutas: Apple,
  Verduras: Carrot,
  Panadería: Cookie,
  Lácteos: Milk,
  Abarrotes: ShoppingBasket,
  Básicos: Package,
  Bebidas: CupSoda,
  Otros: Store,
};

export function LandingPage() {
  useDocumentTitle("Ofertas flash de comercios locales · baaUx");
  const live = useApi(() => publicService.offers({ page_size: 3 }), []);
  const reduceMotion = useReducedMotion();

  return (
    <>
      <div className="md:hidden">
        <MobileHome />
      </div>
      <div className="hidden overflow-hidden md:block" id="inicio">
      {/* Hero */}
      <section className="relative">
        <AnimatedSpheres />

        <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:px-8 lg:pb-28">
          <motion.div initial={reduceMotion ? false : "hidden"} animate="visible" variants={stagger}>
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur dark:border-brand-800 dark:bg-stone-900/80 dark:text-brand-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
              </span>
              Ofertas cerca de tu colonia
            </motion.div>

            <motion.h1 variants={fadeUp} className="mt-5 font-display text-[38px] font-black uppercase leading-[1.05] tracking-[-0.03em] text-stone-900 dark:text-white sm:text-[52px] lg:text-[58px]">
              Ofertas flash
              <br />
              <span className="text-brand-600 dark:text-brand-400">cerca de ti.</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-[15px] leading-relaxed text-stone-600 dark:text-stone-400 sm:text-lg">
              Descubre productos de comercios locales a precios especiales: fruta de temporada, pan del
              día, abarrotes y más. Aparta en un clic y recoge en tienda sin pagar en línea.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link to="/ofertas">
                <Button size="lg" className="w-full gap-2 sm:w-auto">
                  Explorar ofertas <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/cliente/registro">
                <Button size="lg" variant="outline" className="w-full gap-2 sm:w-auto">
                  Crear cuenta gratis
                </Button>
              </Link>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-stone-500 dark:text-stone-400">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-brand-600" /> Cuenta gratis para comprar</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-brand-600" /> Pago en tienda</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-brand-600" /> Apoya lo local</span>
            </motion.div>
          </motion.div>

          {/* Hero mockup */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto hidden w-full max-w-[440px] py-9 pb-16 lg:block"
          >
            <PulseMockup>
            <div data-pulse className="absolute -top-1 right-2 z-20 hidden rotate-6 rounded-2xl border border-white/60 bg-white/80 p-3 shadow-soft backdrop-blur dark:border-stone-700 dark:bg-stone-900/80 sm:block">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-stone-400">Reserva</p>
                  <p className="text-xs font-bold text-stone-800 dark:text-stone-100">Confirmada</p>
                </div>
              </div>
            </div>

            <div data-pulse className="absolute bottom-1 left-0 z-20 hidden -rotate-3 rounded-2xl border border-white/60 bg-white/90 p-3 shadow-soft backdrop-blur dark:border-stone-700 dark:bg-stone-900/90 sm:block">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                  <QrCode className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-stone-400">Código</p>
                  <p className="text-xs font-bold text-stone-800 dark:text-stone-100">BAA-XXXXXX</p>
                </div>
              </div>
            </div>

            <div data-pulse className="relative rounded-[28px] border border-stone-200/80 bg-white p-3 shadow-lift dark:border-stone-700 dark:bg-stone-900">
              <div className="overflow-hidden rounded-[20px] bg-gradient-to-br from-amber-50 to-orange-100 dark:from-stone-800 dark:to-stone-800">
                <div className="relative">
                  <img src="/demo/mango.svg" alt="Mangos de temporada" className="aspect-[4/3] w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white shadow">-36%</span>
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-700 shadow backdrop-blur dark:bg-stone-900/90 dark:text-stone-200">Frutas</span>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                    <Store className="h-3.5 w-3.5" /> Frutería La Huerta <span>·</span> <MapPin className="h-3 w-3" /> Centro
                  </div>
                  <h3 className="mt-1 font-display text-lg font-black leading-tight">Mango Ataulfo de temporada · 2 kg</h3>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-2xl font-black">$45</span>
                        <span className="text-sm text-stone-400 line-through">$70</span>
                      </div>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">15 unidades disponibles</p>
                    </div>
                    <div className="rounded-xl border border-stone-200 bg-white p-1.5 dark:border-stone-700 dark:bg-stone-950">
                      <QRCodeSVG value={`${window.location.origin}/ofertas/mango-ataulfo`} size={52} level="M" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            </PulseMockup>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">Categorías</h2>
          <Link to="/ofertas" className="text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400">Ver todo</Link>
        </div>
        <div className="mt-4 flex gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-6">
          {CATEGORIES.map((cat) => {
            const Icon = categoryIcons[cat] ?? Package;
            return (
              <Link key={cat} to={`/ofertas?category=${encodeURIComponent(cat)}`} className="flex w-[72px] shrink-0 flex-col items-center gap-2 text-center sm:w-20">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-400 dark:ring-brand-500/20 sm:h-16 sm:w-16">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-[11px] font-medium leading-tight text-stone-600 dark:text-stone-300 sm:text-xs">{cat}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Live offers */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
          <motion.div variants={fadeUp} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="success" dot>Ofertas activas ahora</Badge>
              <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight">Lo que se está vendiendo <br /> cerca de ti.</h2>
            </div>
            <Link to="/ofertas">
              <Button variant="outline" className="gap-2">Explorar todas <ArrowRight className="h-4 w-4" /></Button>
            </Link>
          </motion.div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {live.loading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="surface overflow-hidden">
                    <Skeleton className="aspect-[4/3] rounded-none" />
                    <div className="space-y-2 p-4"><Skeleton className="h-3 w-1/2" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-6 w-1/3" /></div>
                  </div>
                ))
              : live.data?.items.map((offer) => <OfferCard key={offer.public_id} offer={offer} />)}
          </div>
        </motion.div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="border-y border-stone-200/70 bg-white py-20 dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
            <motion.div variants={fadeUp} className="max-w-2xl">
              <Badge variant="brand">Cómo funciona</Badge>
              <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight sm:text-4xl">Apartar una oferta es muy sencillo.</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">Sin instalar aplicaciones ni crear cuenta. Tú eliges, apartas y recoges.</p>
            </motion.div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <motion.div key={step.title} variants={fadeUp} className="rounded-2xl border border-stone-200 bg-stone-50/60 p-5 dark:border-stone-800 dark:bg-stone-950/40">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm dark:bg-stone-900 dark:text-brand-400">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-2xl font-black text-stone-200 dark:text-stone-800">0{index + 1}</span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-stone-500 dark:text-stone-400">{step.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
          <motion.div variants={fadeUp} className="max-w-2xl">
            <Badge variant="brand">Beneficios</Badge>
            <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight sm:text-4xl">¿Por qué usar baaUx?</h2>
          </motion.div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {benefits.map((item) => (
              <motion.div key={item.title} variants={fadeUp} className="surface p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500 dark:text-stone-400">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* FAQ */}
      <section className="border-t border-stone-200/70 bg-white py-20 dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <motion.div initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}>
            <Badge variant="brand">Preguntas frecuentes</Badge>
            <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight">Lo que suelen preguntar los clientes.</h2>
            <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">¿Tienes otra duda? Escríbenos a hola@baaux.app.</p>
          </motion.div>
          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                  <span className="font-display text-[15px] font-semibold text-stone-800 dark:text-stone-100">{faq.question}</span>
                  <Sparkles className="h-4 w-4 shrink-0 text-stone-400 transition group-open:rotate-45" />
                </summary>
                <p className="mt-2 pr-8 text-sm leading-relaxed text-stone-500 dark:text-stone-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Owner CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={fadeUp} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 to-stone-800 p-8 text-white sm:p-12 dark:from-stone-900 dark:to-stone-950">
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <div className="absolute -left-10 top-0 h-64 w-64 rounded-full bg-brand-500 blur-3xl" />
            <div className="absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-lime-500 blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-100">¿Tienes un comercio?</span>
            <h2 className="mt-4 font-display text-2xl font-black uppercase text-white sm:text-3xl">Lleva tu negocio a más personas.</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-300 sm:text-base">Publica tus ofertas, conecta con nuevos clientes y comienza a usar baaUx hoy mismo.</p>
            <div className="mt-7">
              <Link to="/comercios"><Button size="lg" className="w-full gap-2 bg-white text-brand-800 hover:bg-brand-50 sm:w-auto">Conoce baaUx para comercios <ArrowRight className="h-4 w-4" /></Button></Link>
            </div>
          </div>
        </motion.div>
      </section>
      </div>
    </>
  );
}
