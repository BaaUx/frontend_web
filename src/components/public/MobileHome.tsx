import { OfferCard } from "@/components/public/OfferCard";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { OfferPublic } from "@/types";
import {
  ArrowRight,
  ChevronRight,
  Clock3,
  PackageOpen,
  ShoppingBasket,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

export function MobileHome({ offers, loading }: { offers: OfferPublic[]; loading: boolean }) {
  return (
    <div className="bg-[#F8FAFC] pb-24 dark:bg-slate-950 md:hidden">
      <section className="relative overflow-hidden px-4 pt-5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:18px_18px] opacity-40 dark:bg-[radial-gradient(#334155_1px,transparent_1px)]" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1 text-[11px] font-semibold text-brand-800 shadow-sm backdrop-blur dark:border-brand-500/30 dark:bg-slate-900/80 dark:text-brand-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
            </span>
            En vivo hoy · Mérida
          </span>
          <h1 className="mt-3 font-display text-[26px] font-extrabold leading-[1.1] tracking-tight text-slate-900 dark:text-white">
            Ofertas del día en Mérida
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Aparta por 1 hora, paga en tienda y suma puntos.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link
              to="/cliente/login"
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-emerald-700 p-4 text-white shadow-lg shadow-brand-600/20 transition active:scale-[0.99]"
            >
              <span className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10 blur-xl" />
              <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <ShoppingBasket className="h-5 w-5" />
              </span>
              <p className="relative mt-3 font-display text-base font-black">Soy cliente</p>
              <p className="relative mt-0.5 flex items-center gap-1 text-[11px] font-medium text-white/85">
                Entrar / Registrarme <ChevronRight className="h-3 w-3" />
              </p>
            </Link>

            <Link
              to="/login"
              className="group relative overflow-hidden rounded-3xl bg-slate-900 p-4 text-white shadow-lg shadow-slate-900/20 ring-1 ring-white/10 transition active:scale-[0.99] dark:bg-slate-900"
            >
              <span className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-emerald-500/20 blur-xl" />
              <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
                <Store className="h-5 w-5 text-emerald-300" />
              </span>
              <p className="relative mt-3 font-display text-base font-black">Soy comercio</p>
              <p className="relative mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-300">
                Panel de negocio <ChevronRight className="h-3 w-3" />
              </p>
            </Link>
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-3 text-[11px] font-semibold">
            <Link to="/cliente/registro" className="text-brand-700 dark:text-brand-400">
              Crear cuenta
            </Link>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <Link to="/registro" className="text-slate-600 dark:text-slate-300">
              Registrar negocio
            </Link>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <Link to="/comercios" className="text-slate-600 dark:text-slate-300">
              Planes
            </Link>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Apartado 1 h
            </span>
            <span className="flex items-center gap-1">
              <Wallet className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Pago en tienda
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Puntos
            </span>
          </div>
        </div>
      </section>

      <section className="px-4 pt-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-black tracking-tight text-slate-900 dark:text-white">
              Ofertas de hoy
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Válidas hasta agotar unidades.
            </p>
          </div>
          <Link
            to="/ofertas"
            className="inline-flex shrink-0 items-center gap-0.5 text-sm font-semibold text-brand-700 dark:text-brand-400"
          >
            Ver todas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800"
              >
                <Skeleton className="aspect-[4/3] h-auto rounded-none" />
                <div className="space-y-2 p-3">
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : offers.length > 0 ? (
          <>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {offers.map((offer) => (
                <OfferCard
                  key={offer.public_id}
                  offer={offer}
                  className="ring-slate-900/5 shadow-lg shadow-slate-900/[0.04] transition-all duration-300 active:scale-[0.99]"
                />
              ))}
            </div>
            <Link to="/ofertas" className="mt-4 block">
              <Button variant="outline" className="w-full gap-2 rounded-2xl">
                Ver todas las ofertas <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </>
        ) : (
          <div className="mt-3 rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
              <PackageOpen className="h-6 w-6" />
            </span>
            <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
              Aún no hay ofertas activas
            </h3>
            <p className="mx-auto mt-1 max-w-[240px] text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Vuelve en un momento o explora el catálogo completo.
            </p>
            <Link to="/ofertas" className="mt-4 inline-block">
              <Button size="sm" className="gap-1.5 rounded-2xl">
                Ver catálogo <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
