import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Input, Select } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { loyaltyService } from "@/services/loyalty.service";
import { Award, History } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

function reasonLabel(reason: string) {
  const map: Record<string, string> = { compra: "Puntos otorgados", canje: "Canje", canje_reserva: "Canje en apartado", devolucion_canje: "Devolución de canje", cancelacion: "Reversión por corrección", ajuste: "Ajuste" };
  return map[reason] ?? reason;
}

export function LoyaltyPage() {
  const { business } = useAuth();
  const rewards = useApi(() => loyaltyService.businessRewards(), []);
  const movements = useApi(() => loyaltyService.businessMovements(), []);
  const [reward, setReward] = useState({ name: "", points_cost: "10", stock: "10" });
  const [config, setConfig] = useState({
    loyalty_enabled: business?.loyalty_enabled ?? true,
    points_per_currency: business?.points_per_currency ?? 1,
    points_per_purchase: business?.points_per_purchase ?? 0,
  });
  const [reasonFilter, setReasonFilter] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    if (!business) return;
    setConfig({
      loyalty_enabled: business.loyalty_enabled,
      points_per_currency: business.points_per_currency,
      points_per_purchase: business.points_per_purchase,
    });
  }, [business]);

  const filtered = useMemo(() => {
    let list = movements.data ?? [];
    if (reasonFilter !== "all") list = list.filter((m) => m.reason === reasonFilter);
    if (q.trim()) {
      const term = q.trim().toLowerCase();
      list = list.filter((m) => [m.customer_name, m.offer_title, m.reference, m.reservation_code, m.reason, String(m.customer_id)].some((v) => (v ?? "").toLowerCase().includes(term)));
    }
    return list;
  }, [movements.data, reasonFilter, q]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <PageHeader eyebrow="Marketing" title="Puntos y recompensas" description="Configura cómo tus clientes acumulan puntos y consulta el historial completo de movimientos." />
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Configuración</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={config.loyalty_enabled} onChange={(e) => setConfig({ ...config, loyalty_enabled: e.target.checked })} />
              Programa activo
            </label>
            <Field label="Puntos por cada $100 MXN" htmlFor="ppc">
              <Input id="ppc" type="number" min={0} max={1000} value={config.points_per_currency} onChange={(e) => setConfig({ ...config, points_per_currency: Number(e.target.value) })} />
            </Field>
            <Field label="Puntos fijos por compra" htmlFor="ppp">
              <Input id="ppp" type="number" min={0} max={1000} value={config.points_per_purchase} onChange={(e) => setConfig({ ...config, points_per_purchase: Number(e.target.value) })} />
            </Field>
            <Button onClick={async () => { try { await loyaltyService.configure(config); toast.success("Configuración guardada"); } catch (e) { toast.error(errorMessage(e)); } }}>Guardar</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Nueva recompensa</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Field label="Nombre" htmlFor="rname"><Input id="rname" maxLength={120} value={reward.name} onChange={(e) => setReward({ ...reward, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Puntos" htmlFor="rcost"><Input id="rcost" type="number" min={1} max={100000} value={reward.points_cost} onChange={(e) => setReward({ ...reward, points_cost: e.target.value })} /></Field>
              <Field label="Existencias" htmlFor="rstock"><Input id="rstock" type="number" min={0} max={100000} value={reward.stock} onChange={(e) => setReward({ ...reward, stock: e.target.value })} /></Field>
            </div>
            <Button onClick={async () => { try { await loyaltyService.createReward({ name: reward.name, points_cost: Number(reward.points_cost), stock: Number(reward.stock) }); toast.success("Recompensa creada"); setReward({ name: "", points_cost: "10", stock: "10" }); rewards.reload(); } catch (e) { toast.error(errorMessage(e)); } }}>Crear recompensa</Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader><CardTitle>Recompensas</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {rewards.data?.map((r) => <div key={r.id} className="flex justify-between rounded-xl bg-stone-50 px-3 py-2 text-sm dark:bg-stone-800/60"><span>{r.name}</span><span>{r.points_cost} pts · {r.stock} disponibles</span></div>)}
          {!rewards.data?.length && <EmptyState icon={Award} title="Sin recompensas" description="Crea una recompensa para que tus clientes puedan canjear puntos." />}
        </CardContent>
      </Card>

      <Card className="mt-5">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Historial de puntos</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Buscar cliente, oferta, código..." className="w-full sm:w-64" />
            <Select value={reasonFilter} onChange={(e) => { setReasonFilter(e.target.value); setPage(1); }}>
              <option value="all">Todos los movimientos</option>
              <option value="compra">Puntos otorgados</option>
              <option value="canje_reserva">Canje en apartado</option>
              <option value="devolucion_canje">Devolución de canje</option>
              <option value="cancelacion">Reversión</option>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {movements.loading && <p className="text-sm text-stone-500">Cargando movimientos...</p>}
          {!movements.loading && pageItems.length === 0 && <EmptyState icon={History} title="Sin movimientos" description="Los movimientos de puntos aparecerán aquí cuando haya recogidas, canjes o devoluciones." />}
          {!movements.loading && pageItems.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="border-b border-stone-100 dark:border-stone-800 text-left text-stone-500">
                  <tr>
                    <th className="py-2 pr-3">Fecha</th>
                    <th className="py-2 pr-3">Cliente</th>
                    <th className="py-2 pr-3">Oferta/apartado</th>
                    <th className="py-2 pr-3">Movimiento</th>
                    <th className="py-2 pr-3 text-right">Puntos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {pageItems.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2 pr-3 text-stone-500">{new Date(m.created_at).toLocaleString("es-MX")}</td>
                      <td className="py-2 pr-3">{m.customer_name || `Cliente ${m.customer_id}`}</td>
                      <td className="py-2 pr-3">
                        <div className="font-medium text-stone-800 dark:text-stone-100">{m.offer_title || "—"}</div>
                        <div className="text-xs text-stone-400">{m.reservation_code || m.reference || "—"}</div>
                      </td>
                      <td className="py-2 pr-3">{reasonLabel(m.reason)}</td>
                      <td className={`py-2 pr-3 text-right font-semibold ${m.delta > 0 ? "text-emerald-600" : "text-rose-600"}`}>{m.delta > 0 ? "+" : ""}{m.delta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-stone-500">Página {page} de {pages}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Anterior</Button>
                <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Siguiente</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
