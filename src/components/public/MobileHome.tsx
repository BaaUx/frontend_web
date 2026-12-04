import { Button } from "@/components/ui/Button";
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
  "Ofertas flash de hoy en Mérida.",
  "Aparta 1 hora sin pagar en línea.",
  "Suma puntos por comercio.",
];

const merchantPoints = [
  "Publica ofertas del día.",
  "Valida apartados con QR.",
  "Fideliza a tus clientes.",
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
    description: "Paga en tienda y suma puntos del comercio.",
  },
];

export function MobileHome() {
  return (
    <div className="md:hidden">
      <section id="inicio" className="relative overflow-hidden bg-gradient-to-b from-brand-50/80 to-white pb-8 dark:from-brand-500/5 dark:to-stone-950">
        <div className="px-4 pt-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-brand-800 shadow-sm backdrop-blur dark:border-brand-500/30 dark:bg-stone-900/80 dark:text-brand-300">
              <span className="h-2 w-2 rounded-full bg-brand-600" />
              Ofertas flash del mismo día · Mérida
            </span>
            <h1 className="mt-4 font-display text-3xl font-black leading-[1.08] tracking-[-0.03em] text-stone-900 dark:text-white">
              Rescata lo bueno del día,
              <br />
              <span className="text-brand-600 dark:text-brand-400">sin pagar en línea.</span>
            </h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              Aparta por 1 hora, recoge en tienda y suma puntos por comercio.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">
              <span className="flex items-center gap-1">
                <Clock3 className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Apartado 1 h
              </span>
              <span className="flex items-center gap-1">
                <Wallet className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Pago en tienda
              </span>
              <span className="flex items-center gap-1">
                <Gift className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Puntos
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <article className="rounded-3xl border border-brand-200 bg-white p-5 shadow-soft ring-1 ring-brand-100 dark:border-brand-500/30 dark:bg-stone-900 dark:ring-brand-500/10">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
                <ShoppingBasket className="h-3.5 w-3.5" /> Para clientes
              </span>
              <h2 className="mt-3 font-display text-xl font-black tracking-tight text-stone-900 dark:text-white">
                Soy cliente
              </h2>
              <ul className="mt-3 space-y-2">
                {customerPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm text-stone-700 dark:text-stone-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link to="/ofertas" className="mt-4 block">
                <Button size="md" className="w-full gap-2">
                  Explorar ofertas de hoy <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
                <Link to="/cliente/login" className="font-semibold text-brand-700 dark:text-brand-400">
                  Iniciar sesión
                </Link>
                <span className="text-stone-300 dark:text-stone-700">·</span>
                <Link to="/cliente/registro" className="font-semibold text-brand-700 dark:text-brand-400">
                  Crear cuenta
                </Link>
              </div>
            </article>

            <article className="rounded-3xl bg-stone-900 p-5 text-white shadow-soft dark:bg-stone-900">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-200">
                <Store className="h-3.5 w-3.5" /> Para comercios
              </span>
              <h2 className="mt-3 font-display text-xl font-black tracking-tight text-white">Soy comercio</h2>
              <ul className="mt-3 space-y-2">
                {merchantPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm text-stone-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link to="/login" className="mt-4 block">
                <Button
                  size="md"
                  variant="secondary"
                  className="w-full gap-2 bg-white text-stone-900 hover:bg-stone-100 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-100"
                >
                  Iniciar sesión comercio <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
                <Link to="/registro" className="font-semibold text-brand-300">
                  Registrar mi negocio
                </Link>
                <span className="text-stone-600">·</span>
                <Link to="/comercios" className="font-medium text-stone-300">
                  Conocer baaUx
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="border-y border-stone-200/70 bg-white py-8 dark:border-stone-800 dark:bg-stone-900/40">
        <div className="px-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Cómo funciona
          </span>
          <h2 className="mt-3 font-display text-2xl font-black tracking-tight text-stone-900 dark:text-white">
            Tres pasos. Cero pagos en línea.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
            Aparta en segundos, muestra tu pase en la tienda y paga al recoger.
          </p>

          <ol className="mt-4 space-y-3">
            {steps.map((step) => (
              <li
                key={step.title}
                className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50/60 p-3.5 dark:border-stone-800 dark:bg-stone-950/40"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm dark:bg-stone-900 dark:text-brand-400">
                  <step.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-stone-900 dark:text-white">{step.title}</h3>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-stone-500 dark:text-stone-400">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-5 rounded-3xl border border-stone-200 bg-white p-4 shadow-lift dark:border-stone-700 dark:bg-stone-900">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-stone-400">Pase baaUx</p>
                  <p className="text-xs font-bold text-stone-900 dark:text-white">Apartado digital</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> Confirmado
              </span>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-stone-400">Código de apartado</p>
                <p className="font-display text-xl font-black tracking-[0.1em] text-stone-900 dark:text-white">
                  BAA-842910
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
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
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-stone-200 bg-stone-50 text-stone-800 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100">
                <QrCode className="h-14 w-14" strokeWidth={1.5} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1.5 border-t border-stone-200 pt-2.5 text-[10px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
              <MapPin className="h-3 w-3" /> Comercio local · Centro, Mérida
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 py-8">
        <div className="rounded-3xl bg-stone-900 px-5 py-8 text-center text-white">
          <h2 className="font-display text-xl font-black tracking-tight">¿Listo para rescatar lo bueno del día?</h2>
          <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-stone-300">
            Explora ofertas cerca de ti o publica las de tu comercio.
          </p>
          <div className="mt-4 space-y-2">
            <Link to="/ofertas" className="block">
              <Button size="md" className="w-full gap-2">
                Ver ofertas de hoy <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/registro" className="block">
              <Button size="md" className="w-full gap-2 bg-white text-stone-900 hover:bg-stone-100">
                Registrar mi negocio
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
