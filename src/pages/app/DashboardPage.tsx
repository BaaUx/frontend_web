import { TrendChart } from "@/components/dashboard/Charts";
import { ProductImage } from "@/components/public/ProductImage";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { ReservationStatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { money, percent, pickupLabel, relativeTime } from "@/lib/utils";
import { dashboardService } from "@/services/dashboard.service";
import { notificationsService } from "@/services/notifications.service";
import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  Eye,
  Package,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

export function DashboardPage() {
  useDocumentTitle("Panel");
  const { business, user } = useAuth();
  const query = useApi(() => dashboardService.get(), []);
  const notifications = useApi(() => notificationsService.businessList(), []);
  const data = query.data;

  const firstName = (user?.full_name ?? "").split(" ")[0];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
            {business?.name}
          </p>
          <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight sm:text-[30px]">
            Hola{firstName ? `, ${firstName}` : ""} 👋
          </h1>
          <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
            Este es el pulso de tus ofertas y reservas de hoy.
          </p>
        </div>
        <Link to="/app/ofertas?nueva=1">
          <Button className="gap-1.5" disabled={business?.is_demo} title={business?.is_demo ? "Solo lectura en demo" : undefined}>
            <Plus className="h-4 w-4" /> {business?.is_demo ? "Solo lectura" : "Nueva oferta"}
          </Button>
        </Link>
      </div>

      {data && data.reservations_pending > 0 && (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/25 dark:bg-amber-500/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
              <BellRing className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                {data.reservations_pending}{" "}
                {data.reservations_pending === 1 ? "solicitud espera" : "solicitudes esperan"} tu
                confirmación
              </p>
              <p className="text-xs text-amber-700/80 dark:text-amber-300/80">
                Confirmar rápido evita que el cliente compre en otro lado.
              </p>
            </div>
          </div>
          <Link to="/app/reservas?status=pending">
            <Button size="sm" variant="outline" className="w-full gap-1.5 border-amber-300 dark:border-amber-500/40">
              Revisar reservas <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {query.loading || !data ? (
          Array.from({ length: 4 }).map((_, index) => <CardSkeleton key={index} />)
        ) : (
          <>
            <StatCard
              label="Valor recuperado"
              value={money(data.revenue_cents)}
              hint={`${data.units_sold} unidades vendidas · ahorro cliente ${money(data.savings_cents)}`}
              icon={Wallet}
              tone="brand"
            />
            <StatCard
              label="Ofertas activas"
              value={data.offers_active}
              hint={`${data.offers_total} ofertas creadas en total`}
              icon={Package}
              tone="sky"
            />
            <StatCard
              label="Reservas pendientes"
              value={data.reservations_pending}
              hint={`${data.reservations_confirmed} confirmadas por entregar`}
              icon={CalendarCheck}
              tone="amber"
            />
            <StatCard
              label="Visitas al catálogo"
              value={data.views_total}
              hint={`${percent(data.reservation_rate, 1)} de visitas terminan en reserva`}
              icon={Eye}
              tone="stone"
            />
          </>
        )}
      </div>

      {notifications.data && notifications.data.length > 0 && (
        <Card className="mt-5">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <CardTitle className="text-base">Notificaciones recientes</CardTitle>
            <Button variant="ghost" size="sm" onClick={async () => { await notificationsService.businessReadAll(); notifications.reload(); }}>Marcar leídas</Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {notifications.data.slice(0,6).map((n) => (
              <div key={n.id} className={`rounded-xl border p-3 text-sm ${n.read_at ? "border-stone-200 dark:border-stone-800" : "border-brand-200 bg-brand-50/40 dark:border-brand-800 dark:bg-brand-500/10"}`}>
                <p className="font-medium text-stone-900 dark:text-white">{n.title}</p>
                <p className="text-stone-500 dark:text-stone-400">{n.body}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Últimos 7 días</CardTitle>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                Visitas y solicitudes de apartado
              </p>
            </div>
            <Badge variant="brand" dot>
              En vivo
            </Badge>
          </CardHeader>
          <CardContent className="pt-2">
            {data ? (
              <TrendChart data={data.weekly} />
            ) : (
              <div className="space-y-3 pt-4">
                <Skeleton className="h-48 w-full rounded-xl" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Ofertas con más movimiento</CardTitle>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                Ordenadas por valor recuperado
              </p>
            </div>
            <Link to="/app/ofertas" className="text-xs font-semibold text-brand-700 dark:text-brand-400">
              Ver todas
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {!data ? (
              Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-14 w-full" />)
            ) : data.top_offers.length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">
                Publica tu primera oferta para ver métricas aquí.
              </p>
            ) : (
              data.top_offers.map((offer) => (
                <Link
                  key={offer.id}
                  to={`/ofertas/${offer.public_id}`}
                  target="_blank"
                  className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-stone-50 dark:hover:bg-stone-800/60"
                >
                  <ProductImage
                    src={offer.image_url}
                    alt={offer.title}
                    className="h-11 w-11 shrink-0 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-stone-800 dark:text-stone-100">
                      {offer.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                      {offer.views} visitas · {offer.reservations} reservas · {offer.picked_up} recogidas
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[13px] font-semibold text-stone-800 dark:text-stone-100">
                      {money(offer.revenue_cents)}
                    </p>
                    <p className="text-[10px] text-stone-400 dark:text-stone-500">
                      {offer.available_units} disp.
                    </p>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader>
          <div>
            <CardTitle>Reservas recientes</CardTitle>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Lo último que llegó a tu mostrador
            </p>
          </div>
          <Link to="/app/reservas" className="text-xs font-semibold text-brand-700 dark:text-brand-400">
            Gestionar
          </Link>
        </CardHeader>
        <div className="mt-4 overflow-x-auto">
          {!data ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full" />
              ))}
            </div>
          ) : data.recent_reservations.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-stone-500 dark:text-stone-400">
              Aún no hay reservas. Comparte el enlace de una oferta para empezar.
            </p>
          ) : (
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-y border-stone-100 bg-stone-50/60 dark:border-stone-800 dark:bg-stone-800/40">
                  <th className="table-th">Cliente</th>
                  <th className="table-th">Oferta</th>
                  <th className="table-th">Recogida</th>
                  <th className="table-th">Recibida</th>
                  <th className="table-th">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {data.recent_reservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td className="table-td">
                      <p className="font-medium text-stone-800 dark:text-stone-100">
                        {reservation.customer_name}
                      </p>
                      <p className="text-[11px] text-stone-400 dark:text-stone-500">
                        {reservation.quantity} × {reservation.public_code}
                      </p>
                    </td>
                    <td className="table-td">
                      <p className="line-clamp-1 max-w-[220px]">{reservation.offer.title}</p>
                    </td>
                    <td className="table-td">{pickupLabel(reservation.pickup_at)}</td>
                    <td className="table-td text-xs text-stone-500 dark:text-stone-400">
                      {relativeTime(reservation.created_at)}
                    </td>
                    <td className="table-td">
                      <ReservationStatusBadge status={reservation.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {data && data.pickup_rate > 0 && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 text-xs text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
          <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
          <p>
            <span className="font-semibold text-stone-700 dark:text-stone-200">
              {percent(data.pickup_rate)} de las reservas confirmadas se recogen.
            </span>{" "}
            Recuerda registrar la recogida para mantener tu valor recuperado al día.
          </p>
        </div>
      )}

      {query.error && (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          {query.error}
        </p>
      )}
    </>
  );
}
