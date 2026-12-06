import { OfferCard } from "@/components/public/OfferCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { OfferPublic } from "@/types";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { fadeUp, stagger } from "./landing.motion";

interface OwnerLiveOffersSectionProps {
  loading: boolean;
  offers?: OfferPublic[];
  error?: string | null;
}

export function OwnerLiveOffersSection({ loading, offers, error }: OwnerLiveOffersSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <motion.div
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
      >
        <motion.div
          variants={fadeUp}
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <Badge variant="success" dot>
              Ofertas activas ahora
            </Badge>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              Lo que se está vendiendo cerca de ti.
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
              Así se ve una oferta publicada desde baaUx: precio claro, stock visible y un enlace
              listo para compartir.
            </p>
          </div>
          <Link to="/ofertas">
            <Button variant="outline" className="gap-2">
              Explorar todas <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900/80"
                >
                  <Skeleton className="aspect-[4/3] rounded-none" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-6 w-1/3" />
                  </div>
                </div>
              ))
            : offers?.map((offer) => <OfferCard key={offer.public_id} offer={offer} />)}
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            {error}
          </p>
        )}
      </motion.div>
    </section>
  );
}
