import { OfferCard } from "@/components/public/OfferCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Select } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useApi, useDebounce, useDocumentTitle } from "@/hooks/useApi";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import { MapPin, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

export function ExplorePage() {
  useDocumentTitle("Explorar ofertas");
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [colony, setColony] = useState(searchParams.get("colony") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useDebounce(search, 350);
  const colonies = useApi(() => publicService.colonies(), []);
  const offers = useApi(
    () =>
      publicService.offers({
        q: debouncedSearch,
        colony,
        category,
        page,
        page_size: 12,
      }),
    [debouncedSearch, colony, category, page],
  );

  const resetPage = () => setPage(1);
  const hasFilters = Boolean(debouncedSearch || colony || category);

  const clearFilters = () => {
    setSearch("");
    setColony("");
    setCategory("");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-5 sm:px-6 sm:py-10 lg:px-8">
      {/* Mobile compact header - fixed */}
      <div className="sticky top-0 z-30 -mx-4 mb-4 flex h-14 items-center gap-2 border-b border-stone-200/60 bg-white/95 px-4 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/95 sm:hidden">
        <div className="w-10 -ml-2" />
        <h1 className="flex-1 text-center font-display text-lg font-bold tracking-tight">Explorar</h1>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className={cn("flex h-12 w-12 -mr-2 items-center justify-center rounded-full transition", showFilters || colony ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400" : "text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800")}
          aria-label="Filtros"
        >
          <SlidersHorizontal className="h-5 w-5" />
        </button>
      </div>

      <div className="hidden max-w-2xl sm:block">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-500/10 dark:text-brand-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
          </span>
          Ofertas verificadas por el comercio
        </div>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Buenas ofertas, cerca de tu colonia.</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400 sm:text-[15px]">Apartar requiere una cuenta de cliente. Paga al recoger en tienda. Cada oferta muestra su vigencia y unidades disponibles.</p>
      </div>

      <div className="mt-0 sm:mt-7">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={search}
            onChange={(event) => { setSearch(event.target.value); resetPage(); }}
            placeholder="Busca mango, pan dulce, aguacate…"
            className="h-12 rounded-full pl-11 pr-10"
            aria-label="Buscar ofertas"
          />
          {search && (
            <button type="button" onClick={() => { setSearch(""); resetPage(); }} className="absolute right-4 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200" aria-label="Limpiar búsqueda">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className={cn("mt-3", !showFilters && "hidden sm:block")}>
          <div className="relative sm:max-w-xs">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Select value={colony} onChange={(event) => { setColony(event.target.value); resetPage(); }} className="pl-10" aria-label="Filtrar por colonia">
              <option value="">Todas las colonias</option>
              {(colonies.data ?? []).map((item) => <option key={item} value={item}>{item}</option>)}
            </Select>
          </div>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button type="button" className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-medium transition", !category ? "bg-brand-600 text-white shadow-sm" : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700")} onClick={() => { setCategory(""); resetPage(); }}>
            Todo
          </button>
          {CATEGORIES.map((item) => (
            <button key={item} type="button" className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-medium transition", category === item ? "bg-brand-600 text-white shadow-sm" : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700")} onClick={() => { setCategory(category === item ? "" : item); resetPage(); }}>
              {item}
            </button>
          ))}
        </div>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-800 dark:hover:text-stone-200">
            <X className="h-3 w-3" /> Limpiar filtros
          </button>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl bg-gradient-to-r from-brand-700 to-brand-600 p-4 text-white sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-100">Ofertas del día</p>
        <p className="mt-1 font-display text-base font-bold sm:text-lg">Aprovecha antes de que se agoten</p>
        <p className="mt-0.5 text-xs text-brand-50/90">Aparta con tu cuenta y paga al recoger en tienda.</p>
      </div>

      <div className="mt-5 flex items-center justify-between">
        {offers.loading && <p className="text-sm text-stone-500 dark:text-stone-400">Buscando ofertas...</p>}
        {offers.data && offers.data.total > 0 && <p className="hidden items-center gap-1 text-xs text-stone-400 sm:flex">Ordenadas por las que vencen primero</p>}
      </div>

      {offers.loading ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="surface overflow-hidden">
              <Skeleton className="aspect-[4/3] rounded-none" />
              <div className="space-y-2 p-3 sm:p-4">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-5 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : offers.error ? (
        <div className="surface mt-4">
          <EmptyState icon={PackageSearch} title="No pudimos cargar las ofertas" description={offers.error} action={<Button variant="outline" onClick={offers.reload}>Reintentar</Button>} />
        </div>
      ) : offers.data && offers.data.items.length > 0 ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {offers.data.items.map((offer) => <OfferCard key={offer.public_id} offer={offer} />)}
          </div>
          <Pagination className="mt-8" page={offers.data.page} pages={offers.data.pages} total={offers.data.total} pageSize={offers.data.page_size} onPageChange={setPage} />
        </>
      ) : (
        <div className="surface mt-4">
          <EmptyState
            icon={PackageSearch}
            title="Sin ofertas con estos filtros"
            description="Prueba con otra colonia, categoría o palabra. Las ofertas cambian todos los días."
            action={hasFilters ? <Button variant="outline" onClick={clearFilters}>Ver todas las ofertas</Button> : <p className="text-xs text-stone-400">Vuelve más tarde o revisa la tienda de ejemplo.</p>}
          />
        </div>
      )}
    </div>
  );
}
