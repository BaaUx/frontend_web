import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { useCountdown } from "@/hooks/useApi";
import { RESERVATION_RULES, RESERVATION_RULES_TEXT } from "@/lib/business-hours";
import { errorMessage, money, whatsappLink } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import { loyaltyService } from "@/services/loyalty.service";
import type { OfferPublic } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Clock3, Copy, MessageCircle, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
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
  notes: z.string().max(500, "Máximo 500 caracteres.").optional(),
  redeem_points: z.boolean().optional(),
});

type ReservationValues = z.infer<typeof schema>;

export function ReservationForm({ offer }: { offer: OfferPublic }) {
  const { isAuthenticated, customer, reservations, refreshReservations } = useCustomerAuth();
  const [success, setSuccess] = useState<{ code: string; quantity: number; deadline: string; pointsRedeemed: number; pointsAwarded: number; subtotal: number; discount: number; amountDue: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [myPoints, setMyPoints] = useState<number>(0);
  const countdown = useCountdown(offer.expires_at);
  const deadlineCountdown = useCountdown(success?.deadline ?? offer.expires_at);

  const customerCap =
    offer.max_per_customer > 0
      ? Math.min(offer.max_per_customer, RESERVATION_RULES.maxUnitsPerReservation)
      : RESERVATION_RULES.maxUnitsPerReservation;
  const maxQuantity = Math.max(1, Math.min(customerCap, offer.available_units));
  const unavailable = offer.status !== "active" || offer.available_units <= 0 || countdown.expired;
  const canRedeem = Boolean(offer.redeem_enabled && (offer.redeem_points_cost ?? 0) > 0);
  const activeReservations = reservations.filter(
    (reservation) => reservation.status === "pending" || reservation.status === "confirmed",
  ).length;
  const atActiveLimit = activeReservations >= RESERVATION_RULES.maxActiveReservations;

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<ReservationValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customer_name: customer?.full_name ?? "",
      customer_phone: customer?.phone ?? "",
      quantity: 1,
      notes: "",
      redeem_points: false,
    },
  });
  const quantity = watch("quantity");

  useEffect(() => {
    if (customer) reset({ customer_name: customer.full_name, customer_phone: customer.phone ?? "", quantity: 1, notes: "", redeem_points: false });
  }, [customer, reset]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void loyaltyService.myPoints().then((rows) => {
      const row = rows.find((r) => r.business_slug === offer.business.slug);
      setMyPoints(row?.points ?? 0);
    }).catch(() => null);
  }, [isAuthenticated, offer.business.slug]);

  const onSubmit = async (values: ReservationValues) => {
    setSubmitting(true);
    setServerError(null);
    try {
      if (atActiveLimit) {
        setServerError(`Ya tienes ${RESERVATION_RULES.maxActiveReservations} apartados activos. Recoge o cancela uno antes de apartar otro.`);
        return;
      }
      if (values.quantity > maxQuantity) {
        setServerError(`Solo quedan ${maxQuantity} unidades disponibles para apartar.`);
        return;
      }
      const reservation = await publicService.reserve(offer.public_id, {
        customer_name: values.customer_name,
        customer_phone: values.customer_phone,
        quantity: values.quantity,
        notes: values.notes || undefined,
        redeem_points: Boolean(values.redeem_points),
      });
      const subtotal = reservation.subtotal_cents ?? reservation.offer.price_cents * reservation.quantity;
      const discount = reservation.redeem_discount_cents ?? 0;
      setSuccess({
        code: reservation.public_code,
        quantity: reservation.quantity,
        deadline: reservation.expires_at ?? reservation.pickup_at,
        pointsRedeemed: reservation.points_redeemed ?? 0,
        pointsAwarded: reservation.points_awarded ?? 0,
        subtotal,
        discount,
        amountDue: reservation.amount_due_cents ?? Math.max(subtotal - discount, 0),
      });
      reset();
      await refreshReservations();
      toast.success("Apartado confirmado. Revisa tu hora de recogida.");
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
          <h3 className="mt-3 font-display text-xl font-bold text-white">¡Apartado confirmado!</h3>
          <p className="mt-1 text-sm text-white/85">Tu producto quedó reservado. Llega dentro de los {RESERVATION_RULES.pickupToleranceMinutes} min de tolerancia para recogerlo en tienda.</p>
        </div>
        <div className="p-5">
          <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/60 px-4 py-3 text-center dark:border-brand-700 dark:bg-brand-500/10">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">Código de recogida</p>
            <p className="mt-1 font-display text-2xl font-extrabold tracking-[0.14em] text-brand-900 dark:text-brand-200">{success.code}</p>
          </div>
          <div className="mt-4 flex justify-center">
            <div className="rounded-xl border border-stone-200 bg-white p-2 dark:border-stone-700">
              <QRCodeSVG value={success.code} size={120} level="M" />
            </div>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-stone-500 dark:text-stone-400">Unidades</dt><dd className="font-medium text-stone-800 dark:text-stone-200">{success.quantity}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500 dark:text-stone-400">Subtotal</dt><dd className="font-medium text-stone-800 dark:text-stone-200">{money(success.subtotal)}</dd></div>
            {success.discount > 0 && <div className="flex justify-between gap-3"><dt className="text-stone-500 dark:text-stone-400">Descuento por puntos</dt><dd className="font-medium text-brand-700 dark:text-brand-400">−{money(success.discount)}</dd></div>}
            <div className="flex justify-between gap-3"><dt className="text-stone-500 dark:text-stone-400">Total a pagar en tienda</dt><dd className="font-bold text-stone-900 dark:text-white">{money(success.amountDue)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500 dark:text-stone-400">Límite de recogida</dt><dd className="font-medium text-stone-800 dark:text-stone-200">{new Date(success.deadline).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-stone-500 dark:text-stone-400">Tiempo restante</dt><dd className="font-medium text-amber-600 dark:text-amber-400">{deadlineCountdown.expired ? "Vencido" : deadlineCountdown.label}</dd></div>
            {success.pointsRedeemed > 0 && <div className="flex justify-between gap-3"><dt className="text-stone-500 dark:text-stone-400">Puntos canjeados</dt><dd className="font-medium text-brand-700 dark:text-brand-400">-{success.pointsRedeemed} pts</dd></div>}
          </dl>
          <div className="mt-5 flex flex-col gap-2">
            <Link to={`/reserva/${success.code}`}><Button className="w-full">Ver el estado de mi pedido</Button></Link>
            <Button variant="outline" className="w-full gap-2" onClick={() => { void navigator.clipboard.writeText(success.code); toast.success("Código copiado"); }}>
              <Copy className="h-4 w-4" /> Copiar código
            </Button>
            {offer.business.whatsapp && (
              <a href={whatsappLink(offer.business.whatsapp, `Hola ${offer.business.name}, aparté ${success.quantity} de "${offer.title}" con el código ${success.code}. Voy a recogerlo.`)} target="_blank" rel="noreferrer">
                <Button variant="ghost" className="w-full gap-2 text-emerald-700 dark:text-emerald-400"><MessageCircle className="h-4 w-4" /> Avisar por WhatsApp</Button>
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
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Para apartar necesitas una cuenta de cliente. Es gratis y te permite ver tus códigos QR, historial y puntos.</p>
        <div className="mt-4 flex flex-col gap-2">
          <Link to="/cliente/registro"><Button className="w-full">Crear cuenta gratis</Button></Link>
          <Link to="/cliente/login"><Button variant="outline" className="w-full">Ya tengo cuenta</Button></Link>
        </div>
      </div>
    );
  }

  if (unavailable) {
    return (
      <div className="surface p-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400"><Clock3 className="h-5 w-5" /></div>
        <h3 className="mt-3 font-display text-lg font-semibold">{offer.status === "expired" ? "Oferta vencida" : offer.status === "sold_out" || offer.available_units <= 0 ? "Oferta apartada" : "Sin unidades disponibles"}</h3>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{offer.status === "expired" ? "Esta oferta ya venció. Explora otras ofertas activas." : "Las unidades disponibles ya fueron apartadas por otros clientes. Explora otras ofertas activas."}</p>
        <Link to="/ofertas" className="mt-4 block"><Button variant="outline" className="w-full">Ver otras ofertas</Button></Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="surface p-5" noValidate>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">Aparta tu oferta</h3>
        <span className="text-xs font-medium text-amber-600 dark:text-amber-400">{countdown.label}</span>
      </div>
      <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">Apartado inmediato. Pagas al recoger en tienda y tienes <span className="font-semibold">{RESERVATION_RULES.pickupToleranceMinutes} min</span> de tolerancia.</p>

      <div className="mt-4 space-y-3.5">
        <Field label="Nombre completo" htmlFor="customer_name" error={errors.customer_name?.message} required>
          <Input id="customer_name" placeholder="María López" autoComplete="name" {...register("customer_name")} />
        </Field>

        <Field label="Teléfono / WhatsApp" htmlFor="customer_phone" error={errors.customer_phone?.message} hint="Lo usamos solo para coordinar tu recogida." required>
          <Input id="customer_phone" inputMode="tel" maxLength={10} placeholder="9991234567" autoComplete="tel" {...register("customer_phone")} />
        </Field>

        <Field label="Unidades" htmlFor="quantity" error={errors.quantity?.message} required>
          <div className="flex h-11 items-center rounded-xl border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-950/60">
            <button type="button" className="h-full px-3 text-lg text-stone-500 transition hover:text-stone-900 disabled:opacity-40 dark:hover:text-white" onClick={() => setValue("quantity", Math.max(1, Number(quantity || 1) - 1), { shouldValidate: true })} disabled={Number(quantity || 1) <= 1} aria-label="Quitar una unidad">−</button>
            <input id="quantity" type="number" min={1} max={maxQuantity} inputMode="numeric" className="h-full w-full min-w-0 bg-transparent text-center text-sm font-semibold text-stone-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none dark:text-stone-100" {...register("quantity", { valueAsNumber: true })} />
            <button type="button" className="h-full px-3 text-lg text-stone-500 transition hover:text-stone-900 disabled:opacity-40 dark:hover:text-white" onClick={() => setValue("quantity", Math.min(maxQuantity, Number(quantity || 1) + 1), { shouldValidate: true })} disabled={Number(quantity || 1) >= maxQuantity} aria-label="Agregar una unidad">+</button>
          </div>
          <p className="mt-1 text-[11px] text-stone-400">Máx. {maxQuantity} por apartado · {RESERVATION_RULES_TEXT}</p>
        </Field>

        <Field label="Nota para el comercio" htmlFor="notes" error={errors.notes?.message}>
          <Textarea id="notes" placeholder="Ej. Paso en 20 minutos, ¿me lo guardan en caja?" className="min-h-[72px]" {...register("notes")} />
        </Field>

        {canRedeem && (
          <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3 text-sm dark:border-brand-800 dark:bg-brand-500/10">
            <label className="flex items-start gap-2">
              <input type="checkbox" className="mt-1" {...register("redeem_points")} disabled={myPoints < (offer.redeem_points_cost ?? 0)} />
              <span>
                <span className="font-medium text-stone-800 dark:text-stone-100">Canjear {offer.redeem_points_cost} puntos</span>
                <span className="block text-xs text-stone-500 dark:text-stone-400">{offer.redeem_benefit || "Aplicar beneficio de canje en esta oferta."} · Tienes {myPoints} pts.</span>
                {myPoints < (offer.redeem_points_cost ?? 0) && <span className="block text-xs text-amber-600">No tienes puntos suficientes.</span>}
              </span>
            </label>
          </div>
        )}
        {(offer.points_enabled ?? true) && (
          <p className="text-[11px] text-stone-500 dark:text-stone-400">Al recoger este pedido puedes ganar {offer.points_award > 0 ? `${offer.points_award} puntos` : "puntos según la regla del negocio"}.</p>
        )}

        {atActiveLimit && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            Ya tienes {RESERVATION_RULES.maxActiveReservations} apartados activos. Recoge o cancela uno antes de apartar otro.
          </p>
        )}

        {serverError && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{serverError}</p>}

        <div className="rounded-xl bg-stone-50 p-3 text-[11px] leading-relaxed text-stone-500 dark:bg-stone-800/60 dark:text-stone-400">
          <p className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400" />Al apartar, la unidad se reserva de inmediato. Respeta los {RESERVATION_RULES.pickupToleranceMinutes} min de tolerancia para recoger; después, el apartado puede vencer.</p>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={submitting} disabled={atActiveLimit}>Apartar ahora · {money(offer.price_cents)} c/u</Button>
        <p className="text-center text-[11px] text-stone-400 dark:text-stone-500">Quedan {offer.available_units} unidades disponibles</p>
      </div>
    </form>
  );
}
