import { Badge } from "@/components/ui/Badge";
import { motion, useReducedMotion } from "framer-motion";
import { ownerProblems, ownerSteps } from "./owner-landing.data";
import { fadeUp, stagger } from "./landing.motion";

export function OwnerProblemStepsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <motion.div
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={stagger}
        >
          <motion.div variants={fadeUp} className="max-w-2xl">
            <Badge variant="brand">El problema</Badge>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              El problema no es vender. Es vender a tiempo.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
              Los comercios de barrio pierden valor todos los días por una tarea que debería tomar
              segundos. Las alternativas actuales resuelven una parte, no el flujo completo.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ownerProblems.map((item) => (
              <motion.div
                key={item.title}
                variants={fadeUp}
                className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/80"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section
        id="como-funciona"
        className="border-y border-stone-200/70 bg-white py-16 dark:border-stone-800 dark:bg-stone-900/40 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            <motion.div
              variants={fadeUp}
              className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
            >
              <div className="max-w-2xl">
                <Badge variant="brand">Flujo de 4 pasos</Badge>
                <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
                  De la merma a la reserva, sin salir del mostrador.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-stone-500 dark:text-stone-400">
                Diseñado para un comerciante con poco tiempo y conocimientos técnicos limitados.
                Tus clientes solo necesitan su cuenta de baaUx.
              </p>
            </motion.div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ownerSteps.map((step, index) => (
                <motion.div
                  key={step.title}
                  variants={fadeUp}
                  className="relative rounded-2xl border border-stone-200/80 bg-stone-50/60 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800 dark:bg-stone-950/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm dark:bg-stone-900 dark:text-brand-400">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-2xl font-extrabold tabular-nums text-stone-200 dark:text-stone-800">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-stone-500 dark:text-stone-400">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
