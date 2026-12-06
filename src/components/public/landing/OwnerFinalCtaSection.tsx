import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { motion, useReducedMotion } from "framer-motion";
import { QrCode, ShieldCheck, Sparkles, TrendingUp, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { fadeUp } from "./landing.motion";

interface OwnerFinalCtaSectionProps {
  demoLoading: boolean;
  onTryDemo: () => void;
}

export function OwnerFinalCtaSection({ demoLoading, onTryDemo }: OwnerFinalCtaSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl bg-stone-900 px-6 py-12 text-center shadow-xl sm:px-12 sm:py-16 dark:border dark:border-stone-800"
      >
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-brand-500 blur-3xl" />
          <div className="absolute -right-10 bottom-0 h-72 w-72 rounded-full bg-lime-500 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-2xl">
          <LogoMark className="mx-auto h-12 w-12" />
          <h2 className="mt-5 font-display text-3xl font-extrabold tracking-[-0.04em] text-white sm:text-4xl">
            Tu próxima oferta empieza hoy.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-300 sm:text-base">
            Explora ofertas de comercios cercanos y aparta lo que necesitas, o prueba el panel para
            comercios con datos de demostración.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link to="/ofertas">
              <Button size="lg" className="w-full gap-2 sm:w-auto">
                <Zap className="h-4 w-4" /> Explorar ofertas
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              onClick={onTryDemo}
              loading={demoLoading}
              className="w-full gap-2 border-white/20 bg-white/10 text-white hover:border-white/30 hover:bg-white/15 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 sm:w-auto"
            >
              <Sparkles className="h-4 w-4" /> Ver panel demo
            </Button>
          </div>

          <p className="mt-4 text-xs text-stone-400">
            ¿Ya tienes cuenta de comercio?{" "}
            <Link to="/login" className="font-semibold text-brand-300 underline-offset-4 hover:text-brand-200 hover:underline">
              Inicia sesión
            </Link>
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-[11px] text-stone-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Datos separados por comercio
            </span>
            <span className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" /> Métricas de valor recuperado
            </span>
            <span className="flex items-center gap-1.5">
              <QrCode className="h-3.5 w-3.5" /> Link y QR automáticos
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
