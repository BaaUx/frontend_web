import { MobileHome } from "@/components/public/MobileHome";
import { Button } from "@/components/ui/Button";
import { useDocumentTitle } from "@/hooks/useApi";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Gift,
  MapPin,
  QrCode,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

const customerPoints = [
  "Explora las ofertas flash del día en Mérida.",
  "Aparta por 1 hora sin pagar en línea.",
  "Acumula puntos en los comercios que participan.",
];

const merchantPoints = [
  "Publica ofertas del día y mueve tu inventario.",
  "Valida apartados con QR o código en tienda.",
  "Fideliza clientes con puntos por comercio.",
];

const steps = [
  {
    icon: Clock3,
    title: "1. Aparta en segundos",
    description: "Elige tus productos y reserva. Tu apartado queda vigente 1 hora.",
  },
  {
    icon: QrCode,
    title: "2. Muestra tu código",
    description: "Presenta tu código o QR en la tienda para validar el apartado.",
  },
  {
    icon: Wallet,
    title: "3. Paga al recoger",
    description: "Paga directamente en tienda y suma puntos del comercio.",
  },
];

function RoleCardCustomer() {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-brand-200 bg-white p-6 shadow-soft ring-1 ring-brand-100 dark:border-brand-500/30 dark:bg-stone-900 dark:ring-brand-500/10 sm:p-7">
      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
        <ShoppingBasket className="h-3.5 w-3.5" /> Para clientes
      </span>
      <h2 className="mt-4 font-display text-2xl font-black tracking-tight text-stone-900 dark:text-white">
        Soy cliente
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
        Encuentra ofertas de hoy cerca de ti, aparta sin pagar en línea y recoge cuando te convenga.
      </p>
      <ul className="mt-5 space-y-2.5">
        {customerPoints.map((point) => (
          <li key={point} className="flex items-start gap-2 text-sm text-stone-700 dark:text-stone-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <Link to="/ofertas" className="block">
          <Button size="lg" className="w-full gap-2">
            Explorar ofertas de hoy <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
          <Link to="/cliente/login" className="font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400">
            Iniciar sesión
          </Link>
          <span className="text-stone-300 dark:text-stone-700">·</span>
          <Link to="/cliente/registro" className="font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400">
            Crear cuenta de cliente
          </Link>
        </div>
      </div>
    </article>
  );
}

function RoleCardMerchant() {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-stone-800 bg-stone-900 p-6 text-white shadow-soft dark:border-stone-700 dark:bg-stone-900 sm:p-7">
      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-200">
        <Store className="h-3.5 w-3.5" /> Para comercios
      </span>
      <h2 className="mt-4 font-display text-2xl font-black tracking-tight text-white">Soy comercio</h2>
      <p className="mt-2 text-sm leading-relaxed text-stone-300">
        Publica ofertas del día para mover merma e inventario, valida apartados con QR y fideliza a tus
        clientes.
      </p>
      <ul className="mt-5 space-y-2.5">
        {merchantPoints.map((point) => (
          <li key={point} className="flex items-start gap-2 text-sm text-stone-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <Link to="/login" className="block">
          <Button
            size="lg"
            variant="secondary"
            className="w-full gap-2 bg-white text-stone-900 hover:bg-stone-100 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-100"
          >
            Iniciar sesión comercio <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
          <Link to="/registro" className="font-semibold text-brand-300 hover:text-brand-200">
            Registrar mi negocio
          </Link>
          <span className="text-stone-600">·</span>
          <Link to="/comercios" className="font-medium text-stone-300 hover:text-white">
            Conocer baaUx
          </Link>
        </div>
      </div>
    </article>
  );
}

function DigitalPass() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white p-5 shadow-lift dark:border-stone-700 dark:bg-stone-900 sm:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-500/10 blur-2xl" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Pase baaUx</p>
            <p className="text-sm font-bold text-stone-900 dark:text-white">Apartado digital</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" /> Confirmado
        </span>
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Código de apartado</p>
          <p className="font-display text-2xl font-black tracking-[0.12em] text-stone-900 dark:text-white">
            BAA-842910
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
            <div>
              <dt className="font-medium text-stone-400">Vigencia</dt>
              <dd className="mt-0.5 font-semibold text-stone-800 dark:text-stone-200">1 hora</dd>
            </div>
            <div>
              <dt className="font-medium text-stone-400">Pago</dt>
              <dd className="mt-0.5 font-semibold text-stone-800 dark:text-stone-200">En tienda</dd>
            </div>
            <div>
              <dt className="font-medium text-stone-400">Estado</dt>
              <dd className="mt-0.5 font-semibold text-emerald-700 dark:text-emerald-400">Confirmado</dd>
            </div>
            <div>
              <dt className="font-medium text-stone-400">Retiro</dt>
              <dd className="mt-0.5 font-semibold text-stone-800 dark:text-stone-200">Hoy</dd>
            </div>
          </dl>
        </div>
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-stone-200 bg-stone-50 text-stone-800 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100">
          <QrCode className="h-16 w-16" strokeWidth={1.5} />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-1.5 border-t border-stone-200 pt-3 text-[11px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
        <MapPin className="h-3.5 w-3.5" /> Comercio local · Centro, Mérida
      </div>
    </div>
  );
}

export function LandingPage() {
  useDocumentTitle("Ofertas flash del día en Mérida · baaUx");

  return (
    <>
      <MobileHome />

      <div className="hidden md:block">
        <section id="inicio" className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand-50/80 via-white to-white dark:from-brand-500/5 dark:via-stone-950 dark:to-stone-950" />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-20 lg:pt-20">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur dark:border-brand-500/30 dark:bg-stone-900/80 dark:text-brand-300">
                <span className="h-2 w-2 rounded-full bg-brand-600" />
                Ofertas flash del mismo día · Mérida
              </span>
              <h1 className="mt-5 font-display text-4xl font-black leading-[1.05] tracking-[-0.03em] text-stone-900 dark:text-white sm:text-5xl lg:text-[56px]">
                Rescata lo bueno del día,
                <br />
                <span className="text-brand-600 dark:text-brand-400">sin pagar en línea.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-stone-400 sm:text-lg">
                baaUx conecta clientes y comercios locales: aparta por 1 hora, recoge en tienda y suma
                puntos por comercio.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-medium text-stone-500 dark:text-stone-400">
                <span className="flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Apartado por 1 hora
                </span>
                <span className="flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Pago en tienda
                </span>
                <span className="flex items-center gap-1.5">
                  <Gift className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Puntos por comercio
                </span>
              </div>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <RoleCardCustomer />
              <RoleCardMerchant />
            </div>
          </div>
        </section>

        <section
          id="como-funciona"
          className="border-y border-stone-200/70 bg-white py-16 dark:border-stone-800 dark:bg-stone-900/40 lg:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Cómo funciona
              </span>
              <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-stone-900 dark:text-white sm:text-4xl">
                Tres pasos. Cero pagos en línea.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
                Aparta en segundos, muestra tu pase digital en la tienda y paga al recoger.
              </p>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <ol className="grid gap-4">
                {steps.map((step) => (
                  <li
                    key={step.title}
                    className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-950/40"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm dark:bg-stone-900 dark:text-brand-400">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-stone-900 dark:text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <DigitalPass />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-stone-900 px-6 py-10 text-center text-white sm:px-10">
            <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">
              ¿Listo para rescatar lo bueno del día?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-stone-300">
              Explora ofertas cerca de ti o publica las de tu comercio en minutos.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/ofertas">
                <Button size="lg" className="w-full gap-2 sm:w-auto">
                  Ver ofertas de hoy <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/registro">
                <Button
                  size="lg"
                  className="w-full gap-2 bg-white text-stone-900 hover:bg-stone-100 sm:w-auto"
                >
                  Registrar mi negocio
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
