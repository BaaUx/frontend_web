import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  QrCode,
  ScanLine,
  Share2,
  Store,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { fadeUp, stagger } from "./landing.motion";

export function OwnerValueSplitSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-y border-stone-200/70 bg-white py-16 dark:border-stone-800 dark:bg-stone-900/40 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={stagger}
        >
          <motion.div variants={fadeUp} className="max-w-2xl">
            <Badge variant="brand">Propuesta de valor</Badge>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              Todo tu mostrador, en una sola pantalla.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
              Publicar, difundir y cerrar la venta sin salir de baaUx. Menos mensajes sueltos, más
              control sobre lo que ya tienes en tienda.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <motion.article
              variants={fadeUp}
              className="group overflow-hidden rounded-3xl border border-stone-200/80 bg-stone-50/60 shadow-sm dark:border-stone-800 dark:bg-stone-950/40"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src="/images/landing/pexels-brian-guzman-2161837316-37773117.jpg"
                  alt="Comerciante atendiendo su puesto de frutas y verduras en el mercado"
                  className="h-full w-full object-cover object-[center_35%] transition duration-500 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/20 to-transparent" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-stone-950/70 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
                  <Store className="h-3 w-3 text-brand-400" /> Desde el celular
                </span>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-display text-xl font-extrabold tracking-[-0.03em] text-white sm:text-2xl">
                    Publica en menos de un minuto.
                  </h3>
                </div>
              </div>
              <div className="p-6">
                <ul className="space-y-3">
                  {[
                    "Foto, producto, precio y unidades en un solo formulario.",
                    "Link y QR generados automáticamente para compartir.",
                    "Sin diseñador, sin comisiones por venta y sin cobros en línea.",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-stone-600 dark:text-stone-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link to="/registro" className="mt-6 inline-block">
                  <Button variant="outline" className="gap-2">
                    Crear cuenta de comercio <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </motion.article>

            <motion.article
              variants={fadeUp}
              className="group overflow-hidden rounded-3xl border border-stone-200/80 bg-stone-50/60 shadow-sm dark:border-stone-800 dark:bg-stone-950/40"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src="/banners/banner-local.jpg"
                  alt="Pasillo de un supermercado local con estanterías surtidas"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/20 to-transparent" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-stone-950/70 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
                  <TrendingUp className="h-3 w-3 text-brand-400" /> Operación en vivo
                </span>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-display text-xl font-extrabold tracking-[-0.03em] text-white sm:text-2xl">
                    Controla stock, apartados y recogidas.
                  </h3>
                </div>
              </div>
              <div className="p-6">
                <ul className="space-y-3">
                  {[
                    "Confirma apartados y valida tickets desde el panel.",
                    "Revisa unidades, vencimientos y recogidas en tiempo real.",
                    "Mide visitas, apartados y valor realmente recuperado.",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-stone-600 dark:text-stone-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-3 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                  <span className="inline-flex items-center gap-1.5">
                    <QrCode className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Link y QR
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Share2 className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> WhatsApp
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ScanLine className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Validación
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" /> Tiempo real
                  </span>
                </div>
              </div>
            </motion.article>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
