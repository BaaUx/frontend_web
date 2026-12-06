import { Badge } from "@/components/ui/Badge";
import { motion, useReducedMotion } from "framer-motion";
import { benefits } from "./landing.data";
import { fadeUp, stagger } from "./landing.motion";

export function BenefitsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <motion.div initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
        <motion.div variants={fadeUp} className="max-w-2xl">
          <Badge variant="brand">Beneficios</Badge>
          <h2 className="mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl">¿Por qué usar baaUx?</h2>
        </motion.div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item) => (
            <motion.div
              key={item.title}
              variants={fadeUp}
              className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/80"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                <item.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-500 dark:text-stone-400">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
