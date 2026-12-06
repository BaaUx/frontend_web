import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useApi";
import { BUSINESS_CATEGORIES, COLONIES } from "@/lib/constants";
import { errorMessage } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Copy, ExternalLink, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const businessSchema = z
  .object({
    name: z.string().min(2, "Escribe el nombre del comercio.").max(140),
    category: z.string().min(1, "Elige una categoría."),
    description: z.string().max(600, "Máximo 600 caracteres.").optional(),
    address: z.string().max(255, "Máximo 255 caracteres.").optional(),
    colony: z.string().min(2, "Escribe la colonia.").max(120),
    city: z.string().max(120).optional(),
    state: z.string().max(120).optional(),
    phone: z.string().max(30).optional(),
    whatsapp: z
      .string()
      .max(30)
      .optional()
      .refine((value) => !value || value.replace(/\D/g, "").length >= 10, "Escribe al menos 10 dígitos."),
    opens_at: z.string().optional(),
    closes_at: z.string().optional(),
  })
  .refine((values) => Boolean(values.opens_at) === Boolean(values.closes_at), {
    message: "Define la hora de apertura y cierre juntas.",
    path: ["closes_at"],
  })
  .refine(
    (values) => !values.opens_at || !values.closes_at || values.closes_at > values.opens_at,
    { message: "La hora de cierre debe ser posterior a la de apertura.", path: ["closes_at"] },
  );

type BusinessValues = z.infer<typeof businessSchema>;

const accountSchema = z
  .object({
    full_name: z.string().min(2, "Escribe tu nombre.").max(120),
    current_password: z.string().optional(),
    new_password: z.string().optional(),
  })
  .refine((values) => !values.new_password || values.new_password.length >= 8, {
    message: "La nueva contraseña debe tener al menos 8 caracteres.",
    path: ["new_password"],
  })
  .refine(
    (values) => !values.new_password || Boolean(values.current_password),
    { message: "Escribe tu contraseña actual para cambiarla.", path: ["current_password"] },
  );

type AccountValues = z.infer<typeof accountSchema>;

export function SettingsPage() {
  useDocumentTitle("Ajustes");
  const { business, user, updateBusiness, updateUser } = useAuth();
  const [savingBusiness, setSavingBusiness] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const canMutate = !business?.is_demo;

  const businessForm = useForm<BusinessValues>({ resolver: zodResolver(businessSchema) });
  const accountForm = useForm<AccountValues>({ resolver: zodResolver(accountSchema) });

  useEffect(() => {
    if (!business) return;
    businessForm.reset({
      name: business.name,
      category: business.category,
      description: business.description ?? "",
      address: business.address ?? "",
      colony: business.colony,
      city: business.city,
      state: business.state,
      phone: business.phone ?? "",
      whatsapp: business.whatsapp ?? "",
      opens_at: business.opens_at ?? "",
      closes_at: business.closes_at ?? "",
    });
  }, [business, businessForm]);

  useEffect(() => {
    if (!user) return;
    accountForm.reset({ full_name: user.full_name, current_password: "", new_password: "" });
  }, [user, accountForm]);

  const saveBusiness = async (values: BusinessValues) => {
    setSavingBusiness(true);
    try {
      await updateBusiness({
        name: values.name.trim(),
        category: values.category,
        description: values.description?.trim() || null,
        address: values.address?.trim() || null,
        colony: values.colony.trim(),
        city: values.city?.trim() || "Mérida",
        state: values.state?.trim() || "Yucatán",
        phone: values.phone?.trim() || null,
        whatsapp: values.whatsapp?.replace(/\D/g, "") || null,
        opens_at: values.opens_at?.trim() || null,
        closes_at: values.closes_at?.trim() || null,
      });
      toast.success("Datos del comercio actualizados");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSavingBusiness(false);
    }
  };

  const saveAccount = async (values: AccountValues) => {
    setSavingAccount(true);
    try {
      const updated = await authService.updateAccount({
        full_name: values.full_name.trim(),
        ...(values.new_password
          ? { current_password: values.current_password, new_password: values.new_password }
          : {}),
      });
      updateUser(updated);
      accountForm.reset({ full_name: updated.full_name, current_password: "", new_password: "" });
      toast.success(values.new_password ? "Contraseña actualizada" : "Cuenta actualizada");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSavingAccount(false);
    }
  };

  const publicUrl = business ? `${window.location.origin}/tienda/${business.slug}` : "";

  return (
    <>
      <PageHeader
        eyebrow="Configuración"
        title="Ajustes"
        description="Actualiza los datos que ven tus clientes y protege el acceso a tu cuenta."
      />

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Datos del comercio</CardTitle>
                <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                  Aparecen en tu página pública, flyers y confirmaciones.
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={businessForm.handleSubmit(saveBusiness)} className="space-y-4" noValidate>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Nombre del comercio"
                    htmlFor="name"
                    error={businessForm.formState.errors.name?.message}
                    required
                  >
                    <Input id="name" {...businessForm.register("name")}  maxLength={150} />
                  </Field>
                  <Field
                    label="Categoría"
                    htmlFor="category"
                    error={businessForm.formState.errors.category?.message}
                    required
                  >
                    <Select id="category" {...businessForm.register("category")}>
                      {BUSINESS_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <Field
                  label="Descripción"
                  htmlFor="description"
                  error={businessForm.formState.errors.description?.message}
                  hint="Una o dos frases sobre lo que ofreces y tu horario."
                >
                  <Textarea id="description" {...businessForm.register("description")}  maxLength={1000} />
                </Field>

                <Field label="Dirección" htmlFor="address" error={businessForm.formState.errors.address?.message}>
                  <Input id="address" placeholder="Calle 65 #456, entre 52 y 54" {...businessForm.register("address")}  maxLength={250} />
                </Field>

                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Colonia" htmlFor="colony" error={businessForm.formState.errors.colony?.message} required>
                    <Input id="colony" list="colonies" {...businessForm.register("colony")}  maxLength={100} />
                    <datalist id="colonies">
                      {COLONIES.filter((item) => item !== "Otra").map((colony) => (
                        <option key={colony} value={colony} />
                      ))}
                    </datalist>
                  </Field>
                  <Field label="Ciudad" htmlFor="city" error={businessForm.formState.errors.city?.message}>
                    <Input id="city" {...businessForm.register("city")}  maxLength={100} />
                  </Field>
                  <Field label="Estado" htmlFor="state" error={businessForm.formState.errors.state?.message}>
                    <Input id="state" {...businessForm.register("state")}  maxLength={100} />
                  </Field>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Teléfono"
                    htmlFor="phone"
                    error={businessForm.formState.errors.phone?.message}
                  >
                    <Input id="phone" inputMode="tel" maxLength={10} placeholder="999 123 4567" {...businessForm.register("phone")} />
                  </Field>
                  <Field
                    label="WhatsApp"
                    htmlFor="whatsapp"
                    error={businessForm.formState.errors.whatsapp?.message}
                    hint="Con código de país si es posible (52…)."
                  >
                    <Input id="whatsapp" inputMode="tel" maxLength={13} placeholder="529991234567" {...businessForm.register("whatsapp")} />
                  </Field>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Hora de apertura"
                    htmlFor="opens_at"
                    error={businessForm.formState.errors.opens_at?.message}
                    hint="Horario local de Mérida."
                  >
                    <Input id="opens_at" type="time" disabled={!canMutate} {...businessForm.register("opens_at")} />
                  </Field>
                  <Field
                    label="Hora de cierre"
                    htmlFor="closes_at"
                    error={businessForm.formState.errors.closes_at?.message}
                    hint="Los apartados se limitan a este horario."
                  >
                    <Input id="closes_at" type="time" disabled={!canMutate} {...businessForm.register("closes_at")} />
                  </Field>
                </div>

                <div className="flex justify-end pt-1">
                  <Button type="submit" loading={savingBusiness} disabled={!canMutate}>
                    Guardar cambios
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Cuenta y seguridad</CardTitle>
                <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                  Tu correo de acceso no se puede cambiar desde aquí: {user?.email}
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={accountForm.handleSubmit(saveAccount)} className="space-y-4" noValidate>
                <Field
                  label="Nombre completo"
                  htmlFor="full_name"
                  error={accountForm.formState.errors.full_name?.message}
                  required
                >
                  <Input id="full_name" {...accountForm.register("full_name")}  maxLength={180} />
                </Field>

                <div className="rounded-xl border border-stone-200 p-4 dark:border-stone-700">
                  <p className="flex items-center gap-1.5 text-[13px] font-semibold text-stone-700 dark:text-stone-200">
                    <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Cambiar contraseña
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                    Déjalo vacío si no quieres cambiarla.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field
                      label="Contraseña actual"
                      htmlFor="current_password"
                      error={accountForm.formState.errors.current_password?.message}
                    >
                      <Input
                        id="current_password"
                        type="password"
                        autoComplete="current-password"
                        {...accountForm.register("current_password")}
                      />
                    </Field>
                    <Field
                      label="Contraseña nueva"
                      htmlFor="new_password"
                      error={accountForm.formState.errors.new_password?.message}
                    >
                      <Input
                        id="new_password"
                        type="password"
                        autoComplete="new-password"
                        {...accountForm.register("new_password")}
                      />
                    </Field>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <Button type="submit" loading={savingAccount}>
                    Actualizar cuenta
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Mi página pública</CardTitle>
                <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                  Compártela en tu WhatsApp o redes.
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <p className="break-all rounded-xl bg-stone-50 px-3 py-2.5 text-xs text-stone-600 dark:bg-stone-800/60 dark:text-stone-300">
                {publicUrl}
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() => {
                    void navigator.clipboard.writeText(publicUrl);
                    toast.success("Enlace copiado");
                  }}
                >
                  <Copy className="h-4 w-4" /> Copiar enlace
                </Button>
                <a href={publicUrl} target="_blank" rel="noreferrer">
                  <Button variant="ghost" className="w-full gap-2">
                    <ExternalLink className="h-4 w-4" /> Abrir mi página
                  </Button>
                </a>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-stone-300 p-3 text-[11px] text-stone-500 dark:border-stone-700 dark:text-stone-400">
                <QrCode className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                El QR de cada oferta lo encuentras en el botón “Flyer” dentro de Ofertas.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Tu plan</CardTitle>
                <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                  Sin límites activos en esta demo.
                </p>
              </div>
              <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            </CardHeader>
            <CardContent>
              <p className="font-display text-2xl font-extrabold">
                {business?.plan === "pro" ? "Local Pro" : "Demo"}
              </p>
              <ul className="mt-3 space-y-2 text-[13px] text-stone-600 dark:text-stone-300">
                {[
                  "Ofertas ilimitadas",
                  "Flyer, QR y enlace público",
                  "Reservas con confirmación",
                  "Métricas de valor recuperado",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-xl bg-stone-50 px-3 py-2.5 text-[11px] leading-relaxed text-stone-500 dark:bg-stone-800/60 dark:text-stone-400">
                Cuando activemos cobros, aquí podrás gestionar tu suscripción. No se realiza ningún
                cargo en esta versión.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
