import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { CATEGORIES } from "@/lib/constants";
import { downscaleImage } from "@/lib/image-upload";
import { cn, errorMessage, money, resolveMediaUrl } from "@/lib/utils";
import { offersService, uploadsService } from "@/services/offers.service";
import { branchService } from "@/services/saas.service";
import type { Offer } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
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
    expires_at: z.string().min(1, "Elige cuándo vence la oferta."),
    expires_day: z.enum(["today", "tomorrow"]).default("today"),
    pickup_note: z.string().max(255, "Máximo 255 caracteres.").optional(),
  })
  .refine((values) => Number(values.original_price) >= Number(values.price), {
    message: "El precio original no puede ser menor al de oferta.",
    path: ["original_price"],
  })
  .refine((values) => {
    const [hh, mm] = values.expires_at.split(":").map(Number);
    const expires = new Date();
    if (values.expires_day === "tomorrow") expires.setDate(expires.getDate() + 1);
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

function dayValueForDate(value: string): "today" | "tomorrow" {
  const target = new Date(value);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return target.toDateString() === tomorrow.toDateString() ? "tomorrow" : "today";
}

function resolveDraftExpiry(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const timeMatch = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(trimmed);
  if (timeMatch) {
    const hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2]);
    if (hours > 23 || minutes > 59) return null;
    const candidate = new Date();
    candidate.setHours(hours, minutes, 0, 0);
    return candidate.getTime() > Date.now() ? toTimeValue(candidate) : null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.toDateString() !== new Date().toDateString() || parsed.getTime() <= Date.now()) return null;
  return toTimeValue(parsed);
}

interface SpeechAlternativeLike {
  readonly transcript: string;
}

interface SpeechResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechAlternativeLike;
}

interface SpeechResultListLike {
  readonly length: number;
  [index: number]: SpeechResultLike;
}

interface SpeechResultEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechResultListLike;
}

interface SpeechErrorEventLike extends Event {
  readonly error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechResultEventLike) => void) | null;
  onerror: ((event: SpeechErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

interface SpeechWindow {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

function getSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const speechWindow = window as unknown as SpeechWindow;
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

type FormStep = 1 | 2;

function parseCents(value: string): number {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) : 0;
}

const formSteps: { id: FormStep; label: string }[] = [
  { id: 1, label: "Paso 1: Foto con IA" },
  { id: 2, label: "Paso 2: Detalles y precio" },
];

function StepIndicator({ step }: { step: FormStep }) {
  return (
    <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-stone-200 bg-stone-50 p-1.5 dark:border-stone-800 dark:bg-stone-950/50">
      {formSteps.map((item) => {
        const active = step === item.id;
        const done = step > item.id;
        return (
          <div
            key={item.id}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-xl px-2.5 py-2 transition",
              active
                ? "bg-white shadow-sm ring-1 ring-stone-200/80 dark:bg-stone-900 dark:ring-stone-700"
                : "opacity-70",
            )}
          >
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                active
                  ? "bg-brand-600 text-white"
                  : done
                    ? "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
                    : "bg-stone-200 text-stone-500 dark:bg-stone-800 dark:text-stone-400",
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : item.id}
            </span>
            <span
              className={cn(
                "text-[11px] font-semibold leading-tight sm:text-xs",
                active ? "text-stone-900 dark:text-white" : "text-stone-500 dark:text-stone-400",
              )}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

interface OfferFormModalProps {
  open: boolean;
  offer?: Offer | null;
  onClose: () => void;
  onSaved: (offer: Offer) => void;
}

export function OfferFormModal({ open, offer, onClose, onSaved }: OfferFormModalProps) {
  const isEdit = Boolean(offer);
  const { business } = useAuth();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [step, setStep] = useState<FormStep>(1);
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [branches, setBranches] = useState<{ id: number; name: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const aiRequestRef = useRef(0);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechBaseRef = useRef("");
  const speechFinalRef = useRef("");
  const speechLiveRef = useRef("");
  const draftOnStopRef = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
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
      expires_at: defaultExpiryTime(),
      expires_day: "today",
      pickup_note: "",
    },
  });

  useEffect(() => {
    setSpeechSupported(getSpeechRecognition() !== null);
    return () => {
      draftOnStopRef.current = false;
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    };
  }, []);

  useEffect(() => {
    aiRequestRef.current += 1;
    draftOnStopRef.current = false;
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreviewUrl(null);
    setListening(false);
    if (!open) {
      setGeneratingDraft(false);
      return;
    }
    setImageFile(null);
    setAiPrompt("");
    setGeneratingDraft(false);
    setStep(offer ? 2 : 1);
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
        expires_at: toTimeValue(offer.expires_at),
        expires_day: dayValueForDate(offer.expires_at),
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
        expires_at: defaultExpiryTime(),
        expires_day: "today",
        pickup_note: "",
      });
      setImageUrl(null);
    }
  }, [open, offer, reset]);

  const updatePreview = (file: File | null) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = file ? URL.createObjectURL(file) : null;
    setPreviewUrl(previewRef.current);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (business?.is_demo) {
      toast.error("En modo demostración no se pueden subir fotos nuevas");
      return;
    }

    // Vista previa inmediata con el archivo original, antes de comprimir o subir.
    updatePreview(file);
    setUploading(true);
    try {
      const prepared = await downscaleImage(file);
      if (prepared.size > 5 * 1024 * 1024) {
        throw new Error("La imagen comprimida supera el límite de 5 MB. Intenta con otra foto.");
      }
      // Se reemplaza por la vista previa del archivo ya procesado (sigue siendo local).
      updatePreview(prepared);
      const result = await uploadsService.image(prepared);
      setImageUrl(result.url);
      setImageFile(prepared);
      toast.success("Imagen lista");
    } catch (error) {
      updatePreview(null);
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  const displayImage = previewUrl ?? resolveMediaUrl(imageUrl);
  const expiresDay = watch("expires_day");
  const expiresTime = watch("expires_at");
  const stockValue = watch("stock");
  const priceValue = watch("price");
  const originalPriceValue = watch("original_price");
  const missingSchedule = !business?.opens_at || !business?.closes_at;
  const scheduleBlocked = !isEdit && missingSchedule;

  const priceCents = parseCents(priceValue);
  const originalPriceCents = parseCents(originalPriceValue);
  const savingsCents = originalPriceCents > priceCents ? originalPriceCents - priceCents : 0;
  const savingsPct = savingsCents > 0 ? Math.round((savingsCents / originalPriceCents) * 100) : 0;

  const twoHourTarget = new Date(Date.now() + 2 * 60 * 60_000);
  const twoHourDay: "today" | "tomorrow" =
    twoHourTarget.toDateString() === new Date().toDateString() ? "today" : "tomorrow";
  const twoHourTime = toTimeValue(twoHourTarget);

  const chooseExpiry = (time: string, day: "today" | "tomorrow") => {
    setValue("expires_at", time, { shouldValidate: true });
    setValue("expires_day", day, { shouldValidate: true });
  };

  const isExpiryChoice = (time: string, day: "today" | "tomorrow") =>
    expiresTime === time && expiresDay === day;

  const generateDraft = async (promptOverride?: string) => {
    if (generatingDraft) return;
    if (business?.is_demo) {
      toast.error("La IA está desactivada en la cuenta demo.");
      return;
    }
    if (scheduleBlocked) {
      toast.error("Configura tu horario de atención antes de publicar ofertas.");
      return;
    }
    const prompt = (promptOverride ?? aiPrompt).trim();
    if (!prompt && !imageFile) {
      toast.error("Escribe una descripción, dicta o sube una foto para generar el borrador.");
      return;
    }

    const requestId = ++aiRequestRef.current;
    setGeneratingDraft(true);
    try {
      // `imageFile` ya viene comprimido a JPEG por `handleFile`.
      const image = imageFile ?? undefined;
      const draft = await offersService.aiDraft({ prompt: prompt || undefined, image });
      if (requestId !== aiRequestRef.current) return;
      setValue("title", draft.title, { shouldValidate: true });
      if (draft.description?.trim()) {
        setValue("description", draft.description.trim(), { shouldValidate: true });
      }
      setValue("price", (draft.price_cents / 100).toString(), { shouldValidate: true });
      setValue("original_price", (draft.original_price_cents / 100).toString(), { shouldValidate: true });
      setValue("stock", String(draft.stock), { shouldValidate: true });
      const expiry = resolveDraftExpiry(draft.expires_time_local);
      if (expiry) {
        setValue("expires_at", expiry, { shouldValidate: true });
        setValue("expires_day", "today", { shouldValidate: true });
      }
      toast.success("Borrador listo. Revisa los datos y publica");
      setStep(2);
    } catch (error) {
      if (requestId === aiRequestRef.current) toast.error(errorMessage(error));
    } finally {
      if (requestId === aiRequestRef.current) setGeneratingDraft(false);
    }
  };

  const startDictation = () => {
    const Recognition = getSpeechRecognition();
    if (!Recognition) return;

    recognitionRef.current?.abort();
    const recognition = new Recognition();
    recognition.lang = "es-MX";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    speechBaseRef.current = aiPrompt.trim();
    speechFinalRef.current = "";
    speechLiveRef.current = "";
    draftOnStopRef.current = true;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      let finalText = speechFinalRef.current;
      let interimText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) finalText += transcript;
        else interimText += transcript;
      }
      speechFinalRef.current = finalText;
      const combined = [speechBaseRef.current, finalText.trim(), interimText.trim()]
        .filter(Boolean)
        .join(" ")
        .trim();
      speechLiveRef.current = combined;
      setAiPrompt(combined);
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === "aborted") draftOnStopRef.current = false;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        toast.error("Permiso de micrófono denegado. Habilítalo en tu navegador.");
      } else if (event.error !== "aborted" && event.error !== "no-speech") {
        toast.error("No pudimos escucharte. Intenta de nuevo.");
      }
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
      const finalText = speechFinalRef.current.trim();
      const text = finalText
        ? [speechBaseRef.current, finalText].filter(Boolean).join(" ").trim()
        : speechLiveRef.current.trim();
      if (text) setAiPrompt(text);
      if (draftOnStopRef.current && text) {
        draftOnStopRef.current = false;
        void generateDraft(text);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      recognitionRef.current = null;
      toast.error("No pudimos iniciar el dictado. Revisa el permiso del micrófono.");
    }
  };

  const stopDictation = (requestDraft: boolean) => {
    draftOnStopRef.current = requestDraft;
    const recognition = recognitionRef.current;
    if (!recognition) {
      setListening(false);
      return;
    }
    try {
      recognition.stop();
    } catch {
      recognitionRef.current = null;
      setListening(false);
    }
  };

  const toggleDictation = () => {
    if (listening) {
      stopDictation(true);
      return;
    }
    startDictation();
  };

  const onSubmit = async (values: FormValues) => {
    if (scheduleBlocked) {
      toast.error("Configura tu horario de atención antes de publicar ofertas.");
      return;
    }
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
      pickup_note: values.pickup_note?.trim() || null,
      expires_at: (() => {
        const [hh, mm] = values.expires_at.split(":").map(Number);
        const d = new Date();
        if (values.expires_day === "tomorrow") d.setDate(d.getDate() + 1);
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
          {!scheduleBlocked && step === 2 && (
            <Button form="offer-form" type="submit" loading={saving}>
              {isEdit ? "Guardar cambios" : "Publicar oferta"}
            </Button>
          )}
        </>
      }
    >
      <form id="offer-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <StepIndicator step={step} />

        {scheduleBlocked && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/25 dark:bg-amber-500/10"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-amber-900 dark:text-amber-200">
                  Configura tu horario antes de publicar
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-800/90 dark:text-amber-200/80">
                  Necesitamos tu hora de apertura y cierre para que tus clientes sepan cuándo pasar a
                  recoger. Es un paso de un minuto y evita ofertas sin vigencia clara.
                </p>
                <Link to="/app/ajustes" className="mt-3 inline-block">
                  <Button type="button" size="sm" className="gap-1.5">
                    Configurar horario en Ajustes
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {step === 1 && !scheduleBlocked && (
          <div className="space-y-4">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const selected = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                void handleFile(selected);
              }}
            />
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(event) => {
                const selected = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                void handleFile(selected);
              }}
            />

            <div className="overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-700">
              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                disabled={uploading}
                className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-stone-50 text-left transition hover:bg-stone-100/80 dark:bg-stone-950/60 dark:hover:bg-stone-900"
              >
                {displayImage ? (
                  <>
                    <img
                      src={displayImage}
                      alt="Vista previa del producto"
                      className="h-full w-full object-contain object-center"
                    />
                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-stone-950/60 py-2.5 text-xs font-semibold text-white backdrop-blur-sm">
                      <Camera className="h-3.5 w-3.5" /> Toca para cambiar la foto
                    </span>
                  </>
                ) : (
                  <span className="flex flex-col items-center gap-2 px-6 text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                      <ImagePlus className="h-7 w-7" />
                    </span>
                    <span className="font-display text-sm font-semibold text-stone-800 dark:text-stone-100">
                      Toma o sube una foto de tu producto
                    </span>
                    <span className="max-w-xs text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                      Una foto clara ayuda a que la IA entienda qué vendes y arme el borrador por ti.
                    </span>
                  </span>
                )}
                {uploading && (
                  <span className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-stone-950/50">
                    <Loader2 className="h-6 w-6 animate-spin text-brand-600 dark:text-brand-400" />
                  </span>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 p-2.5 dark:border-stone-700">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => cameraRef.current?.click()}
                    disabled={uploading}
                  >
                    <Camera className="h-3.5 w-3.5" /> Tomar foto
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                  >
                    <ImagePlus className="h-3.5 w-3.5" /> Subir
                  </Button>
                </div>
                {displayImage && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1 text-rose-600 dark:text-rose-400"
                    disabled={uploading}
                    onClick={() => {
                      setImageUrl(null);
                      setImageFile(null);
                      updatePreview(null);
                    }}
                  >
                    <X className="h-3.5 w-3.5" /> Quitar
                  </Button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              La foto es lo primero que ve el cliente en el flyer. JPG, PNG o WebP · máximo 5 MB.
            </p>

            <Field
              label="Nota o dictado (opcional)"
              htmlFor="ai_prompt"
              hint="Ej. Son 6 piezas, las doy a mitad de precio. Puedes escribirlo o dictarlo con el micrófono."
            >
              <div className="flex gap-2">
                <Input
                  id="ai_prompt"
                  value={aiPrompt}
                  onChange={(event) => setAiPrompt(event.target.value)}
                  placeholder="Ej. Son 6 piezas, las doy a mitad de precio"
                  maxLength={300}
                  disabled={generatingDraft}
                  className="bg-white dark:bg-stone-950"
                  enterKeyHint="done"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") event.preventDefault();
                  }}
                />
                {speechSupported && (
                  <Button
                    type="button"
                    variant={listening ? "danger" : "outline"}
                    className={cn("shrink-0 gap-2", listening && "animate-pulse")}
                    onClick={toggleDictation}
                    disabled={generatingDraft || uploading}
                    aria-label={listening ? "Detener dictado" : "Dictar la oferta con voz"}
                    aria-pressed={listening}
                    title={listening ? "Detener dictado" : "Dictar con voz"}
                  >
                    {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    <span className="hidden sm:inline">{listening ? "Detener" : "Dictar"}</span>
                  </Button>
                )}
              </div>
            </Field>

            {listening && (
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
                </span>
                Escuchando… vuelve a tocar el micrófono para analizar con IA.
              </p>
            )}

            <div className="space-y-2">
              <Button
                type="button"
                size="lg"
                className="h-12 w-full gap-2"
                onClick={() => {
                  if (listening) stopDictation(true);
                  else void generateDraft();
                }}
                loading={generatingDraft}
                disabled={
                  business?.is_demo ||
                  uploading ||
                  generatingDraft ||
                  (!imageFile && !aiPrompt.trim())
                }
              >
                {!generatingDraft && <Sparkles className="h-4 w-4" />}
                {generatingDraft
                  ? "Analizando producto con IA..."
                  : "Analizar foto con IA y continuar"}
              </Button>
              {business?.is_demo && (
                <p className="text-center text-[11px] text-stone-500 dark:text-stone-400">
                  La IA está desactivada en la cuenta demo. Puedes continuar manualmente.
                </p>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => setStep(2)}
                disabled={generatingDraft}
              >
                Continuar sin IA (llenar manual)
              </Button>
            </div>
          </div>
        )}

        {step === 2 && !scheduleBlocked && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 transition hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Volver a foto / IA
            </button>

            <Field
              label="¿Qué producto o paquete vas a ofrecer?"
              htmlFor="title"
              error={errors.title?.message}
              hint="Usa un nombre claro que tus vecinos reconozcan rápido. Ej: Charola de 6 conchas recién horneadas"
              required
            >
              <Input
                id="title"
                placeholder="Charola de 6 conchas recién horneadas"
                {...register("title")}
                maxLength={140}
              />
            </Field>

            <Field label="Categoría" htmlFor="category" error={errors.category?.message} required>
              <Select id="category" {...register("category")}>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Precio normal en tu mostrador ($ MXN)"
                htmlFor="original_price"
                error={errors.original_price?.message}
                hint="Lo que cuesta este producto normalmente sin descuento"
                required
              >
                <Input
                  id="original_price"
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  placeholder="70.00"
                  maxLength={12}
                  {...register("original_price")}
                />
              </Field>
              <Field
                label="Precio especial baaUx hoy ($ MXN)"
                htmlFor="price"
                error={errors.price?.message}
                hint="Debe ser menor al precio normal (recomendamos 30% a 50% menos)"
                required
              >
                <Input
                  id="price"
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  placeholder="45.00"
                  maxLength={12}
                  {...register("price")}
                />
                {savingsCents > 0 && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200/80 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/20">
                    <Check className="h-3 w-3" />
                    Ahorro {savingsPct}% · {money(savingsCents)}
                  </span>
                )}
              </Field>
            </div>

            <Field
              label="¿Cuántas unidades apartas para vender por baaUx?"
              htmlFor="stock"
              error={errors.stock?.message}
              hint="Publica solo una parte de tu inventario; deja el resto libre para venta directa en vitrina"
              required
            >
              <div className="flex flex-wrap gap-1.5">
                {[3, 5, 10, 20].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setValue("stock", String(amount), { shouldValidate: true })}
                    className={cn("chip", Number(stockValue) === amount && "chip-active")}
                  >
                    {amount}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const input = document.getElementById("stock");
                    if (input instanceof HTMLInputElement) {
                      input.focus();
                      input.select();
                    }
                  }}
                  className="chip"
                >
                  Otro
                </button>
              </div>
              <Input
                id="stock"
                type="number"
                min={1}
                inputMode="numeric"
                className="mt-2"
                maxLength={180}
                {...register("stock")}
              />
            </Field>

            <Field
              label="¿Hasta qué hora pueden pasar a recogerlo?"
              htmlFor="expires_at"
              error={errors.expires_at?.message}
              hint="Los clientes tienen 1 hora para recoger dentro de tu horario de atención"
              required
            >
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => chooseExpiry(twoHourTime, twoHourDay)}
                  className={cn("chip", isExpiryChoice(twoHourTime, twoHourDay) && "chip-active")}
                >
                  En 2 h
                </button>
                <button
                  type="button"
                  onClick={() => chooseExpiry("18:00", "today")}
                  className={cn("chip", isExpiryChoice("18:00", "today") && "chip-active")}
                >
                  6:00 PM
                </button>
                <button
                  type="button"
                  onClick={() => chooseExpiry("20:00", "today")}
                  className={cn("chip", isExpiryChoice("20:00", "today") && "chip-active")}
                >
                  8:00 PM
                </button>
                <button
                  type="button"
                  onClick={() => chooseExpiry(business?.closes_at ?? "21:00", "today")}
                  className={cn(
                    "chip",
                    isExpiryChoice(business?.closes_at ?? "21:00", "today") && "chip-active",
                  )}
                >
                  Al cierre
                </button>
                <button
                  type="button"
                  onClick={() => chooseExpiry(business?.closes_at ?? "21:00", "tomorrow")}
                  className={cn(
                    "chip",
                    isExpiryChoice(business?.closes_at ?? "21:00", "tomorrow") && "chip-active",
                  )}
                >
                  Mañana al cierre
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Input
                  id="expires_at"
                  type="time"
                  className="min-w-[120px] flex-1"
                  {...register("expires_at")}
                />
              </div>
              <p className="mt-1 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                Vence {expiresDay === "tomorrow" ? "mañana" : "hoy"} a las {expiresTime || "—"}.
              </p>
            </Field>

            <details className="group rounded-2xl border border-stone-200 dark:border-stone-700">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                <span className="text-sm font-semibold text-stone-700 dark:text-stone-200">
                  Opciones avanzadas (descripción opcional, sucursal, forma de pago)
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-stone-400 transition group-open:rotate-180" />
              </summary>
              <div className="space-y-3 border-t border-stone-200 px-4 py-4 dark:border-stone-700">
                <Field
                  label="Descripción (opcional)"
                  htmlFor="description"
                  error={errors.description?.message}
                  hint="Cuenta qué incluye, por qué está en oferta o para qué sirve."
                >
                  <Textarea
                    id="description"
                    placeholder="Qué incluye, por qué está en oferta, para qué sirve…"
                    maxLength={1000}
                    {...register("description")}
                  />
                </Field>

                <Field
                  label="Sucursal"
                  htmlFor="branch_id"
                  hint="Si no eliges, se usa la sucursal principal."
                >
                  <Select id="branch_id" {...register("branch_id")}>
                    <option value="">Sucursal principal</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Forma de pago"
                    htmlFor="payment_mode"
                    error={errors.payment_mode?.message}
                    required
                  >
                    <Select id="payment_mode" {...register("payment_mode")}>
                      <option value="in_store">Pago en tienda</option>
                      <option value="prepaid">Pago anticipado (próximamente)</option>
                    </Select>
                  </Field>
                  <Field
                    label="Máx. por cliente"
                    htmlFor="max_per_customer"
                    error={errors.max_per_customer?.message}
                    hint="0 = sin límite."
                  >
                    <Input
                      id="max_per_customer"
                      type="number"
                      min={0}
                      inputMode="numeric"
                      maxLength={180}
                      {...register("max_per_customer")}
                    />
                  </Field>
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
                    maxLength={255}
                    {...register("pickup_note")}
                  />
                </Field>
              </div>
            </details>
          </div>
        )}
      </form>
    </Modal>
  );
}
