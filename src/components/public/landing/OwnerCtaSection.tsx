import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ownerHighlights } from "./landing.data";
import { fadeUp } from "./landing.motion";

export function OwnerCtaSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <motion.div
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl bg-stone-900 p-8 text-white shadow-xl sm:p-12 dark:border dark:border-stone-800"
      >
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -left-10 top-0 h-64 w-64 rounded-full bg-brand-500 blur-3xl" />
          <div className="absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-brand-400 blur-3xl" />
        </div>
        <div className="relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-100">¿Tienes un comercio?</span>
            <h2 className="mt-4 font-display text-2xl font-black tracking-tight text-white sm:text-3xl">Lleva tu negocio a más personas.</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-300 sm:text-base">Publica tus ofertas, conecta con nuevos clientes y comienza a usar baaUx hoy mismo.</p>
          </div>

          <div className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-3">
            {ownerHighlights.map((item) => (
              <div key={item.title} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
                  <item.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold leading-snug text-white">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-400">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link to="/registro">
              <Button size="lg" className="w-full gap-2 bg-white text-brand-800 hover:bg-brand-50 sm:w-auto">
                Registrar mi comercio <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/comercios">
              <Button
                size="lg"
                variant="outline"
                className="w-full gap-2 border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 hover:text-white sm:w-auto"
              >
                Conoce baaUx para comercios
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
