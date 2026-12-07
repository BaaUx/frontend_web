import { CommercialSection } from "@/components/public/CommercialSection";
import { OfferCard } from "@/components/public/OfferCard";
import {
  ownerContactDetails,
  ownerFaqs,
  ownerSteps,
} from "@/components/public/landing/owner-landing.data";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { Skeleton } from "@/components/ui/Skeleton";
import { http } from "@/lib/api";
import { cn, errorMessage, scrollToSection } from "@/lib/utils";
import type { OfferPublic } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  BadgePercent,
  ChevronRight,
  Gift,
  Loader2,
  MessageCircle,
  Plus,
  QrCode,
  Sparkles,
  Wallet,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

type OwnerBanner = {
  image: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
} & ({ kind: "link"; to: string } | { kind: "demo" } | { kind: "section"; target: string });

const banners: OwnerBanner[] = [
  {
    kind: "link",
    image: "/images/landing/pexels-dan-collier-43719888-7418152.jpg",
    eyebrow: "Para comercios",
    title: "Vende tu excedente\ndel día en minutos",
    text: "Publica una oferta, comparte el enlace y recibe apartados hoy mismo.",
    cta: "Registrar mi comercio",
    to: "/registro",
  },
  {
    kind: "demo",
    image: "/images/landing/pexels-brian-guzman-2161837316-37773117.jpg",
    eyebrow: "Cobro en caja",
    title: "Cobra directo\nen tu mostrador",
    text: "Tus clientes apartan en línea y pagan al recoger. Sin comisiones por venta.",
    cta: "Probar panel demo",
  },
  {
    kind: "section",
    image: "/banners/banner-local.jpg",
    eyebrow: "Apoya lo local",
    title: "Atrae vecinos de\ntu colonia hoy",
    text: "QR, enlace y flyer listos para compartir con tu comunidad.",
    cta: "Ver planes",
    target: "planes",
  },
];

const advantages = [
  { icon: Zap, label: "Publica en 1 min" },
  { icon: BadgePercent, label: "Sin comisiones" },
  { icon: Wallet, label: "Cobro en caja" },
  { icon: QrCode, label: "Escaneo QR" },
  { icon: Gift, label: "Puntos lealtad" },
];

const contactSchema = z.object({
  business_name: z
    .string()
    .trim()
    .min(2, "Escribe el nombre de tu comercio.")
    .max(140, "Máximo 140 caracteres."),
  contact_name: z
    .string()
    .trim()
    .min(2, "Escribe el nombre de contacto.")
    .max(120, "Máximo 120 caracteres."),
  email: z
    .string()
    .trim()
    .min(1, "Escribe tu correo.")
    .email("Escribe un correo válido.")
    .max(255, "Máximo 255 caracteres."),
  phone: z
    .string()
    .trim()
    .max(10, "Máximo 10 dígitos.")
    .refine(
      (value) => value === "" || value.replace(/\D/g, "").length >= 10,
      "Escribe un teléfono a 10 dígitos.",
    ),
});

type ContactValues = z.infer<typeof contactSchema>;

interface MobileOwnerHomeProps {
  demoLoading: boolean;
  onTryDemo: () => void;
  offersLoading: boolean;
  offers?: OfferPublic[];
  offersError?: string | null;
}

function MobileOwnerContactForm() {
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      business_name: "",
      contact_name: "",
      email: "",
      phone: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    setServerError(null);
    try {
      await http.post("/public/contract-requests", {
        business_name: values.business_name,
        contact_name: values.contact_name,
        email: values.email,
        phone: values.phone || null,
        period: "monthly",
        extra_branches: 0,
      });
      toast.success("Solicitud enviada. Te contactaremos para confirmar.");
      reset();
    } catch (error) {
      const message = errorMessage(error);
      setServerError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  });

  return (
    <form noValidate onSubmit={onSubmit} className="mt-4 space-y-3">
      <Field
        label="Nombre del comercio"
        htmlFor="mo-business"
        error={errors.business_name?.message}
        required
      >
        <Input
          id="mo-business"
          maxLength={140}
          autoComplete="organization"
          placeholder="Ej. Puesto La Huerta"
          {...register("business_name")}
        />
      </Field>
      <Field
        label="Tu nombre"
        htmlFor="mo-name"
        error={errors.contact_name?.message}
        required
      >
        <Input
          id="mo-name"
          maxLength={120}
          autoComplete="name"
          placeholder="¿Cómo te llamas?"
          {...register("contact_name")}
        />
      </Field>
      <Field label="Correo" htmlFor="mo-email" error={errors.email?.message} required>
        <Input
          id="mo-email"
          type="email"
          inputMode="email"
          maxLength={255}
          autoComplete="email"
          placeholder="tu@comercio.mx"
          {...register("email")}
        />
      </Field>
      <Field label="Teléfono" htmlFor="mo-phone" error={errors.phone?.message} hint="Opcional, a 10 dígitos.">
        <Input
          id="mo-phone"
          type="tel"
          inputMode="tel"
          maxLength={10}
          autoComplete="tel"
          placeholder="9991234567"
          {...register("phone")}
        />
      </Field>
      {serverError && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
          {serverError}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full rounded-full" loading={busy}>
        Enviar solicitud
      </Button>
    </form>
  );
}

export function MobileOwnerHome({
  demoLoading,
  onTryDemo,
  offersLoading,
  offers,
  offersError,
}: MobileOwnerHomeProps) {
  const [slide, setSlide] = useState(0);
  const timer = useRef<number | null>(null);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    timer.current = window.setInterval(() => setSlide((s) => (s + 1) % banners.length), 4500);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, []);

  const goTo = (i: number) => {
    setSlide(i);
    if (timer.current) {
      window.clearInterval(timer.current);
      timer.current = window.setInterval(() => setSlide((s) => (s + 1) % banners.length), 4500);
    }
  };

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStart.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStart.current == null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
    if (Math.abs(dx) > 40) goTo((slide + (dx < 0 ? 1 : -1) + banners.length) % banners.length);
    touchStart.current = null;
  };

  return (
    <div className="bg-stone-50 pb-4 dark:bg-stone-950" id="inicio">
      {/* Barra superior táctil: el navbar móvil global se oculta fuera de "/". */}
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/95 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/95">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <Link to="/" aria-label="baaUx, inicio" className="flex shrink-0 items-center">
            <Logo />
          </Link>
          <BackButton fallback="/" />
        </div>
      </header>

      {/* Banner carousel */}
      <section className="px-4 pt-4">
        <div
          className="overflow-hidden rounded-[28px] shadow-sm"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${slide * 100}%)` }}
          >
            {banners.map((b, i) => (
              <div key={i} className="relative min-w-full">
                <img
                  src={b.image}
                  alt={b.title.replace("\n", " ")}
                  className="h-[220px] w-full object-cover"
                  loading={i === 0 ? "eager" : "lazy"}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/75 via-stone-950/45 to-stone-950/10" />
                <div className="absolute inset-0 flex flex-col justify-end p-5">
                  <p className="inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                    {b.eyebrow}
                  </p>
                  <h1 className="mt-2 whitespace-pre-line font-display text-2xl font-extrabold leading-tight text-white">
                    {b.title}
                  </h1>
                  <p className="mt-1.5 max-w-[260px] text-sm leading-relaxed text-white/85">{b.text}</p>
                  {b.kind === "link" ? (
                    <Link
                      to={b.to}
                      className="mt-3 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition active:scale-[0.98]"
                    >
                      {b.cta} <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : b.kind === "section" ? (
                    <button
                      type="button"
                      onClick={() => scrollToSection(b.target)}
                      className="mt-3 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition active:scale-[0.98]"
                    >
                      {b.cta} <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onTryDemo}
                      disabled={demoLoading}
                      className="mt-3 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-70"
                    >
                      {b.cta}
                      {demoLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 flex justify-center gap-2">
          {banners.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir al banner ${i + 1}`}
              onClick={() => goTo(i)}
              className={cn(
                "h-2.5 rounded-full transition-all",
                slide === i ? "w-7 bg-brand-600" : "w-2.5 bg-stone-300 dark:bg-stone-700",
              )}
            />
          ))}
        </div>
      </section>

      {/* Advantages */}
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white">
            Así funciona
          </h2>
          <button
            type="button"
            onClick={() => scrollToSection("como-funciona")}
            className="inline-flex items-center gap-0.5 text-sm font-semibold text-brand-700 dark:text-brand-400"
          >
            Ver pasos <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {advantages.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => scrollToSection("como-funciona")}
              className="flex w-[76px] shrink-0 flex-col items-center gap-2 rounded-2xl py-1"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-400 dark:ring-brand-500/20">
                <item.icon className="h-6 w-6" />
              </span>
              <span className="text-center text-[11px] font-medium leading-tight text-stone-600 dark:text-stone-300">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Quick actions */}
      <section className="mt-6 px-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onTryDemo}
            disabled={demoLoading}
            className="rounded-2xl border border-stone-200/80 bg-white p-4 text-left shadow-sm transition active:scale-[0.99] disabled:opacity-70 dark:border-stone-800 dark:bg-stone-900/80"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
              {demoLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Sparkles className="h-5 w-5" />
              )}
            </span>
            <p className="mt-3 font-display text-sm font-bold text-stone-900 dark:text-white">
              Explorar demo
            </p>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Entra al panel sin registrarte
            </p>
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("contacto")}
            className="rounded-2xl border border-stone-200/80 bg-white p-4 text-left shadow-sm transition active:scale-[0.99] dark:border-stone-800 dark:bg-stone-900/80"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <MessageCircle className="h-5 w-5" />
            </span>
            <p className="mt-3 font-display text-sm font-bold text-stone-900 dark:text-white">
              Hablar con asesor
            </p>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Te ayudamos a activar tu tienda
            </p>
          </button>
        </div>
      </section>

      {/* Live offers preview */}
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white">
            Así se ven tus ofertas
          </h2>
          <Link
            to="/ofertas"
            className="inline-flex items-center gap-0.5 text-sm font-semibold text-brand-700 dark:text-brand-400"
          >
            Explorar <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {offersLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900/80"
                >
                  <Skeleton className="aspect-[4/3] rounded-none" />
                  <div className="space-y-2 p-3">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                </div>
              ))
            : offers?.map((offer) => <OfferCard key={offer.public_id} offer={offer} />)}
        </div>
        {offersError && (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            {offersError}
          </p>
        )}
        <Link
          to="/registro"
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-600 text-sm font-semibold text-white transition active:scale-[0.99]"
        >
          Crear cuenta de comercio gratis <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Steps */}
      <section id="como-funciona" className="mt-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white">
            Cómo funciona
          </h2>
          <button
            type="button"
            onClick={() => scrollToSection("planes")}
            className="inline-flex items-center gap-0.5 text-sm font-semibold text-brand-700 dark:text-brand-400"
          >
            Ver planes <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {ownerSteps.slice(0, 3).map((step, index) => (
            <div
              key={step.title}
              className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm transition active:scale-[0.99] dark:border-stone-800 dark:bg-stone-900/80"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-2xl font-extrabold tabular-nums text-stone-200 dark:text-stone-800">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-stone-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Plans */}
      <section id="planes" className="mt-6">
        <CommercialSection />
      </section>

      {/* FAQ + contact */}
      <section id="contacto" className="mt-6 px-4">
        <h2 className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white">
          Preguntas frecuentes
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
          ¿Tienes otra duda? Escríbenos y te ayudamos a publicar tus primeras ofertas en minutos.
        </p>

        <div className="mt-3 rounded-2xl border border-stone-200/80 bg-white px-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/80">
          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {ownerFaqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                  <span className="font-display text-sm font-semibold text-stone-800 dark:text-stone-100">
                    {faq.question}
                  </span>
                  <Plus className="h-4 w-4 shrink-0 text-stone-400 transition group-open:rotate-45" />
                </summary>
                <p className="mt-2 pr-6 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-2.5">
          {ownerContactDetails.map((item) => {
            const content = (
              <>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                  <item.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    {item.label}
                  </p>
                  <p className="mt-0.5 truncate font-display text-sm font-bold text-stone-900 dark:text-white">
                    {item.value}
                  </p>
                </div>
              </>
            );

            return item.href ? (
              <a
                key={item.label}
                href={item.href}
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-sm transition active:scale-[0.99] dark:border-stone-800 dark:bg-stone-900/80"
              >
                {content}
              </a>
            ) : (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-sm dark:border-stone-800 dark:bg-stone-900/80"
              >
                {content}
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/80">
          <h3 className="font-display text-base font-bold text-stone-900 dark:text-white">
            Te ayudamos a activar tu tienda
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
            Déjanos tus datos y el equipo de baaUx te contacta para configurar tu comercio.
          </p>
          <MobileOwnerContactForm />
        </div>
      </section>
    </div>
  );
}
