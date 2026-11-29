import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { useCountdown } from "@/hooks/useApi";
import { errorMessage, money, toDateInputValue, whatsappLink } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import type { OfferPublic } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Clock3, Copy, MessageCircle, ShieldCheck } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  customer_name: z.string().min(2, "Escribe tu nombre completo.").max(120, "Máximo 120 caracteres."),
  customer_phone: z
    .string()
    .min(10, "Escribe un teléfono a 10 dígitos.")
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }, "Escribe un teléfono válido a 10 dígitos."),
  quantity: z.coerce.number().int().min(1, "Elige al menos una unidad."),
  pickup_at: z.string().min(1, "Elige una hora de recogida."),
  notes: z.string().max(500, "Máximo 500 caracteres.").optional(),
});

type FormValues = z.infer<typeof schema>;

function defaultPickup(expiresAt: string): string {
  const expires = new Date(expiresAt).getTime();
  const candidate = Date.now() + 90 * 60_000;
  return toDateInputValue(new Date(Math.min(candidate, expires - 30 * 60_000)));
}

export function ReservationForm({ offer }: { offer: OfferPublic }) {
  const { isAuthenticated, customer, refreshReservations } = useCustomerAuth();
  const [success, setSuccess] = useState<{ code: string; quantity: number; pickup: string } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const countdown = useCountdown(offer.expires_at);

  const maxQuantity = Math.min(10, offer.available_units);
  const unavailable = offer.status !== "active" || offer.available_units <= 0 || countdown.expired;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customer_name: customer?.full_name ?? "",
      customer_phone: customer?.phone ?? "",
      quantity: 1,
      pickup_at: defaultPickup(offer.expires_at),
      notes: "",
    },
  });

  useEffect(() => {
    if (customer) reset({ customer_name: customer.full_name, customer_phone: customer.phone ?? "", quantity: 1, pickup_at: defaultPickup(offer.expires_at), notes: "" });
  }, [customer, offer.expires_at, reset]);

  const minPickup = useMemo(() => toDateInputValue(new Date(Date.now() + 5 * 60_000)), []);
  const maxPickup = useMemo(() => toDateInputValue(offer.expires_at), [offer.expires_at]);

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const reservation = await publicService.reserve(offer.public_id, {
        customer_name: values.customer_name,
        customer_phone: values.customer_phone,
        quantity: values.quantity,
        pickup_at: new Date(values.pickup_at).toISOString(),
        notes: values.notes || undefined,
      });
      setSuccess({
        code: reservation.public_code,
        quantity: reservation.quantity,
        pickup: reservation.pickup_at,
      });
      reset();
      await refreshReservations();
      toast.success("Solicitud enviada. El comercio la confirmará.");
    } catch (error) {
      const message = errorMessage(error);
      setServerError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="surface overflow-hidden">
        <div className="bg-gradient-to-br from-brand-600 to-lime-600 px-5 py-6 text-white">
          <CheckCircle2 className="h-8 w-8" />
          <h3 className="mt-3 font-display text-xl font-bold text-white">¡Apartado solicitado!</h3>
          <p className="mt-1 text-sm text-white/85">
            Guarda tu código. El comercio confirmará la disponibilidad y te esperará en tienda.
          </p>
        </div>
        <div className="p-5">
          <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/60 px-4 py-3 text-center dark:border-brand-700 dark:bg-brand-500/10">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Código de reserva
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold tracking-[0.14em] text-brand-900 dark:text-brand-200">
              {success.code}
            </p>
          </div>
          <div className="mt-4 flex justify-center">
            <div className="rounded-xl border border-stone-200 bg-white p-2 dark:border-stone-700">
              <QRCodeSVG value={success.code} size={120} level="M" />
            </div>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-stone-500 dark:text-stone-400">Unidades</dt>
              <dd className="font-medium text-stone-800 dark:text-stone-200">{success.quantity}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-stone-500 dark:text-stone-400">Recogida</dt>
              <dd className="font-medium text-stone-800 dark:text-stone-200">
                {new Date(success.pickup).toLocaleString("es-MX", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-col gap-2">
            <Link to={`/reserva/${success.code}`}>
              <Button className="w-full">Ver el estado de mi reserva</Button>
            </Link>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => {
                void navigator.clipboard.writeText(success.code);
                toast.success("Código copiado");
              }}
            >
              <Copy className="h-4 w-4" /> Copiar código
            </Button>
            {offer.business.whatsapp && (
              <a
                href={whatsappLink(
                  offer.business.whatsapp,
                  `Hola ${offer.business.name}, aparté ${success.quantity} de "${offer.title}" con el código ${success.code}. ¿Me confirman la recogida?`,
                )}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="ghost" className="w-full gap-2 text-emerald-700 dark:text-emerald-400">
                  <MessageCircle className="h-4 w-4" /> Avisar por WhatsApp
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="surface p-5">
        <h3 className="font-display text-lg font-semibold">Aparta tu oferta</h3>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Para apartar necesitas una cuenta de cliente. Es gratis y te permite ver tus códigos QR,
          historial y puntos.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Link to="/cliente/registro">
            <Button className="w-full">Crear cuenta gratis</Button>
          </Link>
          <Link to="/cliente/login">
            <Button variant="outline" className="w-full">
              Ya tengo cuenta
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (unavailable) {
    return (
      <div className="surface p-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
          <Clock3 className="h-5 w-5" />
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold">
          {offer.status === "expired" ? "Oferta vencida" : "Sin unidades disponibles"}
        </h3>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Esta oferta ya no acepta nuevas solicitudes. Explora otras ofertas activas del comercio.
        </p>
        <Link to="/ofertas" className="mt-4 block">
          <Button variant="outline" className="w-full">
            Ver otras ofertas
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="surface p-5" noValidate>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">Aparta tu oferta</h3>
        <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
          {countdown.label}
        </span>
      </div>
      <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
        Sin pago en línea. Pagas y recoges en la tienda.
      </p>

      <div className="mt-4 space-y-3.5">
        <Field label="Nombre completo" htmlFor="customer_name" error={errors.customer_name?.message} required>
          <Input
            id="customer_name"
            placeholder="María López"
            autoComplete="name"
            {...register("customer_name")}
          />
        </Field>

        <Field
          label="Teléfono / WhatsApp"
          htmlFor="customer_phone"
          error={errors.customer_phone?.message}
          hint="Lo usamos solo para coordinar tu recogida."
          required
        >
          <Input
            id="customer_phone"
            inputMode="tel"
            maxLength={10}
            placeholder="999 123 4567"
            autoComplete="tel"
            {...register("customer_phone")}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Unidades" htmlFor="quantity" error={errors.quantity?.message} required>
            <Select id="quantity" {...register("quantity")}>
              {Array.from({ length: Math.max(1, maxQuantity) }, (_, index) => index + 1).map((value) => (
                <option key={value} value={value}>
                  {value} {value === 1 ? "unidad" : "unidades"}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Recogida"
            htmlFor="pickup_at"
            error={errors.pickup_at?.message}
            required
          >
            <Input
              id="pickup_at"
              type="datetime-local"
              min={minPickup}
              max={maxPickup}
              {...register("pickup_at")}
            />
          </Field>
        </div>

        <Field label="Nota para el comercio" htmlFor="notes" error={errors.notes?.message}>
          <Textarea
            id="notes"
            placeholder="Ej. Paso a las 6 pm, ¿me lo guardan en caja?"
            className="min-h-[72px]"
            {...register("notes")}
          />
        </Field>

        {serverError && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {serverError}
          </p>
        )}

        <div className="rounded-xl bg-stone-50 p-3 text-[11px] leading-relaxed text-stone-500 dark:bg-stone-800/60 dark:text-stone-400">
          <p className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400" />
            Tu apartado queda pendiente hasta que el comercio lo confirme. Si no puedes recoger,
            cancela desde tu código de reserva.
          </p>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Solicitar apartado · {money(offer.price_cents)} c/u
        </Button>
        <p className="text-center text-[11px] text-stone-400 dark:text-stone-500">
          Quedan {offer.available_units} unidades disponibles
        </p>
      </div>
    </form>
  );
}
