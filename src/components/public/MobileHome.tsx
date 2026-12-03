import { OfferCard } from "@/components/public/OfferCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useApi } from "@/hooks/useApi";
import { CATEGORIES } from "@/lib/constants";
import { publicService } from "@/services/public.service";
import {
  Apple, ArrowRight, Carrot, ChevronRight, Clock3, Cookie, CupSoda, Milk, Package, ShoppingBasket, Sparkles, Store,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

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

const banners = [
  {
    image: "/banners/banner-fresh.jpg",
    eyebrow: "Ofertas cerca de ti",
    title: "Ahorra en productos\nfrescos y locales",
    text: "Aparta en la app, recoge en tienda y paga al recoger.",
    cta: "Explorar ofertas",
    to: "/ofertas",
  },
  {
    image: "/banners/banner-bakery.jpg",
    eyebrow: "Pan y antojitos del día",
    title: "Encuentra lo recién\nhecho en tu colonia",
    text: "Descubre ofertas de panaderías y comercios cercanos.",
    cta: "Ver panadería",
    to: "/ofertas?category=Panader%C3%ADa",
  },
  {
    image: "/banners/banner-local.jpg",
    eyebrow: "Apoya lo local",
    title: "Comercios de tu zona\ncon ofertas reales",
    text: "Reserva fácil y recoge cuando mejor te quede.",
    cta: "Ver comercios",
    to: "/ofertas",
  },
];

export function MobileHome() {
  const offers = useApi(() => publicService.offers({ page_size: 6 }), []);
  const [slide, setSlide] = useState(0);
  const timer = useRef<number | null>(null);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    timer.current = window.setInterval(() => setSlide((s) => (s + 1) % banners.length), 4500);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, []);

  const goTo = (i: number) => {
    setSlide(i);
    if (timer.current) { window.clearInterval(timer.current); timer.current = window.setInterval(() => setSlide((s) => (s + 1) % banners.length), 4500); }
  };

  const onTouchStart = (e: React.TouchEvent) => { touchStart.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStart.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(dx) > 40) goTo((slide + (dx < 0 ? 1 : -1) + banners.length) % banners.length);
    touchStart.current = null;
  };

  return (
    <div className="bg-stone-50 pb-4 dark:bg-stone-950">
      {/* Banner carousel */}
      <section className="px-4 pt-4">
        <div className="overflow-hidden rounded-[28px] shadow-sm" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${slide * 100}%)` }}>
            {banners.map((b, i) => (
              <div key={i} className="relative min-w-full">
                <img src={b.image} alt={b.title.replace("\n", " ")} className="h-[220px] w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/75 via-stone-950/45 to-stone-950/10" />
                <div className="absolute inset-0 flex flex-col justify-end p-5">
                  <p className="inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                    {b.eyebrow}
                  </p>
                  <h1 className="mt-2 whitespace-pre-line font-display text-2xl font-extrabold leading-tight text-white">
                    {b.title}
                  </h1>
                  <p className="mt-1.5 max-w-[260px] text-sm leading-relaxed text-white/85">{b.text}</p>
                  <Link
                    to={b.to}
                    className="mt-3 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition active:scale-[0.98]"
                  >
                    {b.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 flex justify-center gap-2">
          {banners.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir al banner ${i + 1}`}
              onClick={() => goTo(i)}
              className={`h-2.5 rounded-full transition-all ${slide === i ? "w-7 bg-brand-600" : "w-2.5 bg-stone-300 dark:bg-stone-700"}`}
            />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white">Categorías</h2>
          <Link to="/ofertas" className="inline-flex items-center gap-0.5 text-sm font-semibold text-brand-700 dark:text-brand-400">
            Ver todo <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((cat) => {
            const Icon = categoryIcons[cat] ?? Package;
            return (
              <Link
                key={cat}
                to={`/ofertas?category=${encodeURIComponent(cat)}`}
                className="flex w-[76px] shrink-0 flex-col items-center gap-2 rounded-2xl py-1"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-400 dark:ring-brand-500/20">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-[11px] font-medium leading-tight text-stone-600 dark:text-stone-300">{cat}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Highlights */}
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white">Destacados</h2>
          <Link to="/ofertas" className="inline-flex items-center gap-0.5 text-sm font-semibold text-brand-700 dark:text-brand-400">
            Ver todo <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Link to="/ofertas" className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-stone-200/70 transition active:scale-[0.99] dark:bg-stone-900 dark:ring-stone-800">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <Clock3 className="h-5 w-5" />
            </span>
            <p className="mt-3 font-display text-sm font-bold text-stone-900 dark:text-white">Por vencer</p>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">Aprovecha hoy</p>
          </Link>
          <Link to="/ofertas" className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-stone-200/70 transition active:scale-[0.99] dark:bg-stone-900 dark:ring-stone-800">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
              <Sparkles className="h-5 w-5" />
            </span>
            <p className="mt-3 font-display text-sm font-bold text-stone-900 dark:text-white">Nuevas ofertas</p>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">Recién publicadas</p>
          </Link>
        </div>
      </section>

      {/* Catalog */}
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white">Ofertas para ti</h2>
          <Link to="/ofertas" className="inline-flex items-center gap-0.5 text-sm font-semibold text-brand-700 dark:text-brand-400">
            Ver todo <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {offers.loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
                  <Skeleton className="aspect-[4/3] rounded-none" />
                  <div className="space-y-2 p-3">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                </div>
              ))
            : offers.data?.items.map((offer) => <OfferCard key={offer.public_id} offer={offer} />)}
        </div>
        {!offers.loading && offers.data && offers.data.items.length > 0 && (
          <Link
            to="/ofertas"
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-stone-200 bg-white text-sm font-semibold text-stone-700 transition active:scale-[0.99] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
          >
            Ver todas las ofertas <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </section>
    </div>
  );
}
