import { ReservationForm } from "@/components/public/ReservationForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LogoMark } from "@/components/ui/Logo";
import { Skeleton } from "@/components/ui/Skeleton";
import { SmartOfferImage } from "@/components/ui/SmartOfferImage";
import { OfferStatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useApi, useCountdown, useDocumentTitle } from "@/hooks/useApi";
import {
  closedScheduleNotice,
  formatBusinessHours,
  getBusinessHoursStatus,
} from "@/lib/business-hours";
import { IS_DEMO_MODE } from "@/lib/demo-mode";
import {
  absoluteOfferUrl,
  cn,
  discount,
  formatDateTime,
  mapsLink,
  money,
  resolveMediaUrl,
  whatsappLink,
} from "@/lib/utils";
import { publicService } from "@/services/public.service";
import { favorites } from "@/lib/favorites";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Copy,
  Heart,
  MapPin,
  MessageCircle,
  PackageX,
  Share2,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

export function OfferDetailPage() {
  const { publicId = "" } = useParams();
  const { business, loading: authLoading } = useAuth();
  // Espera a que la sesión termine de cargar para no consultar con `demo=false`
  // antes de saber si el comercio autenticado es demo.
  const offerQuery = useApi(
    () =>
      authLoading
        ? null
        : publicService.offer(publicId, { demo: IS_DEMO_MODE || Boolean(business?.is_demo) }),
    [publicId, authLoading, business?.is_demo],
  );
  const [fav, setFav] = useState(false);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    const sync = () => setFav(favorites.has(publicId));
    sync();
    window.addEventListener("baaux:favorites", sync);
    return () => window.removeEventListener("baaux:favorites", sync);
  }, [publicId]);
  useEffect(() => {
    if (!zoom) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoom(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [zoom]);
  const offer = offerQuery.data;
  const countdown = useCountdown(offer?.expires_at ?? new Date().toISOString());

  useDocumentTitle(offer ? offer.title : "Oferta");

  if (offerQuery.loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-4 w-40" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
            <Skeleton className="mt-5 h-8 w-3/4" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-5/6" />
          </div>
          <div className="surface h-80 p-5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="mt-4 h-11 w-full" />
            <Skeleton className="mt-3 h-11 w-full" />
            <Skeleton className="mt-3 h-11 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (offerQuery.error || !offer) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={PackageX}
          title="Esta oferta ya no está disponible"
          description="Es posible que ya se haya agotado o haya llegado a su hora de cierre."
          action={
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link to="/ofertas">
                <Button variant="outline" className="w-full sm:w-auto">
                  Explorar ofertas
                </Button>
              </Link>
              {business && (
                <Link to="/app/ofertas">
                  <Button className="w-full gap-1.5 sm:w-auto">
                    <Store className="h-4 w-4" /> Volver a mi panel
                  </Button>
                </Link>
              )}
            </div>
          }
        />
      </div>
    );
  }

  const off = discount(offer.price_cents, offer.original_price_cents);
  const shareUrl = absoluteOfferUrl(offer.public_id);
  const isLow = offer.available_units > 0 && offer.available_units <= 3;
  const isExpired = offer.status === "expired" || countdown.expired;
  const unavailable = isExpired || offer.status !== "active" || offer.available_units <= 0;
  const hours = getBusinessHoursStatus(offer.business.opens_at, offer.business.closes_at);
  const schedule = formatBusinessHours(offer.business.opens_at, offer.business.closes_at);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: offer.title,
          text: `${offer.title} en ${offer.business.name} por ${money(offer.price_cents)}`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Enlace copiado al portapapeles");
    } catch {
      // The user dismissed the share sheet; no action needed.
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-0 pb-6 sm:px-6 sm:py-6 lg:px-8 lg:py-10">
      <div className="hidden px-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-0">
        <Link to="/ofertas" className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition hover:text-stone-900 dark:text-stone-400 dark:hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Volver a ofertas
        </Link>
        <div className="flex items-center gap-2">
          <Badge variant="success" dot>Reserva con cuenta</Badge>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => favorites.toggle(publicId)} aria-label={fav ? "Quitar de favoritos" : "Guardar en favoritos"}>
            <Heart className={cn("h-4 w-4", fav && "fill-rose-500 text-rose-500")} />
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={share}><Share2 className="h-4 w-4" /> Compartir</Button>
        </div>
      </div>

      <div className="mt-0 grid gap-0 sm:mt-5 sm:gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div>
          <div className="relative overflow-hidden sm:rounded-3xl sm:border sm:border-stone-200 sm:shadow-soft sm:dark:border-stone-800">
            <button
              type="button"
              onClick={() => offer.image_url && setZoom(true)}
              className="block w-full cursor-zoom-in text-left"
              aria-label="Ampliar foto del producto"
            >
              <SmartOfferImage src={offer.image_url} alt={offer.title} />
            </button>
            <div className="absolute left-3 top-3 flex items-center gap-2 sm:hidden">
              <Link to="/ofertas" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm backdrop-blur dark:bg-stone-900/85 dark:text-stone-200" aria-label="Volver">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="absolute right-3 top-3 flex items-center gap-2">
              <button type="button" onClick={() => favorites.toggle(publicId)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm backdrop-blur dark:bg-stone-900/85 dark:text-stone-200 sm:hidden" aria-label={fav ? "Quitar de favoritos" : "Guardar en favoritos"}>
                <Heart className={cn("h-4 w-4", fav && "fill-rose-500 text-rose-500")} />
              </button>
              <button type="button" onClick={share} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm backdrop-blur dark:bg-stone-900/85 dark:text-stone-200 sm:hidden" aria-label="Compartir">
                <Share2 className="h-4 w-4" />
              </button>
              <div className="hidden sm:block"><OfferStatusBadge status={offer.status} /></div>
            </div>
            <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
              {off > 0 && <span className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-bold text-white shadow">-{off}% de descuento</span>}
              <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-700 shadow backdrop-blur dark:bg-stone-900/85 dark:text-stone-200">{offer.category}</span>
            </div>
          </div>

          <div className="mt-5 px-4 sm:mt-6 sm:px-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <Link
                to={`/tienda/${offer.business.slug}`}
                className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
              >
                <Store className="h-4 w-4" /> {offer.business.name}
              </Link>
              <span className="text-stone-300 dark:text-stone-700">·</span>
              <span className="inline-flex items-center gap-1.5 text-stone-500 dark:text-stone-400">
                <MapPin className="h-4 w-4" /> {offer.business.colony}, {offer.business.city}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-[38px]">
              {offer.title}
            </h1>

            {unavailable && (
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                <p className="text-sm font-semibold">{isExpired ? "Oferta vencida" : "Oferta agotada"}</p>
                <p className="mt-0.5 text-xs opacity-90">
                  {isExpired
                    ? "La oferta venció y ya no se puede apartar. Puedes explorar otras ofertas disponibles."
                    : "Ya no quedan unidades disponibles para apartar. Puedes explorar otras ofertas."}
                </p>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold tracking-tight text-brand-700 dark:text-brand-400">
                  {money(offer.price_cents)}
                </span>
                {offer.original_price_cents > offer.price_cents && (
                  <span className="text-lg text-stone-400 line-through dark:text-stone-500">
                    {money(offer.original_price_cents)}
                  </span>
                )}
              </div>
              <p className="pb-1 text-xs text-stone-500 dark:text-stone-400">por unidad / lote</p>
            </div>

            {offer.description && (
              <p className="mt-5 text-[15px] leading-relaxed text-stone-600 dark:text-stone-300">
                {offer.description}
              </p>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                <Clock3 className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                  Vigencia
                </p>
                <p className="mt-0.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
                  {countdown.expired ? "Vencida" : countdown.label}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                  Hasta {formatDateTime(offer.expires_at)}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                <PackageX className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                  Disponibles
                </p>
                <p
                  className={cn(
                    "mt-0.5 text-sm font-semibold",
                    isLow ? "text-amber-600 dark:text-amber-400" : "text-stone-800 dark:text-stone-100",
                  )}
                >
                  {offer.available_units} unidades
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                  {isLow ? "Quedan pocas" : "Stock actualizado"}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                <CalendarClock className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                  Recogida
                </p>
                <p className="mt-0.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
                  En tienda
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                  Pagas al recoger
                </p>
              </div>
            </div>

            {offer.pickup_note && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 p-4 text-sm text-brand-900 dark:border-brand-800 dark:bg-brand-500/10 dark:text-brand-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Indicaciones del comercio</p>
                  <p className="mt-0.5 text-[13px] opacity-90">{offer.pickup_note}</p>
                </div>
              </div>
            )}
          </div>

          <div className="surface mt-6 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                {offer.business.logo_url ? (
                  <img
                    src={resolveMediaUrl(offer.business.logo_url) ?? offer.business.logo_url}
                    alt=""
                    className="h-12 w-12 rounded-xl border border-stone-200 object-cover dark:border-stone-700"
                  />
                ) : (
                  <LogoMark className="h-12 w-12" />
                )}
                <div>
                  <h2 className="font-display text-base font-semibold">{offer.business.name}</h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {offer.business.address ?? "Dirección en tienda"} · {offer.business.colony}
                  </p>
                  {schedule && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
                      <Clock3 className="h-3.5 w-3.5" /> Horario: {schedule}
                      <span className={cn("font-semibold", hours.isOpen ? "text-brand-700 dark:text-brand-400" : "text-amber-700 dark:text-amber-400")}>
                        · {hours.isOpen ? "Abierto ahora" : "Cerrado ahora"}
                      </span>
                    </p>
                  )}
                  <Link
                    to={`/tienda/${offer.business.slug}`}
                    className="mt-1 inline-flex text-xs font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400"
                  >
                    Ver todas sus ofertas
                  </Link>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={mapsLink(offer.business.address, offer.business.colony)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <MapPin className="h-4 w-4" /> Cómo llegar
                  </Button>
                </a>
                {offer.business.whatsapp && (
                  <a
                    href={whatsappLink(
                      offer.business.whatsapp,
                      `Hola ${offer.business.name}, vi la oferta de "${offer.title}" en baaUx. ¿Sigue disponible?`,
                    )}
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
          </div>

          <div className="mt-4 flex flex-col gap-2 rounded-xl bg-stone-100/70 p-4 text-[11px] leading-relaxed text-stone-500 dark:bg-stone-900 dark:text-stone-400 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              El comercio es responsable de la calidad y vigencia del producto.
            </span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(shareUrl);
                toast.success("Enlace copiado");
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white"
            >
              <Copy className="h-3.5 w-3.5" /> Copiar enlace
            </button>
          </div>
        </div>

        <div className="px-4 sm:px-0 lg:sticky lg:top-24">
          {hours.hasSchedule && !hours.isOpen && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <p className="flex items-center gap-2 font-semibold">
                <Clock3 className="h-4 w-4" /> Comercio cerrado ahora
              </p>
              <p className="mt-1 text-[13px] leading-relaxed opacity-90">
                {closedScheduleNotice(offer.business.opens_at)}
              </p>
            </div>
          )}
          {unavailable ? (
            <div className="surface p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
                <PackageX className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold">
                {isExpired ? "Oferta vencida" : "Oferta agotada"}
              </h3>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                {isExpired
                  ? "Esta oferta ya venció y no acepta apartados. Explora otras ofertas activas."
                  : "Ya no quedan unidades disponibles para apartar. Explora otras ofertas activas."}
              </p>
              <Link to="/ofertas" className="mt-4 block">
                <Button variant="outline" className="w-full">
                  Ver otras ofertas
                </Button>
              </Link>
            </div>
          ) : (
            <ReservationForm offer={offer} />
          )}
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-stone-200 bg-white p-4 text-[11px] leading-relaxed text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
            <p>
              <span className="font-semibold text-stone-700 dark:text-stone-200">Reserva protegida.</span>{" "}
              La solicitud no es una venta confirmada hasta que el comercio la acepta. Puedes
              consultar el estado con tu código en cualquier momento.
            </p>
          </div>
        </div>
      </div>

      {zoom && offer.image_url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto de ${offer.title}`}
          onClick={() => setZoom(false)}
          className="fixed inset-0 z-[80] flex cursor-zoom-out items-center justify-center bg-stone-950/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setZoom(false)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Cerrar foto"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={resolveMediaUrl(offer.image_url) ?? offer.image_url}
            alt={offer.title}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
