import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Input";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { NotificationToggle } from "@/components/pwa/NotificationToggle";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { playNotificationSound } from "@/lib/notification-sound";
import { notificationsService, type NotificationItem } from "@/services/notifications.service";
import { Bell, CheckCheck, ExternalLink, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const TYPE_LABELS: Record<string, string> = {
  reservation_new: "Nuevo apartado",
  reservation_confirmed: "Apartado confirmado",
  reservation_near_expiry: "Próximo a vencer",
  reservation_expired: "Apartado vencido",
  reservation_cancelled: "Apartado cancelado",
  reservation_picked_up: "Producto recogido",
  points_earned: "Puntos acreditados",
  points_refunded: "Puntos devueltos",
};

export function NotificationsPage() {
  useDocumentTitle("Notificaciones");
  const q = useApi(() => notificationsService.businessList(), []);
  const [type, setType] = useState("all");
  const [readFilter, setReadFilter] = useState("all");

  const items = useMemo(() => {
    let list = q.data ?? [];
    if (type !== "all") list = list.filter((n) => n.type === type);
    if (readFilter === "unread") list = list.filter((n) => !n.read_at);
    if (readFilter === "read") list = list.filter((n) => !!n.read_at);
    return list;
  }, [q.data, type, readFilter]);

  const unread = (q.data ?? []).filter((n) => !n.read_at).length;

  const markOne = async (n: NotificationItem) => {
    if (n.read_at) return;
    await notificationsService.businessRead(n.id);
    q.reload();
  };

  return (
    <>
      <PageHeader eyebrow="Operación" title="Notificaciones" description="Avisos de apartados, recogidas, vencimientos y puntos." />
      <Card className="mt-6">
        <CardHeader>
          <div>
            <CardTitle className="text-base">Alertas en tu dispositivo</CardTitle>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Instala baaUx y activa notificaciones para enterarte de nuevos apartados aunque tengas la app cerrada.
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2 pt-4">
          <InstallAppButton />
          <NotificationToggle kind="merchant" />
          <Button variant="outline" size="sm" className="gap-1.5" onClick={playNotificationSound}>
            <Volume2 className="h-4 w-4" /> Probar sonido
          </Button>
        </CardContent>
      </Card>
      <Card className="mt-4">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Centro de notificaciones {unread > 0 && <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-xs text-white">{unread} sin leer</span>}</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filtrar por tipo">
              <option value="all">Todos los tipos</option>
              {Object.entries(TYPE_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Select value={readFilter} onChange={(e) => setReadFilter(e.target.value)} aria-label="Filtrar por lectura">
              <option value="all">Todas</option>
              <option value="unread">No leídas</option>
              <option value="read">Leídas</option>
            </Select>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={async () => { await notificationsService.businessReadAll(); q.reload(); }}><CheckCheck className="h-4 w-4" /> Marcar todas leídas</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {q.loading && <p className="text-sm text-stone-500">Cargando notificaciones...</p>}
          {!q.loading && items.length === 0 && <EmptyState icon={Bell} title="Sin notificaciones" description="Cuando haya actividad en tus apartados, aparecerá aquí." />}
          {items.map((n) => {
            const code = (n.data?.reservation_code as string | undefined) ?? undefined;
            return (
              <div key={n.id} className={`rounded-xl border p-4 ${n.read_at ? "border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900" : "border-brand-200 bg-brand-50/40 dark:border-brand-800 dark:bg-brand-500/10"}`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!n.read_at && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
                      <p className="text-sm font-semibold text-stone-900 dark:text-white">{n.title}</p>
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600 dark:bg-stone-800 dark:text-stone-300">{TYPE_LABELS[n.type] ?? n.type}</span>
                    </div>
                    <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{n.body}</p>
                    <p className="mt-1 text-[11px] text-stone-400">{new Date(n.created_at).toLocaleString("es-MX")}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {code && <Link to={`/app/validar?q=${encodeURIComponent(code)}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-400"><ExternalLink className="h-3.5 w-3.5" /> Ver apartado</Link>}
                    {!n.read_at && <Button size="sm" variant="outline" onClick={() => void markOne(n)}>Marcar leída</Button>}
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </>
  );
}
