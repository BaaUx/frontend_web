import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { CATEGORIES } from "@/lib/constants";
import { errorMessage } from "@/lib/utils";
import { offersService, uploadsService } from "@/services/offers.service";
import { branchService } from "@/services/saas.service";
import type { Offer } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const schema = z
  .object({
    title: z.string().min(3, "Escribe un título de al menos 3 caracteres.").max(140, "Máximo 140 caracteres."),
    description: z.string().max(1000, "Máximo 1000 caracteres.").optional(),
    category: z.string().min(1, "Elige una categoría."),
    price: z
      .string()
      .min(1, "Escribe el precio de oferta.")
      .refine((value) => Number(value) > 0, "El precio debe ser mayor a cero."),
    original_price: z
      .string()
      .min(1, "Escribe el precio normal.")
      .refine((value) => Number(value) > 0, "El precio debe ser mayor a cero."),
    stock: z
      .string()
      .min(1, "Escribe cuántas unidades tienes.")
      .refine((value) => Number.isInteger(Number(value)) && Number(value) >= 1, "Usa un número entero mayor a cero."),
    branch_id: z.string().optional(),
    max_per_customer: z
      .string()
      .optional()
      .refine((value) => !value || (Number.isInteger(Number(value)) && Number(value) >= 0), "Usa 0 para sin límite."),
    payment_mode: z.enum(["in_store", "prepaid"]).default("in_store"),
    points_enabled: z.boolean().default(true),
    points_award: z.string().optional(),
    redeem_enabled: z.boolean().default(false),
    redeem_points_cost: z.string().optional(),
    redeem_benefit: z.string().max(255, "Máximo 255 caracteres.").optional(),
    expires_at: z.string().min(1, "Elige cuándo vence la oferta."),
    pickup_note: z.string().max(255, "Máximo 255 caracteres.").optional(),
  })
  .refine((values) => Number(values.original_price) >= Number(values.price), {
    message: "El precio original no puede ser menor al de oferta.",
    path: ["original_price"],
  })
  .refine((values) => {
    const [hh, mm] = values.expires_at.split(":").map(Number);
    const expires = new Date();
    expires.setHours(hh ?? 0, mm ?? 0, 0, 0);
    return expires.getTime() > Date.now();
  }, {
    message: "La hora de vigencia debe ser posterior a este momento.",
    path: ["expires_at"],
  });

type FormValues = z.infer<typeof schema>;

function toTimeValue(value: Date | string): string {
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function defaultExpiryTime(): string {
  const d = new Date(Date.now() + 240 * 60_000);
  const end = new Date();
  end.setHours(23, 59, 0, 0);
  return toTimeValue(d > end ? end : d);
}

interface OfferFormModalProps {
  open: boolean;
  offer?: Offer | null;
  onClose: () => void;
  onSaved: (offer: Offer) => void;
}

export function OfferFormModal({ open, offer, onClose, onSaved }: OfferFormModalProps) {
  const isEdit = Boolean(offer);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [branches, setBranches] = useState<{ id: number; name: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      category: "Frutas",
      price: "",
      original_price: "",
      stock: "1",
      branch_id: "",
      max_per_customer: "0",
      payment_mode: "in_store",
      points_enabled: true,
      points_award: "0",
      redeem_enabled: false,
      redeem_points_cost: "0",
      redeem_benefit: "",
      expires_at: defaultExpiryTime(),
      pickup_note: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    branchService.list().then((list) => setBranches(list)).catch(() => setBranches([]));
    if (offer) {
      reset({
        title: offer.title,
        description: offer.description ?? "",
        category: offer.category,
        price: String(offer.price_cents / 100),
        original_price: String(offer.original_price_cents / 100),
        stock: String(offer.stock),
        branch_id: offer.branch_id ? String(offer.branch_id) : "",
        max_per_customer: String(offer.max_per_customer ?? 0),
        payment_mode: (offer.payment_mode ?? "in_store") as "in_store" | "prepaid",
        points_enabled: offer.points_enabled ?? true,
        points_award: String(offer.points_award ?? 0),
        redeem_enabled: offer.redeem_enabled ?? false,
        redeem_points_cost: String(offer.redeem_points_cost ?? 0),
        redeem_benefit: offer.redeem_benefit ?? "",
        expires_at: toTimeValue(offer.expires_at),
        pickup_note: offer.pickup_note ?? "",
      });
      setImageUrl(offer.image_url);
    } else {
      reset({
        title: "",
        description: "",
        category: "Frutas",
        price: "",
        original_price: "",
        stock: "1",
        branch_id: "",
      max_per_customer: "0",
        payment_mode: "in_store",
        points_enabled: true,
        points_award: "0",
        redeem_enabled: false,
        redeem_points_cost: "0",
        redeem_benefit: "",
        expires_at: defaultExpiryTime(),
        pickup_note: "",
      });
      setImageUrl(null);
    }
  }, [open, offer, reset]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("La imagen supera el límite de 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const result = await uploadsService.image(file);
      setImageUrl(result.url);
      toast.success("Imagen lista");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    const payload = {
      title: values.title.trim(),
      description: values.description?.trim() || null,
      category: values.category,
      image_url: imageUrl,
      price_cents: Math.round(Number(values.price) * 100),
      original_price_cents: Math.round(Number(values.original_price) * 100),
      stock: Number(values.stock),
      branch_id: values.branch_id ? Number(values.branch_id) : null,
      max_per_customer: Number(values.max_per_customer || 0),
      payment_mode: values.payment_mode,
      points_enabled: values.points_enabled,
      points_award: Number(values.points_award || 0),
      redeem_enabled: values.redeem_enabled,
      redeem_points_cost: Number(values.redeem_points_cost || 0),
      redeem_benefit: values.redeem_benefit?.trim() || null,
      pickup_note: values.pickup_note?.trim() || null,
      expires_at: (() => {
        const [hh, mm] = values.expires_at.split(":").map(Number);
        const d = new Date();
        d.setHours(hh ?? 0, mm ?? 0, 0, 0);
        return d.toISOString();
      })(),
    };
    try {
      const saved = isEdit && offer
        ? await offersService.update(offer.id, payload)
        : await offersService.create(payload);
      toast.success(isEdit ? "Oferta actualizada" : "Oferta publicada");
      onSaved(saved);
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? "Editar oferta" : "Nueva oferta"}
      description={
        isEdit
          ? "Los cambios se reflejan de inmediato en el enlace público."
          : "Con estos datos generamos el flyer y el enlace con QR."
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button form="offer-form" type="submit" loading={saving}>
            {isEdit ? "Guardar cambios" : "Publicar oferta"}
          </Button>
        </>
      }
    >
      <form id="offer-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <span className="label-base">Imagen del producto</span>
          <div className="flex items-center gap-3">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-dashed border-stone-300 bg-stone-50 dark:border-stone-700 dark:bg-stone-800/60">
              {imageUrl ? (
                <img src={imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-stone-400">
                  <ImagePlus className="h-6 w-6" />
                </span>
              )}
              {uploading && (
                <span className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-stone-900/70">
                  <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => void handleFile(event.target.files?.[0])}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                  loading={uploading}
                >
                  Subir foto
                </Button>
                {imageUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1 text-rose-600 dark:text-rose-400"
                    onClick={() => setImageUrl(null)}
                  >
                    <X className="h-3.5 w-3.5" /> Quitar
                  </Button>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-stone-500 dark:text-stone-400">
                JPG, PNG o WebP · máximo 5 MB. Si no subes foto usamos un respaldo visual.
              </p>
            </div>
          </div>
        </div>

        <Field label="Título" htmlFor="title" error={errors.title?.message} required>
          <Input id="title" placeholder="Mango Ataulfo de temporada · 2 kg" {...register("title")}  maxLength={140} />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Categoría" htmlFor="category" error={errors.category?.message} required>
            <Select id="category" {...register("category")}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Unidades disponibles" htmlFor="stock" error={errors.stock?.message} required>
            <Input id="stock" type="number" min={1} inputMode="numeric" {...register("stock")}  maxLength={180} />
          </Field>
        </div>

        <Field label="Sucursal" htmlFor="branch_id" hint="Si no eliges, se usa la sucursal principal.">
          <Select id="branch_id" {...register("branch_id")}>
            <option value="">Sucursal principal</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Máx. por cliente" htmlFor="max_per_customer" error={errors.max_per_customer?.message} hint="0 = sin límite.">
            <Input id="max_per_customer" type="number" min={0} inputMode="numeric" {...register("max_per_customer")}  maxLength={180} />
          </Field>
          <Field label="Forma de pago" htmlFor="payment_mode" error={errors.payment_mode?.message} required>
            <Select id="payment_mode" {...register("payment_mode")}>
              <option value="in_store">Pago en tienda</option>
              <option value="prepaid">Pago anticipado (próximamente)</option>
            </Select>
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Precio de oferta (MXN)"
            htmlFor="price"
            error={errors.price?.message}
            required
          >
            <Input
              id="price"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              placeholder="45.00"
              {...register("price")}
            />
          </Field>
          <Field
            label="Precio normal (MXN)"
            htmlFor="original_price"
            error={errors.original_price?.message}
            hint="Se muestra tachado para evidenciar el ahorro."
            required
          >
            <Input
              id="original_price"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              placeholder="70.00"
              {...register("original_price")}
            />
          </Field>
        </div>

        <Field label="Hora límite hoy" htmlFor="expires_at" error={errors.expires_at?.message} hint="Las ofertas flash vencen el mismo día." required>
          <Input id="expires_at" type="time" {...register("expires_at")} />
        </Field>

        <Field label="Descripción" htmlFor="description" error={errors.description?.message}>
          <Textarea
            id="description"
            placeholder="Qué incluye, por qué está en oferta, para qué sirve…"
            {...register("description")}
          />
        </Field>

        <div className="rounded-2xl border border-stone-200 p-4 dark:border-stone-700">
          <p className="text-sm font-semibold text-stone-900 dark:text-white">Puntos de fidelidad</p>
          <p className="mt-1 text-xs text-stone-500">Configura si esta oferta otorga o permite canjear puntos.</p>
          <div className="mt-3 space-y-3">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("points_enabled")} /> Otorga puntos al recoger</label>
            <Field label="Puntos que otorga" htmlFor="points_award" hint="0 = usar regla general del negocio.">
              <Input id="points_award" type="number" min={0} inputMode="numeric" {...register("points_award")} />
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("redeem_enabled")} /> Permite canje de puntos</label>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Puntos para canjear" htmlFor="redeem_points_cost">
                <Input id="redeem_points_cost" type="number" min={0} inputMode="numeric" {...register("redeem_points_cost")} />
              </Field>
              <Field label="Beneficio de canje" htmlFor="redeem_benefit">
                <Input id="redeem_benefit" placeholder="Ej. 10% de descuento" {...register("redeem_benefit")} />
              </Field>
            </div>
          </div>
        </div>

        <Field
          label="Indicaciones para recoger"
          htmlFor="pickup_note"
          error={errors.pickup_note?.message}
          hint="Horario o punto de entrega dentro de la tienda."
        >
          <Input
            id="pickup_note"
            placeholder="Recoge hoy de 9:00 a 19:00 en el mostrador principal."
            {...register("pickup_note")}
          />
        </Field>
      </form>
    </Modal>
  );
}
