import { RevenueChart, TrendChart } from "@/components/dashboard/Charts";
import { ProductImage } from "@/components/public/ProductImage";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { RESERVATION_STATUS_LABEL } from "@/lib/constants";
import { cn, money, percent } from "@/lib/utils";
import { dashboardService } from "@/services/dashboard.service";
import { CalendarCheck, Eye, PackageCheck, Wallet } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const ranges = [
  { days: 7, label: "7 días" },
  { days: 30, label: "30 días" },
  { days: 90, label: "90 días" },
];

export function AnalyticsPage() {
  useDocumentTitle("Analítica");
  const [days, setDays] = useState(30);
  const query = useApi(() => dashboardService.analytics(days), [days]);
  const data = query.data;

  return (
    <>
      <PageHeader
        eyebrow="Resultados"
        title="Analítica"
        description="Mide qué ofertas atraen visitas, cuántas se convierten en apartados y cuánto valor recuperaste."
        action={
          <div className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-1 dark:border-stone-700 dark:bg-stone-900">
            {ranges.map((range) => (
              <button
                key={range.days}
                type="button"
                onClick={() => setDays(range.days)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-[13px] font-medium transition",
                  days === range.days
                    ? "bg-brand-600 text-white"
                    : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800",
                )}
              >
                {range.label}
              </button>
            ))}
          </div>
        }
      />

      {query.error && (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          {query.error}
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {query.loading || !data ? (
          Array.from({ length: 4 }).map((_, index) => <CardSkeleton key={index} />)
        ) : (
          <>
            <StatCard
              label="Valor recuperado"
              value={money(data.totals.revenue_cents)}
              hint={`Ahorro generado al cliente: ${money(data.totals.savings_cents)}`}
              icon={Wallet}
              tone="brand"
            />
            <StatCard
              label="Visitas"
              value={data.totals.views}
              hint={`${percent(data.totals.reservation_rate, 1)} se convierten en reserva`}
              icon={Eye}
              tone="sky"
            />
            <StatCard
              label="Reservas"
              value={data.totals.reservations}
              hint={`${data.totals.pickups} recogidas registradas`}
              icon={CalendarCheck}
              tone="amber"
            />
            <StatCard
              label="Tasa de recogida"
              value={percent(data.totals.pickup_rate)}
              hint="Reservas confirmadas que terminaron en tienda"
              icon={PackageCheck}
              tone="stone"
            />
          </>
        )}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Tráfico y conversión</CardTitle>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                Visitas y solicitudes en los últimos {days} días
              </p>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {data ? <TrendChart data={data.series} days={days} /> : <Skeleton className="h-64 w-full" />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Reservas por estado</CardTitle>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                Histórico completo, no solo el periodo
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {!data ? (
              Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-8 w-full" />)
            ) : Object.keys(data.by_status).length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">
                Aún no hay reservas registradas.
              </p>
            ) : (
              Object.entries(data.by_status).map(([status, count]) => {
                const total = Object.values(data.by_status).reduce((sum, value) => sum + value, 0);
                const width = total ? Math.round((count / total) * 100) : 0;
                const tone =
                  status === "picked_up"
                    ? "bg-brand-500"
                    : status === "confirmed"
                      ? "bg-sky-500"
                      : status === "pending"
                        ? "bg-amber-500"
                        : status === "rejected"
                          ? "bg-rose-500"
                          : "bg-stone-400";
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="font-medium text-stone-700 dark:text-stone-200">
                        {RESERVATION_STATUS_LABEL[status] ?? status}
                      </span>
                      <span className="text-stone-500 dark:text-stone-400">
                        {count} · {percent(count / Math.max(total, 1))}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                      <div className={cn("h-full rounded-full", tone)} style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader>
          <div>
            <CardTitle>Dinero recuperado por día</CardTitle>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Solo recogidas registradas en el periodo
            </p>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          {data ? <RevenueChart data={data.series} /> : <Skeleton className="h-56 w-full" />}
        </CardContent>
      </Card>

      <Card className="mt-5">
        <CardHeader>
          <div>
            <CardTitle>Rendimiento por oferta</CardTitle>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Visitas, reservas y recogidas del periodo
            </p>
          </div>
          <Badge variant="muted">{days} días</Badge>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          {!data ? (
            <div className="space-y-3 px-5 pb-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : data.top_offers.length === 0 ? (
            <p className="px-5 pb-8 pt-2 text-center text-sm text-stone-500 dark:text-stone-400">
              No hay ofertas con actividad en este periodo.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px]">
                <thead>
                  <tr className="border-y border-stone-100 bg-stone-50/60 dark:border-stone-800 dark:bg-stone-800/40">
                    <th className="table-th">Oferta</th>
                    <th className="table-th">Visitas</th>
                    <th className="table-th">Reservas</th>
                    <th className="table-th">Recogidas</th>
                    <th className="table-th">Recuperado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {data.top_offers.map((offer) => (
                    <tr key={offer.id}>
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <ProductImage
                            src={offer.image_url}
                            alt={offer.title}
                            className="h-9 w-9 shrink-0 rounded-lg"
                          />
                          <Link
                            to={`/ofertas/${offer.public_id}`}
                            target="_blank"
                            className="line-clamp-1 max-w-[260px] font-medium text-stone-800 hover:text-brand-700 dark:text-stone-100 dark:hover:text-brand-400"
                          >
                            {offer.title}
                          </Link>
                        </div>
                      </td>
                      <td className="table-td">{offer.views}</td>
                      <td className="table-td">{offer.reservations}</td>
                      <td className="table-td">{offer.picked_up}</td>
                      <td className="table-td font-semibold text-stone-800 dark:text-stone-100">
                        {money(offer.revenue_cents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
