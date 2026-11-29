import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReservationStatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useApi";
import { errorMessage, money, pickupLabel } from "@/lib/utils";
import { reservationsService } from "@/services/reservations.service";
import type { Reservation } from "@/types";
import { Camera, CheckCircle2, Search, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function ValidatePage() {
  useDocumentTitle("Validar compra");
  const { business } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [redeeming, setRedeeming] = useState<number | null>(null);
  const [correcting, setCorrecting] = useState<number | null>(null);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopScan = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  const doLookup = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const data = await reservationsService.lookup(q.trim());
      setResults(data);
      if (data.length === 0) toast.info("No encontramos compras con ese dato.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const redeem = async (reservation: Reservation) => {
    setRedeeming(reservation.id);
    try {
      const updated = await reservationsService.redeem(reservation.id);
      setResults((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      toast.success("Entrega registrada");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setRedeeming(null);
    }
  };

  const correct = async (reservation: Reservation) => {
    setCorrecting(reservation.id);
    try {
      const updated = await reservationsService.correctDelivery(reservation.id);
      setResults((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      toast.success("Entrega corregida y puntos revertidos");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setCorrecting(null);
    }
  };

  // Camera scan using BarcodeDetector when available
  useEffect(() => {
    if (!scanning) return;
    let raf = 0;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        const detector = "BarcodeDetector" in window ? new (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector({ formats: ["qr_code"] }) : null;
        if (!detector) {
          toast.info("Tu navegador no soporta escaneo. Usa el código manual.");
          return;
        }
        const tick = async () => {
          if (!videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length) {
              const value = codes[0].rawValue;
              stopScan();
              setQuery(value);
              doLookup(value);
              return;
            }
          } catch {
            /* ignore */
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      } catch {
        toast.error("No pudimos acceder a la cámara.");
        setScanning(false);
      }
    })();
    return () => {
      cancelAnimationFrame(raf);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [scanning]);

  return (
    <>
      <PageHeader
        eyebrow="Mostrador"
        title="Validar compra"
        description="Escanea el QR, escribe el código o busca al cliente por nombre."
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <Card>
          <CardHeader>
            <CardTitle>Buscar compra</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Código BAA-… o nombre del cliente"
                onKeyDown={(e) => {
                  if (e.key === "Enter") doLookup(query);
                }}
              />
              <Button onClick={() => doLookup(query)} loading={loading} className="gap-1.5">
                <Search className="h-4 w-4" /> Buscar
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="gap-1.5"
                onClick={() => setScanning((v) => !v)}
              >
                <Camera className="h-4 w-4" /> {scanning ? "Detener cámara" : "Escanear QR"}
              </Button>
            </div>

            {scanning && (
              <div className="overflow-hidden rounded-xl border border-stone-200 bg-black dark:border-stone-700">
                <video ref={videoRef} autoPlay playsInline muted className="h-56 w-full object-cover" />
              </div>
            )}

            <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
              También puedes dictar el código al cliente y escribirlo aquí. Todos los métodos usan
              la misma validación.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resultados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {results.length === 0 ? (
              <EmptyState
                icon={Search}
                title="Sin resultados"
                description="Busca por código, nombre o teléfono para ver las compras del cliente."
              />
            ) : (
              results.map((r) => {
                const canRedeem = r.status === "pending" || r.status === "confirmed";
                return (
                  <div key={r.id} className="rounded-xl border border-stone-200 p-4 dark:border-stone-700">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                          {r.offer.business_name ?? "Comercio"}
                        </p>
                        <h3 className="font-display text-base font-bold">{r.offer.title}</h3>
                        <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                          {r.customer_name} · {r.quantity} unidad{r.quantity === 1 ? "" : "es"} · {money(r.offer.price_cents * r.quantity)}
                        </p>
                      </div>
                      <ReservationStatusBadge status={r.status} />
                    </div>
                    <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                      Código {r.public_code} · Recogida {pickupLabel(r.pickup_at)}
                    </p>
                    {r.status === "picked_up" && (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Ya entregado
                        </p>
                        {business?.is_admin && (
                          <Button
                            size="sm"
                            variant="outline"
                            loading={correcting === r.id}
                            onClick={() => correct(r)}
                          >
                            Corregir entrega
                          </Button>
                        )}
                      </div>
                    )}
                    {r.status === "expired" && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                        <XCircle className="h-3.5 w-3.5" /> Reserva vencida
                      </p>
                    )}
                    {canRedeem && (
                      <div className="mt-3">
                        <Button
                          onClick={() => redeem(r)}
                          loading={redeeming === r.id}
                          className="gap-1.5"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Confirmar entrega
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}