import { Badge } from "@/components/ui/Badge";
import { Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { faqs } from "./landing.data";
import { fadeUp } from "./landing.motion";

export function FaqSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-t border-stone-200/70 bg-white py-16 dark:border-stone-800 dark:bg-stone-900/40 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <motion.div initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}>
          <Badge variant="brand">Preguntas frecuentes</Badge>
          <h2 className="mt-4 font-display text-3xl font-black tracking-tight">Lo que suelen preguntar los clientes.</h2>
          <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">¿Tienes otra duda? Escríbenos a hola@baaux.app.</p>
        </motion.div>
        <div className="rounded-2xl border border-stone-200/80 bg-white px-5 shadow-sm dark:border-stone-800 dark:bg-stone-900/80">
          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                  <span className="font-display text-[15px] font-semibold text-stone-800 dark:text-stone-100">{faq.question}</span>
                  <Sparkles className="h-4 w-4 shrink-0 text-stone-400 transition group-open:rotate-45" />
                </summary>
                <p className="mt-2 pr-8 text-sm leading-relaxed text-stone-500 dark:text-stone-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
