import { ProductImage } from "@/components/public/ProductImage";
import { Button } from "@/components/ui/Button";
import { OfferStatusBadge } from "@/components/ui/StatusBadge";
import { cn, expiryLabel, money } from "@/lib/utils";
import type { Offer } from "@/types";
import {
  BarChart3,
  Eye,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  QrCode,
  Users,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

interface OffersTableProps {
  offers: Offer[];
  onEdit: (offer: Offer) => void;
  onFlyer: (offer: Offer) => void;
  onPause: (offer: Offer) => void;
  onActivate: (offer: Offer) => void;
  onClose: (offer: Offer) => void;
}

const actions = [
  { key: "edit", label: "Editar", icon: Pencil },
  { key: "flyer", label: "Flyer y QR", icon: QrCode },
  { key: "pause", label: "Pausar", icon: Pause },
  { key: "activate", label: "Activar", icon: Play },
  { key: "close", label: "Cerrar oferta", icon: XCircle },
];

export function OffersTable({
  offers,
  onEdit,
  onFlyer,
  onPause,
  onActivate,
  onClose,
}: OffersTableProps) {
  const handlers = { edit: onEdit, flyer: onFlyer, pause: onPause, activate: onActivate, close: onClose };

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

            return (
              <tr
                key={offer.id}
                className="transition hover:bg-stone-50/70 dark:hover:bg-stone-800/30"
              >
                <td className="table-td">
                  <div className="flex items-center gap-3">
                    <ProductImage
                      src={offer.image_url}
                      alt={offer.title}
                      className="h-11 w-11 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/ofertas/${offer.public_id}`}
                        target="_blank"
                        className="line-clamp-1 font-medium text-stone-800 hover:text-brand-700 dark:text-stone-100 dark:hover:text-brand-400"
                      >
                        {offer.title}
                      </Link>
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
                  <div className="flex justify-end">
                    <details className="group relative">
                      <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200">
                        <MoreHorizontal className="h-4 w-4" />
                      </summary>
                      <div className="absolute right-0 top-[calc(100%+4px)] z-20 w-44 overflow-hidden rounded-xl border border-stone-200 bg-white p-1 shadow-xl dark:border-stone-700 dark:bg-stone-900">
                        {availableActions.map((action) => (
                          <button
                            key={action.key}
                            type="button"
                            onClick={(event) => {
                              event.currentTarget.closest("details")?.removeAttribute("open");
                              handlers[action.key as keyof typeof handlers](offer);
                            }}
                            className={cn(
                              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition",
                              action.key === "close"
                                ? "text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800",
                            )}
                          >
                            <action.icon className="h-4 w-4" /> {action.label}
                          </button>
                        ))}
                      </div>
                    </details>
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
  onPause,
  onActivate,
  onClose,
}: OffersTableProps) {
  const handlers = { edit: onEdit, flyer: onFlyer, pause: onPause, activate: onActivate, close: onClose };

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
          <div key={offer.id} className="p-4">
            <div className="flex gap-3">
              <ProductImage
                src={offer.image_url}
                alt={offer.title}
                className="h-16 w-16 shrink-0 rounded-xl"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/ofertas/${offer.public_id}`}
                    target="_blank"
                    className="line-clamp-2 text-sm font-semibold text-stone-800 dark:text-stone-100"
                  >
                    {offer.title}
                  </Link>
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
                    onClick={() => handlers[action.key as keyof typeof handlers](offer)}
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
