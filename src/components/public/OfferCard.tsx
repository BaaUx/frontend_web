import { ProductImage } from "@/components/public/ProductImage";
import { cn, discount, expiryLabel, money, offerPath } from "@/lib/utils";
import type { OfferPublic } from "@/types";
import { Clock3, MapPin, Store } from "lucide-react";
import { Link } from "react-router-dom";

export function OfferCard({ offer, className }: { offer: OfferPublic; className?: string }) {
  const off = discount(offer.price_cents, offer.original_price_cents);
  const expired = offer.status === "expired" || new Date(offer.expires_at).getTime() <= Date.now();
  const unavailable = offer.status !== "active" || expired;

  return (
    <Link
      to={offerPath(offer.public_id)}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md dark:border-stone-800 dark:bg-stone-900 dark:hover:border-brand-800",
        unavailable && "opacity-80",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-800">
        <ProductImage
          src={offer.image_url}
          alt={offer.title}
          className="h-full w-full"
          imgClassName="object-cover object-center transition duration-300 group-hover:scale-[1.03]"
        />
        {off > 0 && !expired && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-brand-600 px-2 py-1 text-[10px] font-bold tabular-nums text-white shadow-sm sm:text-[11px]">
            -{off}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center gap-1 text-[10px] text-stone-500 dark:text-stone-400 sm:text-[11px]">
          <Store className="h-3 w-3 shrink-0" />
          <span className="truncate font-medium">{offer.business.name}</span>
          <span className="text-stone-300 dark:text-stone-600">·</span>
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{offer.business.colony}</span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 font-display text-[13px] font-semibold leading-snug text-stone-900 dark:text-white sm:text-[15px]">
          {offer.title}
        </h3>

        <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
          <span className="font-display text-base font-extrabold text-stone-900 dark:text-white sm:text-lg">
            {money(offer.price_cents)}
          </span>
          {offer.original_price_cents > offer.price_cents && (
            <span className="text-[11px] text-stone-400 line-through dark:text-stone-500">
              {money(offer.original_price_cents)}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-stone-200/70 pt-2.5 text-[10px] text-stone-500 dark:border-stone-800 dark:text-stone-400 sm:text-[11px]">
          {expired ? (
            <span className="font-medium text-rose-600 dark:text-rose-400">Venció la oferta</span>
          ) : (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock3 className="h-3 w-3" />
              {expiryLabel(offer.expires_at)}
            </span>
          )}
          {!expired && (
            <span className={cn("font-medium tabular-nums", offer.available_units <= 3 ? "text-amber-600 dark:text-amber-400" : "text-brand-700 dark:text-brand-400")}>
              {offer.available_units <= 3 ? `Quedan ${offer.available_units}` : `${offer.available_units} disp.`}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
