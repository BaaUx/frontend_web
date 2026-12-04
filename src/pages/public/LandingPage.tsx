import { MobileHome } from "@/components/public/MobileHome";
import { OfferCard } from "@/components/public/OfferCard";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { publicService } from "@/services/public.service";
import type { OfferPublic } from "@/types";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  PackageOpen,
  QrCode,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  Wallet,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  {
    number: "01",
    icon: Clock3,
    tint: "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400",
    title: "Aparta en segundos",
    description: "Reserva tu producto. El apartado queda vigente 1 hora.",
  },
  {
    number: "02",
    icon: QrCode,
    tint: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    title: "Muestra tu código",
    description: "Presenta tu pase o QR en el mostrador del comercio.",
  },
  {
    number: "03",
    icon: Wallet,
    tint: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
    title: "Paga al recoger",
    description: "Paga directo en tienda y suma puntos del negocio.",
  },
];

function LiveOffers({ loading, offers }: { loading: boolean; offers: OfferPublic[] }) {
  return (
    <div className="mt-8">
      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800"
            >
              <Skeleton className="aspect-[4/3] h-auto rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-6 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : offers.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {offers.map((offer) => (
            <OfferCard
              key={offer.public_id}
              offer={offer}
              className="ring-slate-900/5 shadow-xl shadow-slate-900/[0.04] transition-all duration-300 hover:-translate-y-1"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <PackageOpen className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            Aún no hay ofertas activas
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Vuelve en un momento o explora el catálogo completo para ver las próximas ofertas del día.
          </p>
          <Link to="/ofertas" className="mt-5 inline-block">
            <Button className="gap-2">
              Ver el catálogo <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export function LandingPage() {
  useDocumentTitle("Ofertas flash del día en Mérida · baaUx");
  const live = useApi(() => publicService.offers({ page_size: 6 }), []);
  const offers = live.data?.items ?? [];

  return (
    <>
      <MobileHome offers={offers} loading={live.loading} />

      <div className="hidden bg-[#F8FAFC] md:block dark:bg-slate-950">
        <section id="inicio" className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 dark:bg-[radial-gradient(#334155_1px,transparent_1px)]" />
          <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
          <div className="pointer-events-none absolute -right-32 top-24 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-500/10" />

          <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-14">
            <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
              <div className="flex flex-col gap-5 lg:col-span-7">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur dark:border-brand-500/30 dark:bg-slate-900/80 dark:text-brand-300">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
                    </span>
                    En vivo hoy · Mérida, Yucatán
                  </span>
                  <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.25rem]">
                    Rescata ofertas del día cerca de ti,{" "}
                    <span className="text-brand-600 dark:text-brand-400">apartadas en 1 clic.</span>
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
                    Ofertas flash del mismo día en Mérida: aparta por 1 hora, paga en tienda y suma puntos
                    por comercio.
                  </p>
                </div>

                <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-emerald-700 p-6 text-white shadow-lg shadow-brand-600/20 transition-all duration-300 hover:-translate-y-1 sm:p-7">
                  <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                  <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-emerald-300/20 blur-3xl" />
                  <div className="relative">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur">
                      <ShoppingBasket className="h-3.5 w-3.5" /> Soy cliente
                    </span>
                    <h2 className="mt-4 font-display text-2xl font-black tracking-tight sm:text-3xl">
                      Aparta hoy, paga en tienda.
                    </h2>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">
                      Explora lo que se vende hoy cerca de ti. Reserva por 1 hora, paga directo en el
                      mostrador y gana puntos en comercios participantes.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {[
                        { icon: Clock3, label: "Apartado 1 hora" },
                        { icon: Wallet, label: "Pago en tienda" },
                        { icon: Sparkles, label: "Puntos por comercio" },
                      ].map((item) => (
                        <span
                          key={item.label}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white"
                        >
                          <item.icon className="h-3.5 w-3.5" /> {item.label}
                        </span>
                      ))}
                    </div>
                    <Link to="/ofertas" className="mt-5 block">
                      <Button
                        size="lg"
                        className="w-full gap-2 rounded-2xl bg-white font-bold text-brand-700 shadow-sm hover:bg-brand-50 sm:w-auto"
                      >
                        Explorar ofertas de hoy <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <Link
                        to="/cliente/login"
                        className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                      >
                        Iniciar sesión cliente
                      </Link>
                      <span className="text-white/50">·</span>
                      <Link
                        to="/cliente/registro"
                        className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                      >
                        Crear cuenta gratis
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white ring-1 ring-white/10 shadow-xl shadow-slate-900/20 transition-all duration-300 hover:-translate-y-1">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/20 blur-2xl" />
                  <div className="relative">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      <Store className="h-3.5 w-3.5" /> Para negocios locales
                    </span>
                    <h2 className="mt-3 font-display text-xl font-black tracking-tight">
                      Vende tu inventario del día y evita merma
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      Publica ofertas flash, valida apartados con QR y fideliza a tus clientes.
                    </p>
                    <Link to="/login" className="mt-4 block">
                      <Button
                        size="md"
                        className="w-full gap-2 bg-emerald-500 font-bold text-slate-950 shadow-sm hover:bg-emerald-400"
                      >
                        Iniciar sesión comercio <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <Link to="/registro" className="font-semibold text-emerald-300 hover:text-emerald-200">
                        Registrar negocio
                      </Link>
                      <span className="text-slate-600">·</span>
                      <Link to="/comercios" className="font-medium text-slate-300 hover:text-white">
                        Conocer planes
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xl shadow-slate-900/[0.04] dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <QrCode className="h-4 w-4" /> Pase de apartado
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                      <Clock3 className="h-3.5 w-3.5" /> Vigencia: 59:59 min
                    </span>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Código de apartado
                      </p>
                      <p className="font-display text-2xl font-black tracking-[0.12em] text-slate-900 dark:text-white">
                        BAA-842910
                      </p>
                      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                        <div>
                          <dt className="font-medium text-slate-400">Estado</dt>
                          <dd className="mt-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                            Confirmado
                          </dd>
                        </div>
                        <div>
                          <dt className="font-medium text-slate-400">Retiro</dt>
                          <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">Hoy</dd>
                        </div>
                      </dl>
                    </div>
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                      <QrCode className="h-16 w-16" strokeWidth={1.5} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-dashed border-slate-200 pt-3 text-xs dark:border-slate-700">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                      <ShieldCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Pago en
                      mostrador
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-bold text-brand-700 dark:text-brand-400">
                      <Sparkles className="h-3.5 w-3.5" /> +25 pts
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
                <Zap className="h-3.5 w-3.5" /> En vivo
              </span>
              <h2 className="mt-3 font-display text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Disponibles para apartar ahora
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Válidas únicamente hoy hasta agotar unidades.
              </p>
            </div>
            <Link to="/ofertas">
              <Button variant="outline" className="w-full gap-2 sm:w-auto">
                Ver todas las ofertas <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <LiveOffers loading={live.loading} offers={offers} />
        </section>

        <section className="border-y border-slate-200/70 bg-white py-12 dark:border-slate-800 dark:bg-slate-900/40 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white dark:bg-white dark:text-slate-900">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Cómo funciona
                </span>
                <h2 className="mt-3 font-display text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  Así de simple
                </h2>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Sin pagos en línea. Sin filas. Sin merma.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="group rounded-3xl bg-white p-6 ring-1 ring-slate-900/5 shadow-xl shadow-slate-900/[0.04] transition-all duration-300 hover:-translate-y-1 dark:bg-slate-900 dark:ring-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${step.tint}`}>
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl font-black text-slate-200 transition group-hover:text-brand-200 dark:text-slate-800 dark:group-hover:text-brand-500/30">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
