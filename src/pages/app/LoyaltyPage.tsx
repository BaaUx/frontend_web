import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { loyaltyService } from "@/services/loyalty.service";
import { useState } from "react";
import { toast } from "sonner";

export function LoyaltyPage() {
  const rewards = useApi(() => loyaltyService.businessRewards(), []);
  const movements = useApi(() => loyaltyService.businessMovements(), []);
  const [reward, setReward] = useState({ name: "", points_cost: "10", stock: "10" });
  const [config, setConfig] = useState({ loyalty_enabled: true, points_per_currency: 1, points_per_purchase: 0 });

  return (
    <>
      <PageHeader eyebrow="Marketing" title="Puntos y recompensas" description="Configura cómo tus clientes acumulan puntos y qué pueden canjear." />
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Configuración</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={config.loyalty_enabled} onChange={(e) => setConfig({ ...config, loyalty_enabled: e.target.checked })} />
              Programa activo
            </label>
            <Field label="Puntos por cada $100 MXN" htmlFor="ppc">
              <Input id="ppc" type="number" min={0} max={1000} value={config.points_per_currency} onChange={(e) => setConfig({ ...config, points_per_currency: Number(e.target.value) })}  maxLength={180} />
            </Field>
            <Field label="Puntos fijos por compra" htmlFor="ppp">
              <Input id="ppp" type="number" min={0} max={1000} value={config.points_per_purchase} onChange={(e) => setConfig({ ...config, points_per_purchase: Number(e.target.value) })}  maxLength={180} />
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
            <Button onClick={async () => { try { await loyaltyService.createReward({ name: reward.name, points_cost: Number(reward.points_cost), stock: Number(reward.stock) }); toast.success("Recompensa creada"); rewards.reload(); } catch (e) { toast.error(errorMessage(e)); } }}>Crear recompensa</Button>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-5">
        <CardHeader><CardTitle>Recompensas</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {rewards.data?.map((r) => <div key={r.id} className="flex justify-between rounded-xl bg-stone-50 px-3 py-2 text-sm dark:bg-stone-800/60"><span>{r.name}</span><span>{r.points_cost} pts · {r.stock} disponibles</span></div>)}
          {!rewards.data?.length && <p className="text-sm text-stone-500">Aún no hay recompensas.</p>}
        </CardContent>
      </Card>
      <Card className="mt-5">
        <CardHeader><CardTitle>Movimientos de puntos</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {movements.data?.slice(0, 20).map((m) => <div key={m.id} className="flex justify-between rounded-xl bg-stone-50 px-3 py-2 text-sm dark:bg-stone-800/60"><span>Cliente {m.customer_id} · {m.reason}</span><span className={m.delta > 0 ? "text-brand-700" : "text-rose-600"}>{m.delta > 0 ? "+" : ""}{m.delta}</span></div>)}
          {!movements.data?.length && <p className="text-sm text-stone-500">Sin movimientos todavía.</p>}
        </CardContent>
      </Card>
    </>
  );
}
