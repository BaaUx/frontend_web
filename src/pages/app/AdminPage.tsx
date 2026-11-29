import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useApi } from "@/hooks/useApi";
import { adminService } from "@/services/loyalty.service";
import { toast } from "sonner";

export function AdminPage() {
  const overview = useApi(() => adminService.overview(), []);
  const businesses = useApi(() => adminService.businesses(), []);
  const reservations = useApi(() => adminService.reservations(), []);
  const audit = useApi(() => adminService.audit(), []);

  return (
    <>
      <PageHeader eyebrow="Plataforma" title="Administración" description="Supervisión global de baaUx." />
      {overview.error && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{overview.error}</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Comercios", overview.data?.businesses],
          ["Activos", overview.data?.active_businesses],
          ["Clientes", overview.data?.customers],
          ["Ofertas", overview.data?.offers],
          ["Reservas", overview.data?.reservations],
        ].map(([label, value]) => (
          <Card key={String(label)}><CardContent className="pt-5"><p className="text-xs text-stone-500">{label}</p><p className="mt-1 font-display text-2xl font-extrabold">{value ?? "—"}</p></CardContent></Card>
        ))}
      </div>
      <Card className="mt-5">
        <CardHeader><CardTitle>Establecimientos</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {businesses.data?.map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-2 rounded-xl bg-stone-50 px-3 py-2 text-sm dark:bg-stone-800/60">
              <span className="min-w-0 truncate">{b.name} {b.is_admin && <span className="ml-1 rounded bg-brand-100 px-1.5 py-0.5 text-[10px] text-brand-800 dark:bg-brand-500/20 dark:text-brand-300">admin</span>}</span>
              <Button size="sm" variant="outline" onClick={async () => { try { await adminService.toggleBusiness(b.id, !b.is_active); businesses.reload(); toast.success("Estado actualizado"); } catch (e) { toast.error(String(e)); } }}>{b.is_active ? "Desactivar" : "Activar"}</Button>
            </div>
          ))}
          {!businesses.data?.length && <p className="text-sm text-stone-500">Sin establecimientos.</p>}
        </CardContent>
      </Card>
      <Card className="mt-5">
        <CardHeader><CardTitle>Últimas operaciones</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {reservations.data?.slice(0, 20).map((r) => (
            <div key={r.id} className="flex justify-between rounded-xl bg-stone-50 px-3 py-2 text-sm dark:bg-stone-800/60"><span>{r.customer_name} · {r.code}</span><span>{r.status}</span></div>
          ))}
        </CardContent>
      </Card>
      <Card className="mt-5">
        <CardHeader><CardTitle>Auditoría</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {audit.data?.slice(0, 20).map((a) => (
            <div key={a.id} className="rounded-xl bg-stone-50 px-3 py-2 text-xs dark:bg-stone-800/60">
              <p className="font-semibold">{a.action}</p>
              <p className="text-stone-500 dark:text-stone-400">{a.details}</p>
            </div>
          ))}
          {!audit.data?.length && <p className="text-sm text-stone-500">Sin acciones auditadas.</p>}
        </CardContent>
      </Card>
    </>
  );
}
