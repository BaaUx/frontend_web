import { Badge } from "@/components/ui/Badge";
import { OFFER_STATUS_LABEL, RESERVATION_STATUS_LABEL } from "@/lib/constants";
import type { OfferStatus, ReservationStatus } from "@/types";

const offerVariants: Record<string, "success" | "warning" | "muted" | "danger" | "neutral"> = {
  active: "success",
  paused: "warning",
  closed: "muted",
  expired: "danger",
  sold_out: "neutral",
};

const reservationVariants: Record<string, "warning" | "info" | "success" | "danger" | "muted"> = {
  pending: "warning",
  confirmed: "info",
  picked_up: "success",
  rejected: "danger",
  cancelled: "muted",
  expired: "muted",
};

export function OfferStatusBadge({ status }: { status: OfferStatus | string }) {
  return (
    <Badge variant={offerVariants[status] ?? "neutral"} dot>
      {OFFER_STATUS_LABEL[status] ?? status}
    </Badge>
  );
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus | string }) {
  return (
    <Badge variant={reservationVariants[status] ?? "neutral"} dot>
      {RESERVATION_STATUS_LABEL[status] ?? status}
    </Badge>
  );
}
