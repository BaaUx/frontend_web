import { AnimatedSpheres } from "@/components/public/AnimatedSpheres";
import { OfferCard } from "@/components/public/OfferCard";
import { PulseMockup } from "@/components/public/PulseMockup";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CommercialSection } from "@/components/public/CommercialSection";
import { LogoMark } from "@/components/ui/Logo";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Camera,
  CheckCircle2,
  Clock3,
  Link2,
  MapPin,
  Plus,
  QrCode,
  Share2,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const steps = [
  {
    icon: Camera,
    title: "Registra",
    description: "Foto, producto, precio y cuántas unidades tienes. Menos de un minuto.",
  },
  {
    icon: Link2,
    title: "Genera",
    description: "baaUx crea el flyer, el enlace único y el QR listo para compartir.",
  },
  {
    icon: Share2,
    title: "Comparte",
    description: "Manda el enlace por WhatsApp o publícalo en tus redes como siempre.",
  },
  {
    icon: ShoppingBasket,
    title: "Cierra",
    description: "Confirma apartados, registra la recogida y libera stock sin hojas de cálculo.",
  },
];

const problems = [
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
      "Sin registro de visitas, reservas y recogidas, cada promoción empieza otra vez desde cero.",
  },
];

const faqs = [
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

export function OwnerLandingPage() {
  useDocumentTitle("baaUx para comercios · publica ofertas flash");
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);
  const offers = useApi(() => publicService.offers({ page_size: 3 }), []);

  const goToPanel = () => navigate("/app");

  const tryDemo = async () => {
    if (isAuthenticated) {
      goToPanel();
      return;
    }
    setDemoLoading(true);
    try {
      await login({ email: "demo@baaux.app", password: "demo1234" });
      toast.success("Sesión demo iniciada");
      goToPanel();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setDemoLoading(false);
    }
  };

  const publicOfferUrl = `${window.location.origin}/ofertas/mango-ataulfo`;

  return (
    <div className="overflow-hidden" id="inicio">
      {/* Hero */}
      <section className="relative">
        <AnimatedSpheres />

        <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:px-8 lg:pb-28">
          <div className="animate-slide-up">
            <div className="mb-4">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-brand-700 dark:text-stone-400 dark:hover:text-brand-400"
              >
                ← Volver a ofertas para clientes
              </Link>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur dark:border-brand-800 dark:bg-stone-900/80 dark:text-brand-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
              </span>
              Piloto local en Mérida, Yucatán
            </div>

            <h1 className="mt-5 font-display text-[38px] font-black uppercase leading-[1.05] tracking-[-0.03em] text-stone-900 dark:text-white sm:text-[52px] lg:text-[58px]">
              Vende hoy lo que
              <br />
              mañana <span className="text-brand-600 dark:text-brand-400">pierde valor.</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-stone-600 dark:text-stone-400 sm:text-lg">
              baaUx convierte la merma en una oferta lista para compartir: flyer, enlace con QR y
              reservas para recoger en tienda. Todo desde el celular, en menos de un minuto.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link to={isAuthenticated ? "/app" : "/registro"}>
                <Button size="lg" className="w-full gap-2 sm:w-auto">
                  {isAuthenticated ? "Ir a mi panel" : "Crear mi primera oferta"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                className="w-full gap-2 sm:w-auto"
                onClick={tryDemo}
                loading={demoLoading}
              >
                <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Probar demo sin registro
              </Button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-stone-500 dark:text-stone-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" /> Sin comisiones por venta
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" /> Pago en tienda
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" /> Listo para tu celular
              </span>
            </div>
          </div>

          {/* Hero mockup */}
          <div className="mx-auto w-full max-w-[440px] animate-scale-in py-9 pb-16">
            <PulseMockup>
            <div data-pulse className="absolute -top-1 right-2 z-20 hidden rotate-6 rounded-2xl border border-white/60 bg-white/80 p-3 shadow-soft backdrop-blur dark:border-stone-700 dark:bg-stone-900/80 sm:block">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <BadgeCheck className="h-4 w-4" />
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
                  <Wallet className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-stone-400">Recuperado</p>
                  <p className="text-xs font-bold text-stone-800 dark:text-stone-100">$1,240 hoy</p>
                </div>
              </div>
            </div>

            <div data-pulse className="relative rounded-[28px] border border-stone-200/80 bg-white p-3 shadow-lift dark:border-stone-700 dark:bg-stone-900">
              <div className="overflow-hidden rounded-[20px] bg-gradient-to-br from-amber-50 to-orange-100 dark:from-stone-800 dark:to-stone-800">
                <div className="relative">
                  <img
                    src="/demo/mango.svg"
                    alt="Mangos de temporada"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                    -36%
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-700 shadow backdrop-blur dark:bg-stone-900/90 dark:text-stone-200">
                    Frutas
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                    <Store className="h-3.5 w-3.5" /> Frutería La Huerta
                    <span>·</span>
                    <MapPin className="h-3 w-3" /> Centro
                  </div>
                  <h3 className="mt-1 font-display text-lg font-black leading-tight">
                    Mango Ataulfo de temporada · 2 kg
                  </h3>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-2xl font-black">$45</span>
                        <span className="text-sm text-stone-400 line-through">$70</span>
                      </div>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">
                        15 unidades disponibles
                      </p>
                    </div>
                    <div className="rounded-xl border border-stone-200 bg-white p-1.5 dark:border-stone-700 dark:bg-stone-950">
                      <QRCodeSVG value={publicOfferUrl} size={52} level="M" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3 dark:bg-stone-800/60">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    Enlace único
                  </p>
                  <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
                    baaux.app/ofertas/mango
                  </p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <Share2 className="h-4 w-4" />
                </span>
              </div>
            </div>
            </PulseMockup>
          </div>
        </div>

        <div className="border-y border-stone-200/70 bg-white/60 dark:border-stone-800 dark:bg-stone-900/50">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-stone-200/70 px-4 dark:divide-stone-800 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { value: "< 1 min", label: "para publicar una oferta" },
              { value: "0%", label: "de comisión por venta" },
              { value: "QR + link", label: "listos para compartir" },
              { value: "100%", label: "recogida en tienda" },
            ].map((item) => (
              <div key={item.label} className="px-4 py-5 first:pl-0 last:pr-0 lg:px-6">
                <p className="font-display text-xl font-black text-stone-900 dark:text-white">
                  {item.value}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-stone-500 dark:text-stone-400">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Badge variant="brand">El problema</Badge>
          <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight sm:text-4xl">
            El problema no es vender.
            <br />
            Es vender <span className="text-brand-600 dark:text-brand-400">a tiempo.</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
            Los comercios de barrio pierden valor todos los días por una tarea que debería tomar
            segundos. Las alternativas actuales resuelven una parte, no el flujo completo.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {problems.map((item) => (
            <div key={item.title} className="surface p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
                <item.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="border-y border-stone-200/70 bg-white py-20 dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <Badge variant="brand">Flujo de 4 pasos</Badge>
              <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight sm:text-4xl">
                De la merma a la reserva,
                <br /> sin salir del mostrador.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-stone-500 dark:text-stone-400">
              Diseñado para un comerciante con poco tiempo y conocimientos técnicos limitados.
              Tus clientes no necesitan cuenta.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="relative rounded-2xl border border-stone-200 bg-stone-50/60 p-5 dark:border-stone-800 dark:bg-stone-950/40">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm dark:bg-stone-900 dark:text-brand-400">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-2xl font-black text-stone-200 dark:text-stone-800">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-stone-500 dark:text-stone-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live offers */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="success" dot>
              Ofertas activas ahora
            </Badge>
            <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight">
              Lo que se está vendiendo
              <br /> cerca de ti.
            </h2>
          </div>
          <Link to="/ofertas">
            <Button variant="outline" className="gap-2">
              Explorar todas <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {offers.loading
            ? Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="surface overflow-hidden">
                  <Skeleton className="aspect-[4/3] rounded-none" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-6 w-1/3" />
                  </div>
                </div>
              ))
            : offers.data?.items.map((offer) => <OfferCard key={offer.public_id} offer={offer} />)}
        </div>
        {offers.error && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            {offers.error}
          </p>
        )}
      </section>

      {/* Value split */}
      <section className="border-y border-stone-200/70 bg-white py-20 dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-brand-700 to-brand-900 p-8 text-white sm:p-10">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-100">
              Para el comercio
            </span>
            <h2 className="mt-5 font-display text-2xl font-black uppercase text-white sm:text-3xl">
              Recupera dinero que ya diste por perdido.
            </h2>
            <ul className="mt-6 space-y-3">
              {[
                "Publica ofertas en menos de un minuto, sin diseñador.",
                "Controla apartados, stock y vencimiento en un solo panel.",
                "Comparte flyer, QR y link por tus canales actuales.",
                "Mide visitas, reservas y valor realmente recuperado.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-brand-50/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/registro" className="mt-8 inline-block">
              <Button className="bg-white text-brand-800 hover:bg-brand-50">
                Empezar gratis <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-stone-50 p-8 dark:border-stone-800 dark:bg-stone-950/60 sm:p-10">
            <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
              Para el cliente
            </span>
            <h2 className="mt-5 font-display text-2xl font-black uppercase sm:text-3xl">
              Buenos precios, a la vuelta de la esquina.
            </h2>
            <ul className="mt-6 space-y-3">
              {[
                "Ofertas reales de comercios de tu colonia.",
                "Aparta en un clic con tu cuenta, sin pagar en línea.",
                "Recoge y paga directamente en la tienda.",
                "Apoya a los negocios locales con tu compra.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-stone-600 dark:text-stone-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/ofertas" className="mt-8 inline-block">
              <Button variant="outline" className="gap-2">
                Ver ofertas cerca <MapPin className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Owner CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 to-stone-800 p-8 text-white sm:p-12 dark:from-stone-900 dark:to-stone-950">
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <div className="absolute -left-10 top-0 h-64 w-64 rounded-full bg-brand-500 blur-3xl" />
            <div className="absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-lime-500 blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-100">
              ¿Tienes un comercio?
            </span>
            <h2 className="mt-4 font-display text-2xl font-black uppercase text-white sm:text-3xl">
              Publica tus ofertas y recupera lo que se pierde.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-300 sm:text-base">
              baaUx es para comercios locales: flyer, QR y enlace listos en un minuto. Sin comisiones
              por venta y sin cobros en línea.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link to="/registro">
                <Button size="lg" className="w-full gap-2 bg-white text-brand-800 hover:bg-brand-50 sm:w-auto">
                  <Zap className="h-4 w-4" /> Crear cuenta de comercio
                </Button>
              </Link>
              <Link to="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full gap-2 border-white/20 bg-white/10 text-white hover:border-white/30 hover:bg-white/15 sm:w-auto"
                >
                  Ya tengo cuenta
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CommercialSection />

      {/* FAQ */}
      <section className="border-t border-stone-200/70 bg-white py-20 dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <Badge variant="brand">Preguntas frecuentes</Badge>
            <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight">
              Lo que suelen preguntar antes de empezar.
            </h2>
            <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">
              ¿Tienes otra duda? Escríbenos a hola@baaux.app y te respondemos con gusto.
            </p>
          </div>
          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                  <span className="font-display text-[15px] font-semibold text-stone-800 dark:text-stone-100">
                    {faq.question}
                  </span>
                  <Plus className="h-4 w-4 shrink-0 text-stone-400 transition group-open:rotate-45" />
                </summary>
                <p className="mt-2 pr-8 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="border-t border-stone-200/70 bg-white py-20 dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge variant="brand">Contacto</Badge>
            <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-tight sm:text-4xl">
              Hablemos de tu comercio.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
              Escríbenos y te ayudamos a publicar tus primeras ofertas en minutos.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="surface p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Correo</p>
              <p className="mt-1 font-display text-base font-bold text-stone-900 dark:text-white">hola@baaux.app</p>
            </div>
            <div className="surface p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Ubicación</p>
              <p className="mt-1 font-display text-base font-bold text-stone-900 dark:text-white">Mérida, Yucatán</p>
            </div>
            <div className="surface p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Horario</p>
              <p className="mt-1 font-display text-base font-bold text-stone-900 dark:text-white">Lun–Sáb · 9:00–19:00</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-stone-900 px-6 py-12 text-center dark:bg-stone-900 sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-brand-500 blur-3xl" />
            <div className="absolute -right-10 bottom-0 h-72 w-72 rounded-full bg-lime-500 blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-2xl">
            <LogoMark className="mx-auto h-12 w-12" />
            <h2 className="mt-5 font-display text-3xl font-black uppercase text-white sm:text-4xl">
              Encuentra tu próxima oferta hoy.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-300 sm:text-base">
              Explora ofertas de comercios cercanos y aparta lo que necesitas hoy.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link to="/ofertas">
                <Button size="lg" className="w-full gap-2 sm:w-auto">
                  <Zap className="h-4 w-4" /> Explorar ofertas
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                onClick={tryDemo}
                loading={demoLoading}
                className="w-full border-white/20 bg-white/10 text-white hover:border-white/30 hover:bg-white/15 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 sm:w-auto"
              >
                <Sparkles className="h-4 w-4" /> Ver panel demo
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-[11px] text-stone-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Datos separados por comercio
              </span>
              <span className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5" /> Métricas de valor recuperado
              </span>
              <span className="flex items-center gap-1.5">
                <QrCode className="h-3.5 w-3.5" /> Link y QR automáticos
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
