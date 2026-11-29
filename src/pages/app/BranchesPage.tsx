import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { branchService } from "@/services/saas.service";
import { MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function BranchesPage() {
  const branches = useApi(() => branchService.list(), []);
  const [form, setForm] = useState({ name: "", address: "", colony: "", city: "", phone: "", hours: "" });
  const [busy, setBusy] = useState(false);

  return (
    <>
      <PageHeader eyebrow="Organización" title="Sucursales" description="Administra los puntos de tu negocio y sus horarios." />
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader><CardTitle>Nueva sucursal</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {(["name", "address", "colony", "city", "phone", "hours"] as const).map((key) => (
              <Field key={key} label={key === "name" ? "Nombre" : key === "hours" ? "Horarios" : key === "phone" ? "Teléfono" : key === "city" ? "Ciudad" : key === "colony" ? "Colonia" : "Dirección"} htmlFor={`b-${key}`}>
                <Input id={`b-${key}`} maxLength={key === "phone" ? 10 : 255} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </Field>
            ))}
            <Button className="w-full gap-2 sm:w-auto" loading={busy} onClick={async () => {
              setBusy(true);
              try { await branchService.create(form); branches.reload(); toast.success("Sucursal creada"); setForm({ name: "", address: "", colony: "", city: "", phone: "", hours: "" }); }
              catch (e) { toast.error(errorMessage(e)); }
              finally { setBusy(false); }
            }}><Plus className="h-4 w-4" /> Crear sucursal</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Sucursales registradas</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {branches.data?.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 px-3 py-2 dark:border-stone-800">
                <div><p className="flex items-center gap-1.5 text-sm font-medium"><MapPin className="h-4 w-4 text-brand-600" />{b.name}{b.is_default && <span className="rounded bg-brand-50 px-1.5 text-[10px] text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">principal</span>}</p><p className="text-xs text-stone-500">{b.city ?? "—"} · {b.is_active ? "Activa" : "Inactiva"}</p></div>
                <Button size="sm" variant="outline" onClick={async () => { await branchService.toggle(b.id, !b.is_active); branches.reload(); }}>{b.is_active ? "Desactivar" : "Activar"}</Button>
              </div>
            ))}
            {!branches.data?.length && <p className="text-sm text-stone-500">Aún no hay sucursales.</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
