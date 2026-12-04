import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LogoMark } from "@/components/ui/Logo";
import { useSuperAdmin } from "@/context/SuperAdminContext";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { superAdminService } from "@/services/saas.service";
import { LogOut, Plus, Store } from "lucide-react";
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";

export function SuperAdminPage() {
  const { admin, loading, logout } = useSuperAdmin();
  const ready = !loading && Boolean(admin);
  const idle = <T,>(loader: () => Promise<T>) =>
    ready ? loader() : Promise.resolve(null as T | null);
  const summary = useApi(() => idle(() => superAdminService.summary()), [ready]);
  const businesses = useApi(() => idle(() => superAdminService.businesses()), [ready]);
  const plans = useApi(() => idle(() => superAdminService.plans()), [ready]);
  const audit = useApi(() => idle(() => superAdminService.audit()), [ready]);
  const commercial = useApi(() => idle(() => superAdminService.commercial()), [ready]);
  const payments = useApi(() => idle(() => superAdminService.payments()), [ready]);
  const requests = useApi(() => idle(() => superAdminService.contractRequests()), [ready]);
  const subscriptions = useApi(() => idle(() => superAdminService.subscriptions()), [ready]);
  const demoAccounts = useApi(() => idle(() => superAdminService.demoAccounts()), [ready]);
  const [prices, setPrices] = useState({ monthly_price_cents: "", annual_price_cents: "", extra_branch_monthly_cents: "", extra_branch_annual_cents: "", trial_days: "" });
  const [loggingOut, setLoggingOut] = useState(false);
  const handleLogout = () => { if (loggingOut) return; setLoggingOut(true); logout(); };
  useEffect(() => {
    if (commercial.data) setPrices({
      monthly_price_cents: String((commercial.data.monthly_price_cents as number) / 100),
      annual_price_cents: String((commercial.data.annual_price_cents as number) / 100),
      extra_branch_monthly_cents: String((commercial.data.extra_branch_monthly_cents as number) / 100),
      extra_branch_annual_cents: String((commercial.data.extra_branch_annual_cents as number) / 100),
      trial_days: String(commercial.data.trial_days),
    });
  }, [commercial.data]);
  const [form, setForm] = useState({ name: "", owner_name: "", owner_email: "", owner_password: "" });
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const detail = useApi(() => ready && selected ? superAdminService.detail(selected) : Promise.resolve(null), [selected, ready]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 dark:bg-stone-950">
        <div className="flex flex-col items-center gap-4">
          <LogoMark className="h-12 w-12 animate-pulse-soft" />
          <p className="text-sm text-stone-500 dark:text-stone-400">Cargando panel de administración…</p>
        </div>
      </div>
    );
  }

  if (!admin) return <Navigate to="/superadmin/login" replace />;

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950">
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 dark:border-stone-800 dark:bg-stone-900 sm:px-6">
        <div className="flex items-center gap-2"><LogoMark className="h-8 w-8" /><span className="font-display font-bold">baaUx · Superadministrador</span></div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-stone-500 sm:block">{admin.full_name}</span>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleLogout} loading={loggingOut}>{!loggingOut && <LogOut className="h-4 w-4" />} {loggingOut ? "Saliendo..." : "Salir"}</Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold">Visión global</h1>
        <p className="mt-1 text-sm text-stone-500">Comercios, sucursales, planes y actividad de la plataforma.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {([
            ["Comercios", summary.data?.total_businesses],
            ["Activos", summary.data?.active_businesses],
            ["Suspendidos", summary.data?.suspended_businesses],
            ["Sucursales", summary.data?.total_branches],
            ["Nuevos (30d)", summary.data?.new_businesses_30d],
            ["Suscripciones activas", summary.data?.active_subscriptions],
            ["Vencidas", summary.data?.expired_subscriptions],
            ["Próximas renovaciones", summary.data?.upcoming_renewals],
          ] as [string, number | undefined][]).map(([label, value]) => (
            <Card key={String(label)}><CardContent className="pt-5"><p className="text-xs text-stone-500">{label}</p><p className="mt-1 font-display text-2xl font-extrabold">{value ?? "—"}</p></CardContent></Card>
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Registrar comercio</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[["name","Nombre del comercio"],["owner_name","Nombre del dueño"],["owner_email","Correo del dueño"],["owner_password","Contraseña inicial"]].map(([key, label]) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-xs font-medium text-stone-500">{label}</span>
                  <Input
                    type={key.includes("password") ? "password" : key.includes("email") ? "email" : "text"}
                    maxLength={key.includes("password") ? 72 : 255}
                    value={(form as Record<string, string>)[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                </label>
              ))}
              <Button
                className="w-full gap-2 sm:w-auto"
                loading={busy}
                onClick={async () => {
                  setBusy(true);
                  try { await superAdminService.createBusiness(form); businesses.reload(); summary.reload(); toast.success("Comercio creado"); setForm({ name: "", owner_name: "", owner_email: "", owner_password: "" }); }
                  catch (e) { toast.error(errorMessage(e)); }
                  finally { setBusy(false); }
                }}
              ><Plus className="h-4 w-4" /> Crear comercio</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Planes</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {plans.data?.map((p) => <div key={p.id} className="flex justify-between rounded-xl bg-stone-50 px-3 py-2 text-sm dark:bg-stone-800/60"><span>{p.name}</span><span>${(p.price_cents / 100).toFixed(0)} · {p.branch_limit} sucursal(es)</span></div>)}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-5">
          <CardHeader><CardTitle>Comercios</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {businesses.data?.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 px-3 py-2 dark:border-stone-800">
                <button className="flex items-center gap-2 text-left text-sm font-medium" onClick={() => setSelected(b.id)}><Store className="h-4 w-4 text-brand-600" /> {b.name} <span className="text-xs text-stone-400">#{b.id}</span></button>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-500">{b.plan}</span>
                  <Button size="sm" variant="outline" onClick={async () => { await superAdminService.toggleBusiness(b.id, !b.is_active); businesses.reload(); summary.reload(); }}>{b.is_active ? "Suspender" : "Activar"}</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {selected && detail.data && (
          <Card className="mt-5">
            <CardHeader><CardTitle>Detalle del comercio</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><span className="text-stone-500">Sucursales:</span> {(detail.data.branches as { name: string }[] | undefined)?.map((b) => b.name).join(", ")}</p>
              <p><span className="text-stone-500">Ofertas:</span> {String(detail.data.offers)} · <span className="text-stone-500">Reservas:</span> {String(detail.data.reservations)}</p>
              <p><span className="text-stone-500">Suscripción:</span> {JSON.stringify(detail.data.subscription)}</p>
            </CardContent>
          </Card>
        )}

        <Card className="mt-5">
          <CardHeader><CardTitle>Configuración comercial</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {[
              ["monthly_price_cents", "Precio mensual (MXN)"],
              ["annual_price_cents", "Precio anual (MXN)"],
              ["extra_branch_monthly_cents", "Sucursal adicional mensual"],
              ["extra_branch_annual_cents", "Sucursal adicional anual"],
              ["trial_days", "Días de demostración"],
            ].map(([key, label]) => (
              <label key={key} className="block">
                <span className="mb-1 block text-xs font-medium text-stone-500">{label}</span>
                <Input type="number" min={0} value={(prices as Record<string, string>)[key]} onChange={(e) => setPrices({ ...prices, [key]: e.target.value })}  maxLength={180} />
              </label>
            ))}
            <div className="sm:col-span-2">
              <Button
                onClick={async () => {
                  try {
                    await superAdminService.saveCommercial({
                      monthly_price_cents: Number(prices.monthly_price_cents) * 100,
                      annual_price_cents: Number(prices.annual_price_cents) * 100,
                      extra_branch_monthly_cents: Number(prices.extra_branch_monthly_cents) * 100,
                      extra_branch_annual_cents: Number(prices.extra_branch_annual_cents) * 100,
                      trial_days: Number(prices.trial_days),
                      demo_enabled: true,
                      is_available: true,
                      title: String(commercial.data?.title ?? "Una plataforma. Todas las herramientas."),
                      description: String(commercial.data?.description ?? ""),
                      terms: String(commercial.data?.terms ?? ""),
                    });
                    commercial.reload();
                    toast.success("Precios actualizados");
                  } catch (e) { toast.error(errorMessage(e)); }
                }}
              >Guardar precios</Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Solicitudes de contratación</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {requests.data?.map((r) => <div key={r.id} className="rounded-lg bg-stone-50 px-2 py-2 dark:bg-stone-800/60">{r.business_name} · {r.email} · {r.period} · {r.status}</div>)}
              {!requests.data?.length && <p className="text-stone-500">Sin solicitudes.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Suscripciones</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {subscriptions.data?.map((s) => <div key={s.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-stone-50 px-2 py-2 dark:bg-stone-800/60"><span>Comercio {s.business_id} · {s.period} · {s.status}</span><span>{s.expires_at ? new Date(s.expires_at).toLocaleDateString() : "—"}</span></div>)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Pagos registrados</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {payments.data?.map((p) => <div key={p.id} className="rounded-lg bg-stone-50 px-2 py-2 dark:bg-stone-800/60">${(p.amount_cents / 100).toFixed(0)} · {p.concept}</div>)}
              {!payments.data?.length && <p className="text-stone-500">Sin pagos.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Cuentas Demo</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {demoAccounts.data?.map((d) => <div key={d.id} className="flex justify-between rounded-lg bg-stone-50 px-2 py-2 dark:bg-stone-800/60"><span>{d.name}</span><span>{d.demo_expires_at ? new Date(d.demo_expires_at).toLocaleDateString() : "—"}</span></div>)}
              {!demoAccounts.data?.length && <p className="text-stone-500">Sin cuentas Demo.</p>}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-5">
          <CardHeader><CardTitle>Auditoría</CardTitle></CardHeader>
          <CardContent className="space-y-1 text-xs">
            {audit.data?.slice(0, 10).map((a) => <p key={a.id} className="rounded-lg bg-stone-50 px-2 py-1 dark:bg-stone-800/60">{a.action} · {a.details}</p>)}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
