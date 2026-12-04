import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { ReservationStatusBadge } from "@/components/ui/StatusBadge";
import { useApi, useDebounce, useDocumentTitle } from "@/hooks/useApi";
import { RESERVATION_TABS } from "@/lib/constants";
import { cn, errorMessage, money, pickupLabel, relativeTime } from "@/lib/utils";
import { reservationsService } from "@/services/reservations.service";
import type { Reservation } from "@/types";
import {
  CalendarCheck,
  Check,
  MessageCircle,
  PackageCheck,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

type Action = "confirmed" | "rejected" | "picked_up" | "cancelled";

const actionsByStatus: Record<string, Action[]> = {
  pending: ["confirmed", "rejected"],
  confirmed: ["picked_up", "cancelled"],
};

const actionCopy: Record<Action, { title: string; description: string; label: string; danger: boolean; success: string }> = {
  confirmed: {
    title: "¿Confirmar esta reserva?",
    description:
      "Las unidades quedan apartadas a nombre del cliente hasta que recoja. Puedes cancelarla después si no llega.",
    label: "Confirmar",
    danger: false,
    success: "Reserva confirmada",
  },
  rejected: {
    title: "¿Rechazar esta solicitud?",
    description:
      "Las unidades se liberan para otros clientes. El cliente verá el estado con su código de reserva.",
    label: "Rechazar",
    danger: true,
    success: "Solicitud rechazada",
  },
  picked_up: {
    title: "¿Registrar la recogida?",
    description:
      "Se descuenta el stock definitivamente y se suma el importe al valor recuperado. Confirma solo si el cliente ya pagó y se llevó el producto.",
    label: "Registrar recogida",
    danger: false,
    success: "Recogida registrada",
  },
  cancelled: {
    title: "¿Cancelar esta reserva?",
    description:
      "Las unidades vuelven a estar disponibles. Usa esta opción si el cliente no llegó o avisó que no podrá recoger.",
    label: "Cancelar reserva",
    danger: true,
    success: "Reserva cancelada",
  },
};

const iconByAction: Record<Action, typeof Check> = {
  confirmed: Check,
  rejected: XCircle,
  picked_up: PackageCheck,
  cancelled: X,
};

function amountDue(r: Reservation): number {
  const subtotal = r.subtotal_cents ?? r.offer.price_cents * r.quantity;
  return r.amount_due_cents ?? Math.max(subtotal - (r.redeem_discount_cents ?? 0), 0);
}

export function ReservationsPage() {
  useDocumentTitle("Reservas");
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<{ reservation: Reservation; action: Action } | null>(null);
  const [saving, setSaving] = useState(false);
  const [pickupCode, setPickupCode] = useState("");
  const [pickupResult, setPickupResult] = useState<Reservation[] | null>(null);
  const [pickupLoading, setPickupLoading] = useState(false);
  const [pickupConfirming, setPickupConfirming] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const debouncedSearch = useDebounce(search, 350);
  const query = useApi(
    () => reservationsService.list({ status, q: debouncedSearch, page, page_size: 10 }),
    [status, debouncedSearch, page],
  );

  const changeStatus = (value: string) => {
    setStatus(value);
    setPage(1);
    setSearchParams(value ? { status: value } : {}, { replace: true });
  };

  const stopScan = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  useEffect(() => () => stopScan(), []);

  const startScan = async () => {
    setScanError(null);
    const BD = (window as any).BarcodeDetector;
    if (!BD) { setScanError("Tu navegador no soporta escaneo QR por cámara. Usa el código manual."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setScanning(true);
      setTimeout(async () => {
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(() => null); }
        const detector = new BD({ formats: ["qr_code"] });
        const tick = async () => {
          if (!streamRef.current || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const val = codes?.[0]?.rawValue;
            if (val) {
              const code = String(val).trim().toUpperCase();
              setPickupCode(code);
              stopScan();
              setPickupLoading(true);
              try { const res = await reservationsService.lookup(code); setPickupResult(res); if (!res.length) toast.error("No encontramos ese apartado."); }
              catch (e) { toast.error(errorMessage(e)); }
              finally { setPickupLoading(false); }
              return;
            }
          } catch {}
          if (streamRef.current) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, 200);
    } catch (e: any) {
      setScanError(e?.name === "NotAllowedError" ? "Permiso de cámara denegado. Puedes ingresar el código manualmente." : "No se pudo abrir la cámara. Usa el código manual.");
      stopScan();
    }
  };

  const lookupPickup = async () => {
    const q = pickupCode.trim();
    if (!q) return;
    setPickupLoading(true);
    try {
      const res = await reservationsService.lookup(q);
      setPickupResult(res);
      if (res.length === 0) toast.error("No encontramos apartados con ese código o nombre.");
    } catch (e) { toast.error(errorMessage(e)); }
    finally { setPickupLoading(false); }
  };

  const confirmPickup = async (code: string) => {
    setPickupConfirming(code);
    try {
      await reservationsService.confirmPickupByCode(code);
      toast.success("Recogida confirmada");
      setPickupResult(null);
      setPickupCode("");
      query.reload();
    } catch (e) { toast.error(errorMessage(e)); }
    finally { setPickupConfirming(null); }
  };

  const runAction = async () => {
    if (!pending) return;
    setSaving(true);
    try {
      await reservationsService.updateStatus(pending.reservation.id, pending.action);
      toast.success(actionCopy[pending.action].success);
      setPending(null);
      query.reload();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Operación"
        title="Reservas"
        description="Confirma apartados, registra recogidas y libera unidades cuando un cliente no llega."
      />

      <div className="mt-6 space-y-4">
        <div className="surface p-4 sm:p-5">
          <h2 className="font-display text-base font-semibold">Validar recogida</h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Escanea el QR (como texto), escribe el código o busca por nombre/teléfono del cliente.</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Input value={pickupCode} onChange={(e) => setPickupCode(e.target.value.toUpperCase())} placeholder="BAA-XXXXXX o nombre del cliente" className="sm:max-w-sm" aria-label="Código o nombre para validar recogida" />
            <Button variant="outline" onClick={() => void lookupPickup()} loading={pickupLoading}>Buscar</Button>
            <Button variant="outline" onClick={() => scanning ? stopScan() : void startScan()}>{scanning ? "Detener cámara" : "Escanear QR"}</Button>
          </div>
          {scanError && <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{scanError}</p>}
          {scanning && (
            <div className="mt-3 overflow-hidden rounded-xl border border-stone-200 dark:border-stone-700">
              <video ref={videoRef} className="h-56 w-full bg-black object-cover" muted playsInline />
              <p className="p-2 text-center text-xs text-stone-500">Apunta la cámara al código QR del cliente.</p>
            </div>
          )}
          {pickupResult && pickupResult.length > 0 && (
            <div className="mt-4 space-y-2">
              {pickupResult.map((r) => {
                const canPickup = r.status === "confirmed" || r.status === "pending";
                return (
                  <div key={r.id} className="flex flex-col gap-3 rounded-xl border border-stone-200 p-3 dark:border-stone-700 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2"><p className="font-medium text-stone-900 dark:text-white">{r.customer_name}</p><ReservationStatusBadge status={r.status} /></div>
                      <p className="text-sm text-stone-600 dark:text-stone-300">{r.offer.title} · {r.quantity} ud. · {money(amountDue(r))}{(r.redeem_discount_cents ?? 0) > 0 ? ` (desc. −${money(r.redeem_discount_cents ?? 0)})` : ""}</p>
                      <p className="text-xs text-stone-500">Código: <span className="font-mono font-semibold">{r.public_code}</span> · Límite: {pickupLabel(r.expires_at ?? r.pickup_at)}</p>
                      {(r.points_redeemed ?? 0) > 0 && <p className="text-xs text-brand-700 dark:text-brand-400">Canjeó {r.points_redeemed} pts</p>}
                      {(r.status === "confirmed" || r.status === "pending") && <p className="text-xs text-emerald-700 dark:text-emerald-400">Al confirmar recogida se acreditan los puntos configurados.</p>}
                    </div>
                    <Button onClick={() => void confirmPickup(r.public_code)} disabled={!canPickup} loading={pickupConfirming === r.public_code} className="sm:shrink-0">
                      {r.status === "picked_up" ? "Ya recogido" : "Confirmar recogida"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="surface p-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por nombre, teléfono o código…"
                className="pl-10"
                aria-label="Buscar reservas"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {RESERVATION_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => changeStatus(tab.value)}
                  className={cn("chip", status === tab.value && "chip-active")}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {query.loading ? (
          <TableSkeleton rows={6} />
        ) : query.error ? (
          <div className="surface">
            <EmptyState
              icon={CalendarCheck}
              title="No pudimos cargar las reservas"
              description={query.error}
              action={
                <Button variant="outline" onClick={query.reload}>
                  Reintentar
                </Button>
              }
            />
          </div>
        ) : query.data && query.data.items.length > 0 ? (
          <>
            <div className="surface overflow-hidden">
              <table className="hidden w-full min-w-[860px] lg:table">
                <thead className="border-b border-stone-100 bg-stone-50/60 dark:border-stone-800 dark:bg-stone-800/40">
                  <tr>
                    <th className="table-th">Cliente</th>
                    <th className="table-th">Oferta</th>
                    <th className="table-th">Importe</th>
                    <th className="table-th">Recogida</th>
                    <th className="table-th">Estado</th>
                    <th className="table-th text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {query.data.items.map((reservation) => {
                    const actions = actionsByStatus[reservation.status] ?? [];
                    return (
                      <tr
                        key={reservation.id}
                        className="transition hover:bg-stone-50/70 dark:hover:bg-stone-800/30"
                      >
                        <td className="table-td">
                          <p className="font-medium text-stone-800 dark:text-stone-100">
                            {reservation.customer_name}
                          </p>
                          <p className="text-[11px] text-stone-400 dark:text-stone-500">
                            {reservation.customer_phone} · {reservation.public_code}
                          </p>
                          {reservation.notes && (
                            <p className="mt-0.5 line-clamp-1 max-w-[220px] text-[11px] italic text-stone-400 dark:text-stone-500">
                              “{reservation.notes}”
                            </p>
                          )}
                        </td>
                        <td className="table-td">
                          <p className="line-clamp-1 max-w-[220px] font-medium text-stone-700 dark:text-stone-200">
                            {reservation.offer.title}
                          </p>
                          <p className="text-[11px] text-stone-400 dark:text-stone-500">
                            {reservation.quantity} {reservation.quantity === 1 ? "unidad" : "unidades"}
                          </p>
                        </td>
                        <td className="table-td font-semibold text-stone-800 dark:text-stone-100">
                          {money(amountDue(reservation))}
                          {(reservation.redeem_discount_cents ?? 0) > 0 && (
                            <span className="block text-[11px] font-normal text-brand-700 dark:text-brand-400">
                              desc. −{money(reservation.redeem_discount_cents ?? 0)}
                            </span>
                          )}
                        </td>
                        <td className="table-td">
                          <p className="text-[13px] font-medium">{pickupLabel(reservation.pickup_at)}</p>
                          <p className="text-[11px] text-stone-400 dark:text-stone-500">
                            Solicitada {relativeTime(reservation.created_at)}
                          </p>
                        </td>
                        <td className="table-td">
                          <ReservationStatusBadge status={reservation.status} />
                        </td>
                        <td className="table-td">
                          <div className="flex items-center justify-end gap-1.5">
                            {actions.length === 0 ? (
                              <span className="text-[11px] text-stone-400 dark:text-stone-500">Sin acciones</span>
                            ) : (
                              actions.map((action) => {
                                const Icon = iconByAction[action];
                                return (
                                  <Button
                                    key={action}
                                    size="sm"
                                    variant={action === "confirmed" || action === "picked_up" ? "primary" : "outline"}
                                    className={cn(
                                      "gap-1.5",
                                      (action === "rejected" || action === "cancelled") &&
                                        "text-rose-600 hover:border-rose-200 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10",
                                    )}
                                    onClick={() => setPending({ reservation, action })}
                                  >
                                    <Icon className="h-3.5 w-3.5" />
                                    {actionCopy[action].label}
                                  </Button>
                                );
                              })
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="divide-y divide-stone-100 lg:hidden dark:divide-stone-800">
                {query.data.items.map((reservation) => {
                  const actions = actionsByStatus[reservation.status] ?? [];
                  return (
                    <div key={reservation.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                            {reservation.customer_name}
                          </p>
                          <p className="text-[11px] text-stone-400 dark:text-stone-500">
                            {reservation.customer_phone} · {reservation.public_code}
                          </p>
                        </div>
                        <ReservationStatusBadge status={reservation.status} />
                      </div>
                      <p className="mt-2 line-clamp-1 text-[13px] font-medium text-stone-700 dark:text-stone-200">
                        {reservation.offer.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                        {reservation.quantity} {reservation.quantity === 1 ? "unidad" : "unidades"} ·{" "}
                        {money(amountDue(reservation))}
                        {(reservation.redeem_discount_cents ?? 0) > 0 ? ` (desc. −${money(reservation.redeem_discount_cents ?? 0)})` : ""} ·{" "}
                        {pickupLabel(reservation.pickup_at)}
                      </p>
                      {reservation.notes && (
                        <p className="mt-1 text-[11px] italic text-stone-400 dark:text-stone-500">
                          “{reservation.notes}”
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {actions.map((action) => {
                          const Icon = iconByAction[action];
                          return (
                            <Button
                              key={action}
                              size="sm"
                              variant={action === "confirmed" || action === "picked_up" ? "primary" : "outline"}
                              className="gap-1.5"
                              onClick={() => setPending({ reservation, action })}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              {actionCopy[action].label}
                            </Button>
                          );
                        })}
                        <a
                          href={`https://wa.me/52${reservation.customer_phone.replace(/\D/g, "").slice(-10)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Button size="sm" variant="ghost" className="gap-1.5">
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </Button>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <Pagination
              page={query.data.page}
              pages={query.data.pages}
              total={query.data.total}
              pageSize={query.data.page_size}
              onPageChange={setPage}
            />
          </>
        ) : (
          <div className="surface">
            <EmptyState
              icon={CalendarCheck}
              title={status || search ? "Sin reservas con estos filtros" : "Todavía no hay reservas"}
              description={
                status || search
                  ? "Cambia el estado o limpia la búsqueda para ver todas tus reservas."
                  : "Comparte el enlace de una oferta por WhatsApp. Las solicitudes aparecerán aquí para que las confirmes."
              }
              action={
                status || search ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch("");
                      changeStatus("");
                    }}
                  >
                    Ver todas
                  </Button>
                ) : undefined
              }
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pending)}
        title={pending ? actionCopy[pending.action].title : ""}
        description={
          pending
            ? `${actionCopy[pending.action].description}\n\nCliente: ${pending.reservation.customer_name} · ${pending.reservation.quantity} ${pending.reservation.quantity === 1 ? "unidad" : "unidades"} de ${pending.reservation.offer.title}.`
            : ""
        }
        confirmLabel={pending ? actionCopy[pending.action].label : "Confirmar"}
        danger={pending ? actionCopy[pending.action].danger : false}
        loading={saving}
        onConfirm={runAction}
        onClose={() => setPending(null)}
      />
    </>
  );
}
