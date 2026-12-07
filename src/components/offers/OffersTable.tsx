import { ProductImage } from "@/components/public/ProductImage";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { Button } from "@/components/ui/Button";
import { OfferStatusBadge } from "@/components/ui/StatusBadge";
import { cn, expiryLabel, money } from "@/lib/utils";
import type { Offer } from "@/types";
import {
  BarChart3,
  Eye,
  Loader2,
  type LucideIcon,
  MessageCircle,
  MinusCircle,
  PackageX,
  Pause,
  Pencil,
  Play,
  QrCode,
  Users,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

type OfferActionKey =
  | "edit"
  | "flyer"
  | "share"
  | "discount"
  | "pause"
  | "activate"
  | "close";

interface OffersTableProps {
  offers: Offer[];
  onEdit: (offer: Offer) => void;
  onFlyer: (offer: Offer) => void;
  onShare: (offer: Offer) => void;
  onDiscount: (offer: Offer) => void;
  onPause: (offer: Offer) => void;
  onActivate: (offer: Offer) => void;
  onClose: (offer: Offer) => void;
  onQuickPause: (offer: Offer) => void;
  onInactiveLink: (offer: Offer) => void;
  canDiscount: boolean;
  canQuickPause: boolean;
  discountingId: number | null;
  quickPausingId: number | null;
  highlightedId: number | null;
}

const actions: Array<{ key: OfferActionKey; label: string; icon: LucideIcon }> = [
  { key: "edit", label: "Editar", icon: Pencil },
  { key: "flyer", label: "Flyer y QR", icon: QrCode },
  { key: "share", label: "Enviar por WhatsApp", icon: MessageCircle },
  { key: "discount", label: "Descontar 1 en mostrador", icon: MinusCircle },
  { key: "pause", label: "Pausar", icon: Pause },
  { key: "activate", label: "Activar", icon: Play },
  { key: "close", label: "Cerrar oferta", icon: XCircle },
];

function isDiscountDisabled(offer: Offer, canDiscount: boolean, discountingId: number | null): boolean {
  return !canDiscount || offer.status !== "active" || offer.stock <= 0 || offer.available_units <= 0 || discountingId !== null;
}

export function OffersTable({
  offers,
  onEdit,
  onFlyer,
  onShare,
  onDiscount,
  onPause,
  onActivate,
  onClose,
  onQuickPause,
  onInactiveLink,
  canDiscount,
  canQuickPause,
  discountingId,
  quickPausingId,
  highlightedId,
}: OffersTableProps) {
  const handlers: Record<OfferActionKey, (offer: Offer) => void> = {
    edit: onEdit,
    flyer: onFlyer,
    share: onShare,
    discount: onDiscount,
    pause: onPause,
    activate: onActivate,
    close: onClose,
  };

  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full min-w-[900px]">
        <thead className="border-b border-stone-100 bg-stone-50/60 dark:border-stone-800 dark:bg-stone-800/40">
          <tr>
            <th className="table-th">Oferta</th>
            <th className="table-th">Precio</th>
            <th className="table-th">Stock</th>
            <th className="table-th">Interés</th>
            <th className="table-th">Vigencia</th>
            <th className="table-th">Estado</th>
            <th className="table-th text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
          {offers.map((offer) => {
            const availableActions = actions.filter((action) => {
              if (action.key === "pause") return offer.status === "active";
              if (action.key === "activate") return offer.status === "paused";
              if (action.key === "close") return offer.status !== "closed";
              return true;
            });
            const discountDisabled = isDiscountDisabled(offer, canDiscount, discountingId);
            const discountBusy = discountingId === offer.id;
            const isPubliclyActive =
              offer.effective_status === "active" && offer.available_units > 0;

            return (
              <tr
                key={offer.id}
                data-offer-id={offer.id}
                className={cn(
                  "transition hover:bg-stone-50/70 dark:hover:bg-stone-800/30",
                  highlightedId === offer.id &&
                    "bg-brand-50/40 ring-2 ring-inset ring-brand-500 dark:bg-brand-500/10",
                )}
              >
                <td className="table-td">
                  <div className="flex items-center gap-3">
                    <ProductImage
                      src={offer.image_url}
                      alt={offer.title}
                      className="h-11 w-11 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0">
                      {isPubliclyActive ? (
                        <Link
                          to={`/ofertas/${offer.public_id}`}
                          target="_blank"
                          className="line-clamp-1 font-medium text-stone-800 hover:text-brand-700 dark:text-stone-100 dark:hover:text-brand-400"
                        >
                          {offer.title}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onInactiveLink(offer)}
                          title="Esta oferta ya no está activa en la tienda pública"
                          className="line-clamp-1 text-left font-medium text-stone-800 dark:text-stone-100"
                        >
                          {offer.title}
                        </button>
                      )}
                      <p className="mt-0.5 text-[11px] text-stone-400 dark:text-stone-500">
                        {offer.category} · {offer.public_id}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="table-td">
                  <p className="font-semibold text-stone-800 dark:text-stone-100">
                    {money(offer.price_cents)}
                  </p>
                  {offer.original_price_cents > offer.price_cents && (
                    <p className="text-[11px] text-stone-400 line-through dark:text-stone-500">
                      {money(offer.original_price_cents)}
                    </p>
                  )}
                </td>
                <td className="table-td">
                  <p className="font-medium text-stone-800 dark:text-stone-100">
                    {offer.available_units} de {offer.stock}
                  </p>
                  <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        offer.available_units === 0
                          ? "bg-rose-500"
                          : offer.available_units <= 3
                            ? "bg-amber-500"
                            : "bg-brand-500",
                      )}
                      style={{
                        width: `${Math.max(0, Math.min(100, (offer.available_units / Math.max(offer.stock, 1)) * 100))}%`,
                      }}
                    />
                  </div>
                  {offer.reserved_units > 0 && (
                    <p className="mt-1 text-[11px] text-stone-400 dark:text-stone-500">
                      {offer.reserved_units} apartadas
                    </p>
                  )}
                </td>
                <td className="table-td">
                  <div className="flex flex-col gap-1 text-[11px] text-stone-500 dark:text-stone-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" /> {offer.views_count} visitas
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" /> {offer.reservations_count} reservas
                    </span>
                  </div>
                </td>
                <td className="table-td">
                  <span
                    className={cn(
                      "text-[13px] font-medium",
                      offer.effective_status === "expired"
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-stone-600 dark:text-stone-300",
                    )}
                  >
                    {expiryLabel(offer.expires_at)}
                  </span>
                  <p className="mt-0.5 text-[11px] text-stone-400 dark:text-stone-500">
                    {offer.available_units === 0 ? "Sin stock disponible" : "Recogida en tienda"}
                  </p>
                </td>
                <td className="table-td">
                  <OfferStatusBadge status={offer.effective_status} />
                </td>
                <td className="table-td">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onShare(offer)}
                      title="Enviar por WhatsApp"
                      aria-label="Enviar por WhatsApp"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDiscount(offer)}
                      disabled={discountDisabled}
                      title="Descontar 1 en mostrador"
                      aria-label="Descontar 1 en mostrador"
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-stone-800 dark:hover:text-stone-200",
                      )}
                    >
                      {discountBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MinusCircle className="h-4 w-4" />}
                    </button>
                    {offer.status === "active" && (
                      <button
                        type="button"
                        onClick={() => onQuickPause(offer)}
                        disabled={!canQuickPause || quickPausingId !== null}
                        title="Ya se acabó (Pausar) · los QR ya emitidos siguen válidos"
                        className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-[11px] font-semibold text-amber-700 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-amber-400 dark:hover:bg-amber-500/10"
                      >
                        {quickPausingId === offer.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <PackageX className="h-4 w-4" />
                        )}
                        Ya se acabó (Pausar)
                      </button>
                    )}
                    <ActionMenu
                      label={`Acciones para ${offer.title}`}
                      items={availableActions.map((action) => ({
                        key: action.key,
                        label: action.label,
                        icon: action.icon,
                        danger: action.key === "close",
                        disabled: action.key === "discount" && discountDisabled,
                        busy: action.key === "discount" && discountBusy,
                        onSelect: () => handlers[action.key](offer),
                      }))}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function OffersCards({
  offers,
  onEdit,
  onFlyer,
  onShare,
  onDiscount,
  onPause,
  onActivate,
  onClose,
  onQuickPause,
  onInactiveLink,
  canDiscount,
  canQuickPause,
  discountingId,
  quickPausingId,
  highlightedId,
}: OffersTableProps) {
  const handlers: Record<OfferActionKey, (offer: Offer) => void> = {
    edit: onEdit,
    flyer: onFlyer,
    share: onShare,
    discount: onDiscount,
    pause: onPause,
    activate: onActivate,
    close: onClose,
  };

  return (
    <div className="divide-y divide-stone-100 lg:hidden dark:divide-stone-800">
      {offers.map((offer) => {
        const availableActions = actions.filter((action) => {
          if (action.key === "pause") return offer.status === "active";
          if (action.key === "activate") return offer.status === "paused";
          if (action.key === "close") return offer.status !== "closed";
          return true;
        });

        return (
          <div
            key={offer.id}
            data-offer-id={offer.id}
            className={cn(
              "p-4",
              highlightedId === offer.id &&
                "bg-brand-50/40 ring-2 ring-inset ring-brand-500 dark:bg-brand-500/10",
            )}
          >
            <div className="flex gap-3">
              <ProductImage
                src={offer.image_url}
                alt={offer.title}
                className="h-16 w-16 shrink-0 rounded-xl"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  {offer.effective_status === "active" && offer.available_units > 0 ? (
                    <Link
                      to={`/ofertas/${offer.public_id}`}
                      target="_blank"
                      className="line-clamp-2 text-sm font-semibold text-stone-800 dark:text-stone-100"
                    >
                      {offer.title}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onInactiveLink(offer)}
                      title="Esta oferta ya no está activa en la tienda pública"
                      className="line-clamp-2 text-left text-sm font-semibold text-stone-800 dark:text-stone-100"
                    >
                      {offer.title}
                    </button>
                  )}
                  <OfferStatusBadge status={offer.effective_status} />
                </div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-[11px] text-stone-500 dark:text-stone-400">
                  <span className="font-semibold text-stone-800 dark:text-stone-100">
                    {money(offer.price_cents)}
                  </span>
                  <span>·</span>
                  <span>{offer.available_units} de {offer.stock} disponibles</span>
                  <span>·</span>
                  <span>{expiryLabel(offer.expires_at)}</span>
                </div>
                <div className="mt-1 flex items-center gap-3 text-[11px] text-stone-400 dark:text-stone-500">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" /> {offer.views_count}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3" /> {offer.reservations_count}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BarChart3 className="h-3 w-3" /> {offer.reserved_units} apartadas
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onFlyer(offer)}>
                <QrCode className="h-3.5 w-3.5" /> Flyer
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onShare(offer)}>
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => onDiscount(offer)}
                disabled={isDiscountDisabled(offer, canDiscount, discountingId)}
              >
                {discountingId === offer.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <MinusCircle className="h-3.5 w-3.5" />
                )}
                Descontar 1
              </Button>
              {offer.status === "active" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-amber-700 dark:text-amber-400"
                  onClick={() => onQuickPause(offer)}
                  disabled={!canQuickPause || quickPausingId !== null}
                  title="Ya se acabó (Pausar) · los QR ya emitidos siguen válidos"
                >
                  {quickPausingId === offer.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <PackageX className="h-3.5 w-3.5" />
                  )}
                  Ya se acabó (Pausar)
                </Button>
              )}
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onEdit(offer)}>
                <Pencil className="h-3.5 w-3.5" /> Editar
              </Button>
              {availableActions
                .filter((action) => action.key === "pause" || action.key === "activate")
                .map((action) => (
                  <Button
                    key={action.key}
                    size="sm"
                    variant="ghost"
                    className="gap-1.5"
                    onClick={() => handlers[action.key](offer)}
                  >
                    <action.icon className="h-3.5 w-3.5" /> {action.label}
                  </Button>
                ))}
              {offer.status !== "closed" && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1.5 text-rose-600 dark:text-rose-400"
                  onClick={() => onClose(offer)}
                >
                  <XCircle className="h-3.5 w-3.5" /> Cerrar
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
