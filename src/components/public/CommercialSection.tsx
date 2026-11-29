import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import { http } from "@/lib/api";
import { CheckCircle2, Store } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const features = [
  "Administración de ofertas",
  "Gestión de reservas",
  "Gestión de clientes",
  "Entregas y validación",
  "Puntos y recompensas",
  "Reportes y analítica",
  "Administración del comercio",
  "Primera sucursal incluida",
];

export function CommercialSection() {
  const config = useApi(() => publicService.commercial(), []);
  const [period, setPeriod] = useState<"monthly" | "annual">("monthly");
  const [form, setForm] = useState({ business_name: "", contact_name: "", email: "", phone: "", extra_branches: "0" });
  const [busy, setBusy] = useState(false);

  const cfg = config.data;
  const price = cfg ? (period === "annual" ? cfg.annual_price_cents : cfg.monthly_price_cents) : 0;
  const branchPrice = cfg ? (period === "annual" ? cfg.extra_branch_annual_cents : cfg.extra_branch_monthly_cents) : 0;
  const annualSaving = cfg ? cfg.monthly_price_cents * 12 - cfg.annual_price_cents : 0;

  return (
    <section id="precios" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="brand">Un solo plan</Badge>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {cfg?.title ?? "Una plataforma. Todas las herramientas."}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
          {cfg?.description ?? "Un solo plan con acceso completo. Elige la periodicidad que mejor se ajuste a tu negocio."}
        </p>
      </div>

      <div className="mx-auto mt-8 flex max-w-md justify-center gap-2 rounded-xl border border-stone-200 bg-white p-1.5 dark:border-stone-700 dark:bg-stone-900">
        {(["monthly", "annual"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition ${period === p ? "bg-brand-600 text-white" : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"}`}
          >
            {p === "monthly" ? "Mensual" : "Anual"}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-8 grid max-w-5xl gap-5 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl border border-brand-600 bg-gradient-to-br from-brand-700 to-brand-900 p-7 text-white shadow-lift">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">Suscripción completa</h3>
            <span className="rounded-full bg-amber-300 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-950">
              Un solo plan
            </span>
          </div>
          <p className="mt-2 text-sm text-brand-100/80">Todas las funcionalidades, sin niveles ni bloqueos.</p>
          <p className="mt-5 font-display text-4xl font-extrabold">
            ${(price / 100).toFixed(0)} <span className="text-sm font-medium text-brand-100/70">MXN / {period === "annual" ? "año" : "mes"}</span>
          </p>
          {period === "annual" && annualSaving > 0 && (
            <p className="mt-1 text-xs font-semibold text-emerald-200">Ahorras ${(annualSaving / 100).toFixed(0)} MXN al año</p>
          )}
          <ul className="mt-6 grid gap-2.5 text-sm text-brand-50/90 sm:grid-cols-2">
            {features.map((f) => <li key={f} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" /> {f}</li>)}
          </ul>
          <p className="mt-5 text-xs text-brand-100/70">
            Primera sucursal incluida. Sucursales adicionales: ${(branchPrice / 100).toFixed(0)} MXN / {period === "annual" ? "año" : "mes"} cada una.
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <h3 className="font-display text-lg font-bold">Solicitar contratación</h3>
            <p className="mt-1 text-xs text-stone-500">Sin pago en línea. El equipo de baaUx confirma la contratación manualmente.</p>
            <form
              className="mt-4 space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await http.post("/public/contract-requests", {
                    business_name: form.business_name,
                    contact_name: form.contact_name,
                    email: form.email,
                    phone: form.phone || null,
                    period,
                    extra_branches: Number(form.extra_branches || 0),
                  });
                  toast.success("Solicitud enviada. Te contactaremos para confirmar.");
                  setForm({ business_name: "", contact_name: "", email: "", phone: "", extra_branches: "0" });
                } catch (error) {
                  toast.error(errorMessage(error));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Field label="Nombre del comercio" htmlFor="cr-business" required><Input id="cr-business" maxLength={140} value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })} /></Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nombre de contacto" htmlFor="cr-name" required><Input id="cr-name" maxLength={120} value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} /></Field>
                <Field label="Correo" htmlFor="cr-email" required><Input id="cr-email" type="email" maxLength={255} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Teléfono" htmlFor="cr-phone"><Input id="cr-phone" inputMode="tel" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
                <Field label="Sucursales adicionales" htmlFor="cr-branches" hint="La primera está incluida."><Input id="cr-branches" type="number" min={0} max={50} value={form.extra_branches} onChange={(e) => setForm({ ...form, extra_branches: e.target.value })} /></Field>
              </div>
              <Button type="submit" className="w-full" loading={busy}>Enviar solicitud</Button>
            </form>
            <div className="mt-4 flex flex-col gap-2 border-t border-stone-200 pt-4 text-xs dark:border-stone-800 sm:flex-row">
              <Link to="/registro" className="flex-1"><Button variant="outline" className="w-full">Crear cuenta</Button></Link>
              <Link to="/login" className="flex-1"><Button variant="ghost" className="w-full">Ya tengo cuenta</Button></Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {cfg?.demo_enabled && (
        <div className="mx-auto mt-6 max-w-5xl rounded-2xl border border-stone-200 bg-stone-50 p-5 dark:border-stone-800 dark:bg-stone-900/50">
          <p className="flex items-center gap-2 font-display text-base font-bold"><Store className="h-4 w-4 text-brand-600" /> Prueba gratuita de {cfg.trial_days} días</p>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Explora la plataforma con datos de demostración. Es exclusivamente de lectura: no permite crear, modificar ni confirmar operaciones.
          </p>
          <Link to="/login"><Button variant="outline" className="mt-4 gap-2">Ver demostración <CheckCircle2 className="h-4 w-4" /></Button></Link>
        </div>
      )}
    </section>
  );
}
