import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { useApi } from "@/hooks/useApi";
import { publicService } from "@/services/public.service";
import { ArrowRight, Clock3, MapPin, QrCode, Sparkles, Store } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { fadeUp, stagger } from "./landing.motion";

export function HeroSection() {
  const reduceMotion = useReducedMotion();
  const colonies = useApi(() => publicService.colonies(), []);
  const [colony, setColony] = useState("");
  const exploreTo = colony ? `/ofertas?colony=${encodeURIComponent(colony)}` : "/ofertas";

  return (
    <section className="relative overflow-hidden border-b border-stone-200/80 bg-white dark:border-stone-800 dark:bg-stone-950">
      {/* Retícula arquitectónica estilo tech (Vercel / Linear) con máscara radial */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#78716c14_1px,transparent_1px),linear-gradient(to_bottom,#78716c14_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_85%_75%_at_50%_15%,#000_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 -z-10 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl dark:bg-brand-400/10"
      />

      {/* Padding superior reducido (pt-6 lg:pt-8) para compensar la altura del Navbar sticky */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:px-8 lg:pb-14 lg:pt-8">
        {/* Columna izquierda: mensaje directo + Command Bar */}
        <motion.div initial={reduceMotion ? false : "hidden"} animate="visible" variants={stagger}>
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-stone-50/90 px-3 py-1 text-xs font-medium text-stone-700 backdrop-blur-sm dark:border-stone-800 dark:bg-stone-900/90 dark:text-stone-300"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            <span>Excedentes frescos en tiempo real · Mérida</span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mt-4 font-display text-[34px] font-extrabold leading-[1.03] tracking-[-0.04em] text-stone-950 dark:text-white sm:text-[46px] lg:text-[52px]"
          >
            Rescata comida fresca{" "}
            <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-emerald-300">
              a mitad de precio.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-stone-600 dark:text-stone-400 sm:text-base"
          >
            Conecta directo con panaderías, fruterías y comercios de tu colonia antes del cierre.
            Aparta con código QR y paga al recoger.
          </motion.p>

          {/* Command Bar en una sola línea (compacta y con look de producto SaaS/Consumer Tech) */}
          <motion.div
            variants={fadeUp}
            className="mt-6 rounded-2xl border border-stone-200/90 bg-white p-1.5 shadow-lg shadow-stone-950/5 ring-1 ring-stone-950/[0.03] dark:border-stone-800 dark:bg-stone-900 dark:shadow-black/40"
          >
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-3 pr-1">
                <MapPin className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                <Select
                  value={colony}
                  onChange={(event) => setColony(event.target.value)}
                  disabled={colonies.loading}
                  aria-label="Filtrar ofertas por colonia"
                  className="h-11 border-0 bg-transparent px-0 text-sm font-medium text-stone-800 shadow-none focus:ring-0 dark:bg-transparent dark:text-stone-100"
                >
                  <option value="">Todas las colonias de Mérida</option>
                  {colonies.data?.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </div>

              <Link to={exploreTo} className="sm:shrink-0">
                <Button size="lg" className="h-11 w-full gap-2 rounded-xl px-5 text-sm font-semibold sm:w-auto">
                  Ver ofertas <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Barra de métricas/especificaciones estilo tech */}
          <motion.div
            variants={fadeUp}
            className="mt-5 grid grid-cols-3 gap-3 border-t border-stone-200/70 pt-4 dark:border-stone-800/80"
          >
            <div>
              <p className="font-display text-base font-extrabold tabular-nums text-stone-900 dark:text-white sm:text-lg">
                Hasta -50%
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">Descuento directo</p>
            </div>
            <div>
              <p className="font-display text-base font-extrabold tabular-nums text-stone-900 dark:text-white sm:text-lg">
                $0 MXN
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">Pago en mostrador</p>
            </div>
            <div>
              <p className="font-display text-base font-extrabold tabular-nums text-stone-900 dark:text-white sm:text-lg">
                1 clic
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">Apartado con QR</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Columna derecha: Bento Grid de interfaz de producto */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-3"
        >
          {/* Módulo superior del Bento: Oferta destacada con HUD sobre foto */}
          <div className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-900 shadow-xl shadow-stone-950/10 dark:border-stone-800">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src="/banners/banner-bakery.jpg"
                alt="Panes artesanales recién horneados"
                className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/35 to-stone-950/10" />

              {/* HUD superior */}
              <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-stone-950/75 px-2.5 py-1 text-[11px] font-medium text-white ring-1 ring-white/15 backdrop-blur-md">
                  <Store className="h-3 w-3 text-brand-400" />
                  Panadería Montejo · Centro
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-brand-500 px-2.5 py-1 text-xs font-extrabold tabular-nums text-stone-950 shadow-sm">
                  -45% HOY
                </span>
              </div>

              {/* HUD inferior con datos y precio integrados */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-medium tabular-nums text-brand-300">
                    <Clock3 className="h-3 w-3" />
                    <span>Cierra en 01:45 h · 4 disponibles</span>
                  </div>
                  <h2 className="truncate font-display text-base font-bold text-white sm:text-lg">
                    Paquete de 3 hogazas rústicas de masa madre
                  </h2>
                </div>

                <div className="shrink-0 rounded-xl bg-white/10 px-3 py-1.5 text-right ring-1 ring-white/15 backdrop-blur-md tabular-nums">
                  <span className="block text-[11px] text-stone-300 line-through">$100</span>
                  <span className="font-display text-xl font-black leading-none text-white">
                    $55
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Fila inferior del Bento: 2 módulos compactos (Pase QR + Comercio activo) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Módulo 2: Pase digital de apartado (tecnología core de baaUx) */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-stone-50/80 p-3.5 dark:border-stone-800 dark:bg-stone-900/90">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                  <QrCode className="h-3 w-3" /> Pase instantáneo
                </span>
                <p className="mt-1 font-mono text-sm font-bold tracking-wider text-stone-900 dark:text-white">
                  BAA-4F2K9
                </p>
                <p className="mt-0.5 truncate text-[11px] text-stone-500 dark:text-stone-400">
                  Muestra tu QR y paga en caja
                </p>
              </div>
              <div className="shrink-0 rounded-xl border border-stone-200 bg-white p-1.5 shadow-sm dark:border-stone-700 dark:bg-stone-950">
                <QRCodeSVG value="https://baaux.app/reserva/BAA-4F2K9" size={46} level="M" />
              </div>
            </div>

            {/* Módulo 3: Segunda categoría activa en vivo */}
            <div className="flex items-center gap-3 rounded-2xl border border-stone-200/90 bg-stone-50/80 p-3.5 dark:border-stone-800 dark:bg-stone-900/90">
              <img
                src="/banners/banner-fresh.jpg"
                alt="Verduras frescas"
                className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-stone-900/5"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <Sparkles className="h-3 w-3" /> Frescos hoy
                  </span>
                  <span className="font-display text-xs font-extrabold tabular-nums text-stone-900 dark:text-white">
                    $48 <span className="font-normal text-stone-400 line-through">$80</span>
                  </span>
                </div>
                <p className="mt-1 truncate font-display text-xs font-bold text-stone-900 dark:text-stone-100">
                  Canasta de verduras · 3 kg
                </p>
                <p className="mt-0.5 truncate text-[11px] text-stone-500 dark:text-stone-400">
                  Frutería La Huerta · García Ginerés
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}