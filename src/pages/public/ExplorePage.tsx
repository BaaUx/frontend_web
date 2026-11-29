import { OfferCard } from "@/components/public/OfferCard";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Select } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useApi, useDebounce, useDocumentTitle } from "@/hooks/useApi";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import { MapPin, PackageSearch, Search, X } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

export function ExplorePage() {
  useDocumentTitle("Explorar ofertas");
  const { customer } = useCustomerAuth();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [colony, setColony] = useState(searchParams.get("colony") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [page, setPage] = useState(1);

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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {customer && (
        <div className="mb-7 rounded-2xl bg-gradient-to-br from-brand-700 to-lime-600 px-5 py-6 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-100">Tu tienda</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">Hola, {customer.full_name.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-sm text-brand-50/90">Encuentra ofertas, filtra por zona y aparta con tu cuenta.</p>
        </div>
      )}
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-500/10 dark:text-brand-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
          </span>
          Ofertas verificadas por el comercio
        </div>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Buenas ofertas, cerca de tu colonia.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400 sm:text-[15px]">
          Apartar requiere una cuenta de cliente: para que no escribas tus datos cada vez. Paga al recoger en tienda. Cada oferta muestra su vigencia y las unidades realmente disponibles.
        </p>
      </div>

      <div className="surface mt-7 p-3 sm:p-4">
        <div className="grid gap-2.5 sm:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder="Busca mango, pan dulce, aguacate…"
              className="pl-10"
              aria-label="Buscar ofertas"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  resetPage();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Select
              value={colony}
              onChange={(event) => {
                setColony(event.target.value);
                resetPage();
              }}
              className="pl-10"
              aria-label="Filtrar por colonia"
            >
              <option value="">Todas las colonias</option>
              {(colonies.data ?? []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className={cn("chip", !category && "chip-active")}
            onClick={() => {
              setCategory("");
              resetPage();
            }}
          >
            Todo
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              className={cn("chip", category === item && "chip-active")}
              onClick={() => {
                setCategory(category === item ? "" : item);
                resetPage();
              }}
            >
              {item}
            </button>
          ))}
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
            >
              <X className="h-3 w-3" /> Limpiar filtros
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm text-stone-500 dark:text-stone-400">
          {offers.loading
            ? "Buscando ofertas…"
            : `${offers.data?.total ?? 0} ${offers.data?.total === 1 ? "oferta activa" : "ofertas activas"}`}
        </p>
        {offers.data && offers.data.total > 0 && (
          <p className="hidden items-center gap-1 text-xs text-stone-400 sm:flex">
            Ordenadas por las que vencen primero
          </p>
        )}
      </div>

      {offers.loading ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="surface overflow-hidden">
              <Skeleton className="aspect-[4/3] rounded-none" />
              <div className="space-y-2.5 p-4">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-4 w-4/5" />
                <div className="flex justify-between pt-2">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : offers.error ? (
        <div className="surface mt-4">
          <EmptyState
            icon={PackageSearch}
            title="No pudimos cargar las ofertas"
            description={offers.error}
            action={
              <Button variant="outline" onClick={offers.reload}>
                Reintentar
              </Button>
            }
          />
        </div>
      ) : offers.data && offers.data.items.length > 0 ? (
        <>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.data.items.map((offer) => (
              <OfferCard key={offer.public_id} offer={offer} />
            ))}
          </div>
          <Pagination
            className="mt-8"
            page={offers.data.page}
            pages={offers.data.pages}
            total={offers.data.total}
            pageSize={offers.data.page_size}
            onPageChange={setPage}
          />
        </>
      ) : (
        <div className="surface mt-4">
          <EmptyState
            icon={PackageSearch}
            title="Sin ofertas con estos filtros"
            description="Prueba con otra colonia, categoría o palabra. Las ofertas cambian todos los días."
            action={
              hasFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Ver todas las ofertas
                </Button>
              ) : (
                <p className="text-xs text-stone-400">
                  Vuelve más tarde o revisa la tienda de ejemplo.
                </p>
              )
            }
          />
        </div>
      )}
    </div>
  );
}
