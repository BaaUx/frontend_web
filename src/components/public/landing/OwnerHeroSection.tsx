import { Button } from "@/components/ui/Button";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  QrCode,
  ReceiptText,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ownerMetrics } from "./owner-landing.data";
import { fadeUp, stagger } from "./landing.motion";

interface OwnerHeroSectionProps {
  isAuthenticated: boolean;
  demoLoading: boolean;
  onTryDemo: () => void;
}

export function OwnerHeroSection({
  isAuthenticated,
  demoLoading,
  onTryDemo,
}: OwnerHeroSectionProps) {
  const reduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const publicOfferUrl = `${window.location.origin}/ofertas/puesto-la-huerta`;
  const shortLink = "baaux.app/ofertas/puesto-la-huerta";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicOfferUrl);
      setCopied(true);
      toast.success("Enlace copiado. Ya puedes pegarlo en WhatsApp.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(`Copia el enlace manualmente: ${shortLink}`);
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-stone-200/80 bg-white dark:border-stone-800 dark:bg-stone-950">
      {/* Retícula arquitectónica sutil con máscara radial */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#78716c14_1px,transparent_1px),linear-gradient(to_bottom,#78716c14_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_85%_75%_at_50%_15%,#000_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 -z-10 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl dark:bg-brand-400/10"
      />

      {/* Barra superior izquierda de navegación contextual */}
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8">
        <Link
          to="/"
          className="group inline-flex items-center gap-2 rounded-lg border border-stone-200/80 bg-stone-50/80 px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:border-stone-300 hover:bg-white hover:text-stone-950 dark:border-stone-800 dark:bg-stone-900/70 dark:text-stone-400 dark:hover:border-stone-700 dark:hover:bg-stone-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-stone-400 transition-transform group-hover:-translate-x-0.5 group-hover:text-brand-600 dark:group-hover:text-brand-400" />
          <span>Volver a ofertas para clientes</span>
        </Link>
      </div>

      {/* Contenedor principal compacto para mantener el hero above the fold */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-10 pt-4 sm:px-6 sm:pt-5 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-10 lg:px-8 lg:pb-12 lg:pt-6">
        <motion.div initial={reduceMotion ? false : "hidden"} animate="visible" variants={stagger}>
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-stone-50/90 px-3 py-1 text-xs font-medium text-stone-700 backdrop-blur-sm dark:border-stone-800 dark:bg-stone-900/90 dark:text-stone-300"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-600" />
            </span>
            Piloto local en Mérida, Yucatán
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mt-4 font-display text-[34px] font-extrabold leading-[1.04] tracking-[-0.04em] text-stone-950 dark:text-white sm:text-[44px] lg:text-[50px]"
          >
            Vende hoy lo que{" "}
            <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-emerald-300">
              mañana pierde valor.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-stone-600 dark:text-stone-400 sm:text-base"
          >
            baaUx convierte la merma en una oferta lista para compartir: flyer, enlace con QR y
            apartados para recoger en tienda. Todo desde el celular, en menos de un minuto.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link to={isAuthenticated ? "/app" : "/registro"} className="sm:shrink-0">
              <Button size="lg" className="h-11 w-full gap-2 rounded-xl px-5 text-sm font-semibold sm:w-auto">
                {isAuthenticated ? "Ir a mi panel" : "Crear mi primera oferta"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="h-11 w-full gap-2 rounded-xl px-5 text-sm font-semibold sm:w-auto"
              onClick={onTryDemo}
              loading={demoLoading}
            >
              <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Probar demo sin registro
            </Button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-stone-500 dark:text-stone-400"
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Sin comisiones por venta
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Pago en tienda
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Listo para tu celular
            </span>
          </motion.div>
        </motion.div>

        {/* Bento Grid de operación real del comercio */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-3"
        >
          {/* Módulo 1: Perfil operativo del comercio en vivo (coherente con la foto de comerciantes) */}
          <div className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-900 shadow-xl shadow-stone-950/10 dark:border-stone-800">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src="/images/landing/pexels-dan-collier-43719888-7418152.jpg"
                alt="Comerciantes atendiendo su puesto local"
                className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-stone-950/15" />

              <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-stone-950/75 px-2.5 py-1 text-[11px] font-medium text-white ring-1 ring-white/15 backdrop-blur-md">
                  <Store className="h-3 w-3 text-brand-400" />
                  Comercio afiliado · Centro, Mérida
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-2.5 py-1 text-[11px] font-extrabold text-stone-950 shadow-sm">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-stone-950 opacity-50" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-stone-950" />
                  </span>
                  Operando hoy
                </span>
              </div>

              <div className="absolute bottom-3.5 left-3.5 right-3.5 space-y-2.5">
                <div className="flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-300">
                      <TrendingUp className="h-3 w-3" />
                      <span>Panel de comercio · Corte del día</span>
                    </div>
                    <h2 className="truncate font-display text-base font-bold tracking-[-0.02em] text-white sm:text-lg">
                      Puesto La Huerta · 3 ofertas publicadas
                    </h2>
                  </div>

                  <div className="shrink-0 rounded-xl bg-white/10 px-3 py-1.5 text-right ring-1 ring-white/15 backdrop-blur-md">
                    <span className="flex items-center justify-end gap-1 text-[10px] font-medium text-stone-300">
                      <Wallet className="h-3 w-3" /> Recuperado hoy
                    </span>
                    <span className="font-display text-lg font-extrabold leading-tight tabular-nums text-white">
                      $1,840
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-medium tabular-nums text-stone-300">
                    <span>12 de 15 apartados entregados en mostrador</span>
                    <span>80% liquidado</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full w-4/5 rounded-full bg-brand-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Módulo 2: difusión instantánea con QR real y enlace copiable */}
            <div className="rounded-2xl border border-stone-200/90 bg-stone-50/80 p-3.5 dark:border-stone-800 dark:bg-stone-900/90">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                    <QrCode className="h-3 w-3" /> Difusión instantánea
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyLink()}
                    className="mt-1 flex max-w-full items-center gap-1.5 text-left"
                    aria-label="Copiar enlace público de la oferta"
                  >
                    <span className="truncate font-mono text-[12px] font-bold tracking-tight text-stone-900 dark:text-white">
                      /ofertas/puesto-la-huerta
                    </span>
                    {copied ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                    )}
                  </button>
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                    <MessageCircle className="h-3 w-3" /> Listo para WhatsApp
                  </p>
                </div>
                <div className="shrink-0 rounded-xl border border-stone-200 bg-white p-1.5 shadow-sm dark:border-stone-700 dark:bg-stone-950">
                  <QRCodeSVG value={publicOfferUrl} size={52} level="M" />
                </div>
              </div>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Mira esta oferta de Puesto La Huerta: ${publicOfferUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 transition hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
              >
                <Share2 className="h-3 w-3" /> Compartir enlace
              </a>
            </div>

            {/* Módulo 3: validación en mostrador */}
            <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3.5 dark:border-stone-800 dark:bg-stone-900/90">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  <ReceiptText className="h-3 w-3 text-brand-600 dark:text-brand-400" /> Validación en mostrador
                </span>
                <BadgeCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              </div>
              <div className="mt-2 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3 dark:border-stone-700 dark:bg-stone-950/60">
                <p className="font-mono text-sm font-bold tracking-wider text-stone-900 dark:text-white">
                  BAA-8X92M
                </p>
                <p className="mt-1 text-[12px] font-semibold text-stone-800 dark:text-stone-100">
                  Cobrar $48 en caja
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-stone-400">
                  <CheckCircle2 className="h-3 w-3 text-brand-600 dark:text-brand-400" /> Confirmar recogida
                </p>
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-medium text-stone-500 dark:text-stone-400">
                <ShieldCheck className="h-3 w-3 text-brand-600 dark:text-brand-400" /> QR validado · stock liberado
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Barra de métricas estilo tech */}
      <div className="border-y border-stone-200/70 bg-white/60 dark:border-stone-800 dark:bg-stone-900/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-4 px-4 py-4 sm:grid-cols-4 sm:px-6 lg:px-8">
          {ownerMetrics.map((item) => (
            <div key={item.label} className="min-w-0">
              <p className="font-display text-lg font-extrabold tabular-nums tracking-[-0.02em] text-stone-900 dark:text-white">
                {item.value}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-stone-500 dark:text-stone-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}