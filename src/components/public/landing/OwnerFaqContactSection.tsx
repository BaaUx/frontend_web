import { Badge } from "@/components/ui/Badge";
import { motion, useReducedMotion } from "framer-motion";
import { Clock3, Mail, MapPin, Plus } from "lucide-react";
import { ownerFaqs } from "./owner-landing.data";
import { fadeUp, stagger } from "./landing.motion";

const contactDetails = [
  {
    icon: Mail,
    label: "Correo",
    value: "hola@baaux.app",
    href: "mailto:hola@baaux.app",
  },
  {
    icon: MapPin,
    label: "Ubicación",
    value: "Mérida, Yucatán",
  },
  {
    icon: Clock3,
    label: "Horario",
    value: "Lun–Sáb · 9:00–19:00",
  },
];

export function OwnerFaqContactSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="contacto"
      className="border-t border-stone-200/70 bg-white py-16 dark:border-stone-800 dark:bg-stone-900/40 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={stagger}
          className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]"
        >
          <motion.div variants={fadeUp}>
            <Badge variant="brand">Preguntas frecuentes</Badge>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.04em]">
              Preguntas de comerciantes como tú.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
              ¿Tienes otra duda? Escríbenos y te ayudamos a publicar tus primeras ofertas en
              minutos.
            </p>

            <div className="mt-6 grid gap-3">
              {contactDetails.map((item) => {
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
                    className="flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-sm transition hover:border-brand-200 dark:border-stone-800 dark:bg-stone-900/80 dark:hover:border-brand-800"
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
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="rounded-2xl border border-stone-200/80 bg-white px-5 shadow-sm dark:border-stone-800 dark:bg-stone-900/80"
          >
            <div className="divide-y divide-stone-200 dark:divide-stone-800">
              {ownerFaqs.map((faq) => (
                <details key={faq.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                    <span className="font-display text-[15px] font-semibold text-stone-800 dark:text-stone-100">
                      {faq.question}
                    </span>
                    <Plus className="h-4 w-4 shrink-0 text-stone-400 transition group-open:rotate-45" />
                  </summary>
                  <p className="mt-2 pr-8 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
