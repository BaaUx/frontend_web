import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReservationStatusBadge } from "@/components/ui/StatusBadge";
import { useDocumentTitle } from "@/hooks/useApi";
import { RESERVATION_RULES } from "@/lib/business-hours";
import { errorMessage, money, pickupLabel, resolveMediaUrl } from "@/lib/utils";
import { reservationsService } from "@/services/reservations.service";
import type { Reservation } from "@/types";
import { Camera, CheckCircle2, Clock3, PackageCheck, Search, ShieldCheck, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

function useNowTick(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return now;
}

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}h ${m}m ${s}s`;
}

function remainingLabel(expiresAt: string | null | undefined, now: number) {
  if (!expiresAt) return "Sin límite";
  const deadline = new Date(expiresAt).getTime();
  if (Number.isNaN(deadline)) return "Sin límite";
  const diff = deadline - now;
  if (diff > 0) return formatDuration(diff);
  const grace = deadline + RESERVATION_RULES.pickupToleranceMinutes * 60_000 - now;
  if (grace > 0) return `Tolerancia ${formatDuration(grace)}`;
  return "Vencido";
}

export function ValidatePage() {
  useDocumentTitle("Validar recogida");
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [results, setResults] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<Reservation | null>(null);
  const [success, setSuccess] = useState<Reservation | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const now = useNowTick(
    results.some(
      (r) => r.status === "pending" || r.status === "confirmed" || r.status === "expired",
    ),
  );

  const stopScan = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  const doLookup = async (q: string) => {
    const term = q.trim();
    if (!term) return;
    setLoading(true);
    setSuccess(null);
    try {
      const data = await reservationsService.lookup(term);
      setResults(data);
      if (data.length === 0) toast.info("No encontramos apartados con ese dato.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) void doLookup(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
              setQuery(code);
              stopScan();
              await doLookup(code);
              return;
            }
          } catch {}
          if (streamRef.current) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, 200);
    } catch (e: any) {
      setScanError(e?.name === "NotAllowedError" ? "Permiso de cámara denegado. Ingresa el código manualmente." : "No se pudo abrir la cámara. Usa el código manual.");
      stopScan();
    }
  };

  const confirmPickup = async (r: Reservation) => {
    setConfirming(r.public_code);
    try {
      const updated = await reservationsService.confirmPickupByCode(r.public_code);
      setResults((prev) => prev.map((x) => (x.public_code === updated.public_code ? updated : x)));
      setSuccess(updated);
      setConfirmTarget(null);
      toast.success("Entrega confirmada correctamente.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setConfirming(null);
    }
  };

  const selected = confirmTarget;
  const selectedSubtotal = selected
    ? (selected.subtotal_cents ?? selected.offer.price_cents * selected.quantity)
    : 0;
  const selectedDiscount = selected?.redeem_discount_cents ?? 0;
  const selectedAmount = selected
    ? (selected.amount_due_cents ?? Math.max(selectedSubtotal - selectedDiscount, 0))
    : 0;

  return (
    <>
      <PageHeader eyebrow="Mostrador" title="Validar recogida" description="Escanea el QR, ingresa el código o busca por nombre/teléfono. Verifica los datos antes de confirmar la entrega." />

      <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader><CardTitle>Buscar apartado</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input value={query} onChange={(e) => setQuery(e.target.value.toUpperCase())} placeholder="BAA-XXXXXX o nombre/teléfono" onKeyDown={(e) => { if (e.key === "Enter") void doLookup(query); }} />
              <Button onClick={() => void doLookup(query)} loading={loading} className="gap-1.5"><Search className="h-4 w-4" /> Buscar</Button>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-1.5" onClick={() => scanning ? stopScan() : void startScan()}><Camera className="h-4 w-4" /> {scanning ? "Detener cámara" : "Escanear QR"}</Button>
            </div>
            {scanError && <p className="text-sm text-rose-600 dark:text-rose-400">{scanError}</p>}
            {scanning && (
              <div className="overflow-hidden rounded-xl border border-stone-200 bg-black dark:border-stone-700">
                <video ref={videoRef} autoPlay playsInline muted className="h-56 w-full object-cover" />
                <p className="p-2 text-center text-xs text-stone-400">Apunta la cámara al código QR del cliente.</p>
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">La validación final se hace en backend: estado, comercio, vencimiento e idempotencia.</p>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {success && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="font-semibold text-emerald-900 dark:text-emerald-200">Entrega confirmada correctamente</p>
                  <p className="text-sm text-emerald-800/80 dark:text-emerald-300/80">El apartado {success.public_code} fue marcado como recogido{(success.points_awarded ?? 0) > 0 ? ` y se acreditaron ${success.points_awarded} puntos.` : "."}</p>
                </div>
              </div>
            </div>
          )}

          <Card>
            <CardHeader><CardTitle>Resultados</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {results.length === 0 ? (
                <EmptyState icon={Search} title="Sin resultados" description="Busca por código, nombre o teléfono para validar una recogida." />
              ) : results.map((r) => {
                const deadline = r.expires_at ?? r.pickup_at;
                const deadlineMs = deadline ? new Date(deadline).getTime() : Number.NaN;
                const hasDeadline = Number.isFinite(deadlineMs);
                const toleranceMs = RESERVATION_RULES.pickupToleranceMinutes * 60_000;
                const withinTolerance = !hasDeadline || now <= deadlineMs + toleranceMs;
                const pastTolerance = hasDeadline && now > deadlineMs + toleranceMs;
                const canPickup =
                  (r.status === "pending" || r.status === "confirmed" || r.status === "expired") &&
                  withinTolerance;
                const showExpired =
                  r.status !== "picked_up" &&
                  r.status !== "cancelled" &&
                  r.status !== "rejected" &&
                  pastTolerance;
                const inTolerance = r.status === "expired" && !pastTolerance;
                const subtotal = r.subtotal_cents ?? r.offer.price_cents * r.quantity;
                const discount = r.redeem_discount_cents ?? 0;
                const amountDue = r.amount_due_cents ?? Math.max(subtotal - discount, 0);
                return (
                  <div key={r.id} className="rounded-xl border border-stone-200 p-4 dark:border-stone-700">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <img src={resolveMediaUrl(r.offer.image_url) ?? "/placeholder-offer.svg"} alt="" className="h-24 w-24 rounded-xl object-cover bg-stone-100 dark:bg-stone-800" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">{r.public_code}</p>
                            <h3 className="font-display text-base font-bold text-stone-900 dark:text-white">{r.offer.title}</h3>
                            <p className="text-sm text-stone-500 dark:text-stone-400">{r.customer_name} · {r.customer_phone}</p>
                          </div>
                          <ReservationStatusBadge status={showExpired ? "expired" : r.status} />
                        </div>
                        <dl className="mt-3 grid gap-2 text-xs text-stone-600 dark:text-stone-400 sm:grid-cols-2">
                          <div><dt className="font-medium text-stone-500">Cantidad</dt><dd>{r.quantity} ud. · {money(amountDue)}{discount > 0 ? ` (desc. −${money(discount)})` : ""}</dd></div>
                          <div><dt className="font-medium text-stone-500">Apartado</dt><dd>{new Date(r.created_at).toLocaleString("es-MX")}</dd></div>
                          <div><dt className="font-medium text-stone-500">Límite recogida</dt><dd>{pickupLabel(deadline)}</dd></div>
                          <div><dt className="font-medium text-stone-500">Tiempo restante</dt><dd className={showExpired ? "text-rose-600" : "text-amber-600 dark:text-amber-400"}><Clock3 className="mr-1 inline h-3.5 w-3.5" />{remainingLabel(deadline, now)}</dd></div>
                          <div><dt className="font-medium text-stone-500">Puntos a recibir</dt><dd>{(r.points_awarded ?? 0) > 0 ? `${r.points_awarded} acreditados` : "Según configuración de la oferta"}</dd></div>
                          <div><dt className="font-medium text-stone-500">Canje aplicado</dt><dd>{(r.points_redeemed ?? 0) > 0 ? `${r.points_redeemed} pts` : "Ninguno"}</dd></div>
                        </dl>
                        {r.status === "picked_up" && <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" /> Producto recogido</p>}
                        {r.status === "cancelled" && <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"><XCircle className="h-3.5 w-3.5" /> Apartado cancelado</p>}
                        {showExpired && <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"><XCircle className="h-3.5 w-3.5" /> Apartado vencido</p>}
                        {inTolerance && <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400"><Clock3 className="h-3.5 w-3.5" /> Dentro de los {RESERVATION_RULES.pickupToleranceMinutes} min de tolerancia: aún puedes confirmar la entrega.</p>}
                        {canPickup && (
                          <>
                            <div className="mt-4 rounded-xl border-2 border-amber-500 bg-amber-50 p-3 text-amber-950 dark:border-amber-400/70 dark:bg-amber-500/15 dark:text-amber-100">
                              <p className="font-display text-sm font-extrabold tracking-tight">
                                ⚠️ COBRA EN MOSTRADOR ANTES DE ENTREGAR
                              </p>
                              <p className="mt-1 text-base font-bold tabular-nums">
                                Total a cobrar al cliente: {money(amountDue)} MXN
                              </p>
                              <p className="mt-0.5 text-xs font-medium tabular-nums">
                                {r.quantity} × {money(r.offer.price_cents)} = {money(subtotal)}
                                {discount > 0 ? ` · desc. −${money(discount)}` : ""}
                              </p>
                            </div>
                            <div className="mt-3">
                              <Button className="gap-1.5" onClick={() => setConfirmTarget(r)}>
                                <PackageCheck className="h-4 w-4" /> Confirmar cobro ({money(amountDue)}) y entrega
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/40 p-0 sm:items-center sm:p-4">
          <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-xl dark:bg-stone-900 sm:rounded-3xl">
            <div className="flex items-center gap-2 text-brand-700 dark:text-brand-400"><ShieldCheck className="h-5 w-5" /><span className="text-sm font-semibold">Confirmar antes de entregar</span></div>
            <h2 className="mt-2 font-display text-lg font-bold">¿Confirmar recogida?</h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">Vas a marcar como recogido el apartado <span className="font-mono font-semibold">{selected.public_code}</span> de <strong>{selected.customer_name}</strong> ({selected.quantity} ud. de {selected.offer.title}). Esta acción descuenta stock y acredita puntos.</p>
            <div className="mt-4 rounded-xl border-2 border-amber-500 bg-amber-50 p-3 text-amber-950 dark:border-amber-400/70 dark:bg-amber-500/15 dark:text-amber-100">
              <p className="font-display text-sm font-extrabold tracking-tight">⚠️ COBRA EN MOSTRADOR ANTES DE ENTREGAR</p>
              <p className="mt-1 text-base font-bold tabular-nums">Total a cobrar al cliente: {money(selectedAmount)} MXN</p>
              <p className="mt-0.5 text-xs font-medium tabular-nums">
                {selected.quantity} × {money(selected.offer.price_cents)} = {money(selectedSubtotal)}
                {selectedDiscount > 0 ? ` · desc. −${money(selectedDiscount)}` : ""}
              </p>
            </div>
            <div className="mt-5 flex gap-2">
              <Button variant="outline" className="flex-1 rounded-full" onClick={() => setConfirmTarget(null)}>Volver</Button>
              <Button className="flex-1 rounded-full" loading={confirming === selected.public_code} onClick={() => void confirmPickup(selected)}>Confirmar cobro ({money(selectedAmount)}) y entrega</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
