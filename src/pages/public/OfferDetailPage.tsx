import { ProductImage } from "@/components/public/ProductImage";
import { ReservationForm } from "@/components/public/ReservationForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LogoMark } from "@/components/ui/Logo";
import { Skeleton } from "@/components/ui/Skeleton";
import { OfferStatusBadge } from "@/components/ui/StatusBadge";
import { useApi, useCountdown, useDocumentTitle } from "@/hooks/useApi";
import {
  absoluteOfferUrl,
  cn,
  discount,
  formatDateTime,
  mapsLink,
  money,
  whatsappLink,
} from "@/lib/utils";
import { publicService } from "@/services/public.service";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Copy,
  MapPin,
  MessageCircle,
  PackageX,
  Share2,
  ShieldCheck,
  Store,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

export function OfferDetailPage() {
  const { publicId = "" } = useParams();
  const offerQuery = useApi(() => publicService.offer(publicId), [publicId]);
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
          description={
            offerQuery.error ??
            "El comercio la pausó, venció o la cerró. Puedes explorar otras ofertas activas."
          }
          action={
            <Link to="/ofertas">
              <Button variant="outline">Explorar ofertas</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const off = discount(offer.price_cents, offer.original_price_cents);
  const shareUrl = absoluteOfferUrl(offer.public_id);
  const isLow = offer.available_units > 0 && offer.available_units <= 3;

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
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/ofertas"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition hover:text-stone-900 dark:text-stone-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Volver a ofertas
        </Link>
        <div className="flex items-center gap-2">
          <Badge variant="success" dot>
            Reserva con cuenta
          </Badge>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={share}>
            <Share2 className="h-4 w-4" /> Compartir
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div>
          <div className="relative overflow-hidden rounded-3xl border border-stone-200 shadow-soft dark:border-stone-800">
            <ProductImage
              src={offer.image_url}
              alt={offer.title}
              className="aspect-[4/3] w-full"
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              {off > 0 && (
                <span className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-bold text-white shadow">
                  -{off}% de descuento
                </span>
              )}
              <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-700 shadow backdrop-blur dark:bg-stone-900/85 dark:text-stone-200">
                {offer.category}
              </span>
            </div>
            <div className="absolute right-4 top-4">
              <OfferStatusBadge status={offer.status} />
            </div>
          </div>

          <div className="mt-6">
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

            <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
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
                    src={offer.business.logo_url}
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

        <div className="lg:sticky lg:top-24">
          <ReservationForm offer={offer} />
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
    </div>
  );
}
