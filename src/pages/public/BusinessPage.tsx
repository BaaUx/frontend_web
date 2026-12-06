import { OfferCard } from "@/components/public/OfferCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LogoMark } from "@/components/ui/Logo";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import {
  closedScheduleNotice,
  formatBusinessHours,
  getBusinessHoursStatus,
  RESERVATION_RULES_TEXT,
} from "@/lib/business-hours";
import { mapsLink, whatsappLink } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import { Clock3, MapPin, MessageCircle, PackageSearch, ShieldCheck, Store } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";

export function BusinessPage() {
  const { slug = "" } = useParams();
  const [page, setPage] = useState(1);
  const query = useApi(() => publicService.business(slug, page), [slug, page]);
  const business = query.data?.business;
  const hours = getBusinessHoursStatus(business?.opens_at, business?.closes_at);
  const schedule = formatBusinessHours(business?.opens_at, business?.closes_at);

  useDocumentTitle(business?.name ?? "Comercio");

  if (query.loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="surface flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <Skeleton className="h-20 w-20 rounded-2xl" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="surface overflow-hidden">
              <Skeleton className="aspect-[4/3] rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-6 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (query.error || !business) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={Store}
          title="No encontramos este comercio"
          description={query.error ?? "El enlace puede estar mal escrito o el comercio ya no está activo."}
          action={
            <Link to="/ofertas">
              <Button variant="outline">Explorar ofertas</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="surface overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-brand-700 via-brand-600 to-lime-600 sm:h-28" />
        <div className="px-5 pb-6 sm:px-7">
          <div className="flex items-end justify-between gap-4">
            <div className="-mt-10 flex items-end">
              {business.logo_url ? (
                <img
                  src={business.logo_url}
                  alt=""
                  className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-sm dark:border-stone-900"
                />
              ) : (
                <div className="rounded-2xl border-4 border-white shadow-sm dark:border-stone-900">
                  <LogoMark className="h-20 w-20 rounded-xl" />
                </div>
              )}
            </div>
            <div className="flex flex-wrap justify-end gap-2 pb-1">
              <a href={mapsLink(business.address, business.colony)} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <MapPin className="h-4 w-4" /> Cómo llegar
                </Button>
              </a>
              {business.whatsapp && (
                <a
                  href={whatsappLink(business.whatsapp, `Hola ${business.name}, te vi en baaUx.`)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="outline" size="sm" className="gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </Button>
                </a>
              )}
            </div>
          </div>

          <div className="mt-3">
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {business.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <Badge variant="brand">{business.name.includes("Abarrotes") ? "Abarrotes" : "Frutería"}</Badge>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {business.colony}, {business.city}
              </span>
              {schedule && (
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" /> {schedule}
                  <span className={hours.isOpen ? "font-semibold text-brand-700 dark:text-brand-400" : "font-semibold text-amber-700 dark:text-amber-400"}>
                    · {hours.isOpen ? "Abierto ahora" : "Cerrado ahora"}
                  </span>
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            {business.description && (
              <p className="max-w-2xl leading-relaxed text-stone-600 dark:text-stone-300">
                {business.description}
              </p>
            )}
            <div className="text-xs text-stone-500 dark:text-stone-400 sm:text-right">
              {business.address && <p>{business.address}</p>}
              <p>
                {business.city}, {business.state}
              </p>
              {business.phone && <p>Tel. {business.phone}</p>}
            </div>
          </div>
        </div>
      </div>

      {hours.hasSchedule && !hours.isOpen && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <Clock3 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Este comercio está cerrado ahora</p>
            <p className="mt-0.5 text-xs leading-relaxed opacity-90">
              {closedScheduleNotice(business.opens_at)}
            </p>
          </div>
        </div>
      )}

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/60 p-4 text-[11px] leading-relaxed text-brand-900 dark:border-brand-800 dark:bg-brand-500/10 dark:text-brand-200">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <span className="font-semibold">Topes del apartado:</span> {RESERVATION_RULES_TEXT}
        </p>
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">Ofertas activas</h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            {query.data?.offers.total ?? 0} ofertas para apartar y recoger en tienda.
          </p>
        </div>
        <Link to="/ofertas" className="text-sm font-semibold text-brand-700 dark:text-brand-400">
          Ver todas
        </Link>
      </div>

      {query.data && query.data.offers.items.length > 0 ? (
        <>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {query.data.offers.items.map((offer) => (
              <OfferCard key={offer.public_id} offer={offer} />
            ))}
          </div>
          <Pagination
            className="mt-8"
            page={query.data.offers.page}
            pages={query.data.offers.pages}
            total={query.data.offers.total}
            pageSize={query.data.offers.page_size}
            onPageChange={setPage}
          />
        </>
      ) : (
        <div className="surface mt-4">
          <EmptyState
            icon={PackageSearch}
            title="Sin ofertas activas por ahora"
            description="Este comercio no tiene ofertas vigentes. Vuelve pronto o explora otras tiendas cercanas."
            action={
              <Link to="/ofertas">
                <Button variant="outline">Explorar ofertas</Button>
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}
