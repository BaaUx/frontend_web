import { Badge } from "@/components/ui/Badge";
import { motion, useReducedMotion } from "framer-motion";
import { steps } from "./landing.data";
import { fadeUp, stagger } from "./landing.motion";

export function HowItWorksSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="como-funciona" className="border-y border-stone-200/70 bg-white py-16 dark:border-stone-800 dark:bg-stone-900/40 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
          <motion.div variants={fadeUp} className="max-w-2xl">
            <Badge variant="brand">Cómo funciona</Badge>
            <h2 className="mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl">Apartar una oferta es muy sencillo.</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">Sin instalar aplicaciones ni crear cuenta. Tú eliges, apartas y recoges.</p>
          </motion.div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                variants={fadeUp}
                className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/80"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-2xl font-black tabular-nums text-stone-200 dark:text-stone-800">0{index + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-stone-500 dark:text-stone-400">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
