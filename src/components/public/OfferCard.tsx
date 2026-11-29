import { ProductImage } from "@/components/public/ProductImage";
import { Badge } from "@/components/ui/Badge";
import { OfferStatusBadge } from "@/components/ui/StatusBadge";
import { cn, discount, expiryLabel, money, offerPath } from "@/lib/utils";
import type { OfferPublic } from "@/types";
import { ArrowUpRight, Clock3, MapPin, Store } from "lucide-react";
import { Link } from "react-router-dom";

export function OfferCard({ offer, className }: { offer: OfferPublic; className?: string }) {
  const off = discount(offer.price_cents, offer.original_price_cents);
  const unavailable = offer.status !== "active";

  return (
    <Link
      to={offerPath(offer.public_id)}
      className={cn(
        "surface group relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-700",
        unavailable && "opacity-75",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <ProductImage
          src={offer.image_url}
          alt={offer.title}
          className="h-full w-full transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div className="flex flex-wrap gap-1.5">
            {off > 0 && (
              <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                -{off}%
              </span>
            )}
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-700 shadow-sm backdrop-blur dark:bg-stone-900/85 dark:text-stone-200">
              {offer.category}
            </span>
          </div>
          {unavailable && <OfferStatusBadge status={offer.status} />}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/70 to-transparent p-3 pt-10">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/90">
            <Clock3 className="h-3.5 w-3.5" />
            {expiryLabel(offer.expires_at)}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">
          <Store className="h-3.5 w-3.5" />
          <span className="truncate">{offer.business.name}</span>
          <span className="text-stone-300 dark:text-stone-600">·</span>
          <MapPin className="h-3 w-3" />
          <span className="truncate">{offer.business.colony}</span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-stone-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400">
          {offer.title}
        </h3>

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xl font-bold text-stone-900 dark:text-white">
                {money(offer.price_cents)}
              </span>
              {offer.original_price_cents > offer.price_cents && (
                <span className="text-xs text-stone-400 line-through dark:text-stone-500">
                  {money(offer.original_price_cents)}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
              {offer.available_units} {offer.available_units === 1 ? "unidad" : "unidades"} disponibles
            </p>
          </div>
          <Badge variant={offer.available_units <= 3 ? "warning" : "brand"} className="shrink-0">
            {offer.available_units <= 3 ? "Últimas" : "Apartar"}
            <ArrowUpRight className="h-3 w-3" />
          </Badge>
        </div>
      </div>
    </Link>
  );
}
