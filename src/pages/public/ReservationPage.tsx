import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { ReservationStatusBadge } from "@/components/ui/StatusBadge";
import { useApi, useCountdown, useDocumentTitle } from "@/hooks/useApi";
import {
  closedScheduleNotice,
  formatBusinessHours,
  getBusinessHoursStatus,
  PICKUP_TOLERANCE_TEXT,
  RESERVATION_RULES,
} from "@/lib/business-hours";
import { formatDateTime, mapsLink, money, resolveMediaUrl, whatsappLink } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  MapPin,
  MessageCircle,
  PackageSearch,
  Search,
  Store,
  XCircle,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const statusSteps = [
  { key: "confirmed", label: "Apartado confirmado", description: "Tu unidad quedó reservada." },
  { key: "picked_up", label: "Recogida", description: "Entrega confirmada en tienda." },
];

export function ReservationPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [lookup, setLookup] = useState("");
  const query = useApi(
    () => (code ? publicService.reservation(code) : Promise.resolve(null)),
    [code],
  );
  const reservation = query.data;

  useDocumentTitle(code ? `Reserva ${code}` : "Consultar reserva");

  // Hooks must run in the same order on every render: they live here, before
  // any early return, so the loading/error branches never change the hook count.
  const deadline = reservation?.expires_at ?? reservation?.pickup_at ?? null;
  const deadlineCountdown = useCountdown(deadline);

  const onLookup = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = lookup.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/reserva/${encodeURIComponent(cleaned)}`);
  };

  if (!code) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <Search className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold">Consulta tu reserva</h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Escribe el código que recibiste al solicitar tu apartado.
          </p>
        </div>
        <form onSubmit={onLookup} className="surface mt-6 space-y-4 p-5">
          <Field label="Código de reserva" htmlFor="code" hint="Ejemplo: BAA-7K2M9P">
            <Input
              id="code"
              value={lookup}
              onChange={(event) => setLookup(event.target.value.toUpperCase())}
              placeholder="BAA-XXXXXX"
              className="text-center font-display text-lg font-bold tracking-[0.14em]"
              autoFocus
            />
          </Field>
          <Button type="submit" className="w-full" size="lg">
            Buscar reserva
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-stone-400">
          ¿Aún no tienes una?{" "}
          <Link to="/ofertas" className="link-subtle">
            Explora las ofertas activas
          </Link>
        </p>
      </div>
    );
  }

  if (query.loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="surface space-y-4 p-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  const deadlineAction = (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Link to="/mi-cuenta?tab=pedidos">
        <Button className="w-full">Volver a mis pedidos</Button>
      </Link>
      <Link to="/reserva">
        <Button variant="outline" className="w-full">
          Buscar otro código
        </Button>
      </Link>
    </div>
  );

  if (query.error || !reservation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={PackageSearch}
          title="No encontramos esa reserva"
          description={query.error ?? "Revisa el código o consulta con el comercio."}
          action={deadlineAction}
        />
      </div>
    );
  }

  const activeIndex = statusSteps.findIndex((step) => step.key === reservation.status);
  const failed = ["rejected", "cancelled", "expired"].includes(reservation.status);
  const subtotal = reservation.subtotal_cents ?? reservation.offer.price_cents * reservation.quantity;
  const discount = reservation.redeem_discount_cents ?? 0;
  const total = reservation.amount_due_cents ?? Math.max(subtotal - discount, 0);
  const hours = getBusinessHoursStatus(reservation.business.opens_at, reservation.business.closes_at);
  const schedule = formatBusinessHours(reservation.business.opens_at, reservation.business.closes_at);
  const deadlineMs = deadline ? new Date(deadline).getTime() : Number.NaN;
  const hasDeadline = Number.isFinite(deadlineMs);
  const withinTolerance =
    !hasDeadline ||
    Date.now() <= deadlineMs + RESERVATION_RULES.pickupToleranceMinutes * 60_000;
  const showQr =
    reservation.status === "confirmed" || (reservation.status === "expired" && withinTolerance);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 sm:px-6 sm:py-10 lg:py-12">
      <div className="sticky top-0 z-30 -mx-4 mb-4 flex h-14 items-center gap-2 border-b border-stone-200/60 bg-white/95 px-4 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/95 sm:hidden">
        <Link
          to="/mi-cuenta?tab=pedidos"
          className="flex h-12 w-12 -ml-2 items-center justify-center rounded-full text-stone-700 transition hover:bg-stone-100 active:bg-stone-200 dark:text-stone-200 dark:hover:bg-stone-800"
          aria-label="Volver a mis pedidos"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="flex-1 font-display text-lg font-bold tracking-tight">Detalle del pedido</h1>
        <div className="w-10" />
      </div>
      <Link
        to="/mi-cuenta?tab=pedidos"
        className="mb-4 hidden h-11 w-11 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100 active:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800 sm:inline-flex"
        aria-label="Volver a mis pedidos"
      >
        <ArrowLeft className="h-5 w-5" />
      </Link>
<div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
            Estado de tu apartado
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Reserva {reservation.public_code}
          </h1>
        </div>
        <ReservationStatusBadge status={reservation.status} />
      </div>

      {hours.hasSchedule && !hours.isOpen && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <Clock3 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">El comercio está cerrado ahora</p>
            <p className="mt-0.5 text-xs leading-relaxed opacity-90">
              {closedScheduleNotice(reservation.business.opens_at)}
            </p>
          </div>
        </div>
      )}

      <div className="surface mt-6 overflow-hidden">
        {failed ? (
          <div className="flex items-start gap-3 border-b border-stone-100 bg-rose-50 p-5 dark:border-stone-800 dark:bg-rose-500/10">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-rose-900 dark:text-rose-200">
                {reservation.status === "expired"
                  ? "El apartado venció"
                  : reservation.status === "rejected"
                    ? "El comercio no pudo confirmar tu apartado"
                    : "El apartado fue cancelado"}
              </h2>
              <p className="mt-1 text-sm text-rose-700/80 dark:text-rose-300/80">
                Se terminó el tiempo de recogida. Si la oferta sigue vigente, la unidad puede volver a estar disponible.
              </p>
            </div>
          </div>
        ) : (
          <div className="border-b border-stone-100 p-5 dark:border-stone-800">
            <div className="grid gap-4 sm:grid-cols-3">
              {statusSteps.map((step, index) => {
                const done = activeIndex >= index;
                const current = activeIndex === index;
                return (
                  <div key={step.key} className="flex gap-3 sm:block">
                    <div className="flex items-center gap-2 sm:flex-col sm:items-start">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          done
                            ? "bg-brand-600 text-white"
                            : "bg-stone-100 text-stone-400 dark:bg-stone-800 dark:text-stone-500"
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                      </span>
                      {index < statusSteps.length - 1 && (
                        <span
                          className={`hidden h-0.5 flex-1 sm:mt-3 sm:block ${
                            done ? "bg-brand-500" : "bg-stone-200 dark:bg-stone-800"
                          }`}
                        />
                      )}
                      <div className="sm:mt-2">
                        <p
                          className={`text-[13px] font-semibold ${
                            current ? "text-brand-700 dark:text-brand-400" : "text-stone-700 dark:text-stone-300"
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {showQr && (
          <div className="border-b border-stone-100 p-5 text-center dark:border-stone-800">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700 dark:text-brand-400">
              Muestra este código al comercio
            </p>
            <div className="mt-3 flex justify-center">
              <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
                <QRCodeSVG value={reservation.public_code} size={192} level="M" />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="font-display text-2xl font-extrabold tracking-[0.18em] text-stone-900 dark:text-white">
                {reservation.public_code}
              </span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(reservation.public_code);
                  toast.success("Código copiado");
                }}
                className="rounded p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                aria-label="Copiar código"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
            {reservation.status === "expired" && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <Clock3 className="h-3.5 w-3.5" />
                Dentro de los {RESERVATION_RULES.pickupToleranceMinutes} min de tolerancia: aún puedes recogerlo.
              </p>
            )}
          </div>
        )}

        <div className="p-5">
          <div className="flex items-start gap-3">
            <img
              src={resolveMediaUrl(reservation.offer.image_url) ?? "/favicon.svg"}
              alt=""
              className="h-16 w-16 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <Link
                to={`/ofertas/${reservation.offer.public_id}`}
                className="font-display text-[15px] font-semibold hover:text-brand-700 dark:hover:text-brand-400"
              >
                {reservation.offer.title}
              </Link>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                {reservation.quantity} × {money(reservation.offer.price_cents)}
              </p>
              {discount > 0 && (
                <p className="mt-0.5 text-xs font-medium text-brand-700 dark:text-brand-400">
                  Descuento por puntos: −{money(discount)}
                </p>
              )}
              <p className="mt-1 text-sm font-bold">{money(total)} a pagar en tienda</p>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 rounded-xl bg-stone-50 p-4 text-sm dark:bg-stone-800/50 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                Límite de recogida
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-medium text-stone-800 dark:text-stone-100">
                <Clock3 className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                {formatDateTime(deadline)}
              </dd>
              <dd className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                {failed
                  ? "Apartado finalizado"
                  : !deadline
                    ? "Sin fecha límite registrada"
                    : deadlineCountdown.expired
                      ? "Tiempo vencido"
                      : `Te quedan ${deadlineCountdown.label}`}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                Comercio
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-medium text-stone-800 dark:text-stone-100">
                <Store className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                {reservation.business.name}
              </dd>
              <dd className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                {reservation.business.address ?? reservation.business.colony}
              </dd>
              {schedule && (
                <dd className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-stone-400">
                  <Clock3 className="h-3.5 w-3.5" /> Horario: {schedule} ·{" "}
                  <span className={hours.isOpen ? "font-semibold text-brand-700 dark:text-brand-400" : "font-semibold text-amber-700 dark:text-amber-400"}>
                    {hours.isOpen ? "Abierto ahora" : "Cerrado ahora"}
                  </span>
                </dd>
              )}
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                A nombre de
              </dt>
              <dd className="mt-1 font-medium text-stone-800 dark:text-stone-100">
                {reservation.customer_name}
              </dd>
              <dd className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                {reservation.quantity} {reservation.quantity === 1 ? "unidad" : "unidades"} · Apartado pendiente de confirmar
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                Código
              </dt>
              <dd className="mt-1 flex items-center gap-2 font-display text-base font-bold tracking-[0.1em] text-stone-800 dark:text-stone-100">
                {reservation.public_code}
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(reservation.public_code);
                    toast.success("Código copiado");
                  }}
                  className="rounded p-1 text-stone-400 hover:bg-stone-200 hover:text-stone-700 dark:hover:bg-stone-700"
                  aria-label="Copiar código"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </dd>
            </div>
          </dl>

          {reservation.notes && (
            <p className="mt-4 rounded-xl border border-stone-200 p-3 text-xs text-stone-500 dark:border-stone-700 dark:text-stone-400">
              <span className="font-semibold text-stone-700 dark:text-stone-200">Tu nota: </span>
              {reservation.notes}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <a
              href={mapsLink(reservation.business.address, reservation.business.colony)}
              target="_blank"
              rel="noreferrer"
              className="flex-1"
            >
              <Button variant="outline" className="w-full gap-2">
                <MapPin className="h-4 w-4" /> Cómo llegar
              </Button>
            </a>
            {reservation.business.whatsapp && (
              <a
                href={whatsappLink(
                  reservation.business.whatsapp,
                  `Hola ${reservation.business.name}, tengo la reserva ${reservation.public_code} de "${reservation.offer.title}".`,
                )}
                target="_blank"
                rel="noreferrer"
                className="flex-1"
              >
                <Button variant="outline" className="w-full gap-2 text-emerald-700 dark:text-emerald-400">
                  <MessageCircle className="h-4 w-4" /> Contactar comercio
                </Button>
              </a>
            )}
            <Link to={`/tienda/${reservation.business.slug}`} className="flex-1">
              <Button variant="ghost" className="w-full gap-1.5">
                Ver tienda <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-xs text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400 sm:flex-row">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-brand-600" />
          Muestra este código al comercio al recoger.
        </span>
        <Link to="/reserva" className="font-semibold text-brand-700 dark:text-brand-400">
          Consultar otra reserva
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-center text-[11px] text-stone-400">
        <Badge variant="muted">Pago en tienda</Badge>
        <span>·</span>
        <span>{PICKUP_TOLERANCE_TEXT}</span>
      </div>
    </div>
  );
}
