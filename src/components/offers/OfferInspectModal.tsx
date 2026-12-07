import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SmartOfferImage } from "@/components/ui/SmartOfferImage";
import { OfferStatusBadge } from "@/components/ui/StatusBadge";
import { expiryLabel, formatDateTime, money } from "@/lib/utils";
import type { Offer } from "@/types";
import {
  Clock3,
  Info,
  MinusCircle,
  PackageX,
  Pause,
  Pencil,
  Play,
  QrCode,
  Store,
} from "lucide-react";

interface OfferInspectModalProps {
  offer: Offer | null;
  branchName: string;
  isDemo: boolean;
  discounting: boolean;
  onClose: () => void;
  onEdit: (offer: Offer) => void;
  onDiscount: (offer: Offer) => void;
  onToggleStatus: (offer: Offer) => void;
  onFlyer: (offer: Offer) => void;
}

export function OfferInspectModal({
  offer,
  branchName,
  isDemo,
  discounting,
  onClose,
  onEdit,
  onDiscount,
  onToggleStatus,
  onFlyer,
}: OfferInspectModalProps) {
  if (!offer) return null;

  const savingsCents = Math.max(0, offer.original_price_cents - offer.price_cents);
  const savingsPct =
    offer.original_price_cents > 0
      ? Math.round((savingsCents / offer.original_price_cents) * 100)
      : 0;
  const canDiscount =
    !isDemo && offer.effective_status === "active" && offer.available_units > 0 && !discounting;
  const canToggleStatus = !isDemo && (offer.status === "active" || offer.status === "paused");
  const StatusIcon = offer.status === "active" ? Pause : Play;
  const statusLabel = offer.status === "active" ? "Pausar" : "Reactivar";

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Detalle de la oferta"
      description={`${offer.category} · ${offer.public_id}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Cerrar
          </Button>
          <Button
            onClick={() => onEdit(offer)}
            disabled={isDemo}
            className="w-full gap-1.5 sm:w-auto"
          >
            <Pencil className="h-4 w-4" /> Editar producto
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-700">
          <SmartOfferImage
            src={offer.image_url}
            alt={offer.title}
            className="aspect-[4/3] sm:aspect-[16/9]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <OfferStatusBadge status={offer.effective_status} />
          <Badge variant="neutral">{offer.category}</Badge>
          {offer.reserved_units > 0 && (
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              {offer.reserved_units} apartadas
            </span>
          )}
        </div>

        <div>
          <h3 className="font-display text-xl font-bold text-stone-900 dark:text-white">
            {offer.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            {offer.description?.trim() || "Sin descripción. Puedes agregarla al editar el producto."}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-4 dark:border-stone-700 dark:bg-stone-950/40">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                Precio de oferta
              </p>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-brand-700 dark:text-brand-400">
                  {money(offer.price_cents)}
                </span>
                {offer.original_price_cents > offer.price_cents && (
                  <span className="text-sm text-stone-400 line-through dark:text-stone-500">
                    {money(offer.original_price_cents)}
                  </span>
                )}
              </div>
            </div>
            {savingsCents > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200/80 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/20">
                Ahorro {savingsPct}% · {money(savingsCents)}
              </span>
            )}
          </div>
        </div>

        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-stone-900">
            <PackageX className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <dt className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
              Disponibles
            </dt>
            <dd className="mt-0.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
              {offer.available_units} de {offer.stock}
            </dd>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
              {offer.reserved_units} apartadas
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-stone-900">
            <Clock3 className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <dt className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
              Vigencia
            </dt>
            <dd className="mt-0.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
              {expiryLabel(offer.expires_at)}
            </dd>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
              Hasta {formatDateTime(offer.expires_at)}
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-stone-900">
            <Store className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <dt className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
              Sucursal
            </dt>
            <dd className="mt-0.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
              {branchName}
            </dd>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
              {offer.branch_id ? "Punto de recogida" : "Predeterminada"}
            </p>
          </div>
        </dl>

        {isDemo && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <span className="font-semibold">Modo demostración.</span> La edición y las acciones
              rápidas están deshabilitadas.
            </p>
          </div>
        )}

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
            Acciones rápidas
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full gap-1.5"
              onClick={() => onDiscount(offer)}
              disabled={!canDiscount}
              loading={discounting}
            >
              {!discounting && <MinusCircle className="h-4 w-4" />}
              Descontar 1 en mostrador
            </Button>
            {(offer.status === "active" || offer.status === "paused") && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full gap-1.5"
                onClick={() => onToggleStatus(offer)}
                disabled={!canToggleStatus}
              >
                <StatusIcon className="h-4 w-4" /> {statusLabel}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full gap-1.5"
              onClick={() => onFlyer(offer)}
            >
              <QrCode className="h-4 w-4" /> Ver flyer / QR
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
