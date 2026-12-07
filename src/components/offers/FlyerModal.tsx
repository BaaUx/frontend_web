import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { Modal } from "@/components/ui/Modal";
import {
  absoluteOfferUrl,
  formatDateTime,
  mapsLink,
  money,
  resolveMediaUrl,
} from "@/lib/utils";
import type { Business, Offer } from "@/types";
import { toPng } from "html-to-image";
import { Copy, Download, MessageCircle, Printer, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface FlyerModalProps {
  open: boolean;
  offer: Offer | null;
  business: Business | null;
  onClose: () => void;
}

export function FlyerModal({ open, offer, business, onClose }: FlyerModalProps) {
  const flyerRef = useRef<HTMLDivElement>(null);
  const [sharing, setSharing] = useState(false);
  const url = offer ? absoluteOfferUrl(offer.public_id) : "";
  const discount =
    offer && offer.original_price_cents > offer.price_cents
      ? Math.round(
          ((offer.original_price_cents - offer.price_cents) / offer.original_price_cents) * 100,
        )
      : 0;

  const shareText = offer
    ? `${offer.title} en ${business?.name ?? "mi comercio"} por ${money(offer.price_cents)}. Aparta con tu nombre: ${url}`
    : "";

  const download = async () => {
    if (!flyerRef.current || !offer) return;
    try {
      const dataUrl = await toPng(flyerRef.current, { pixelRatio: 2, backgroundColor: "#ffffff" });
      const link = document.createElement("a");
      link.download = `baaux-${offer.public_id}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Flyer descargado");
    } catch {
      toast.error("No pudimos generar la imagen. Intenta de nuevo.");
    }
  };

  const shareWhatsApp = async () => {
    if (!flyerRef.current || !offer || sharing) return;
    setSharing(true);
    try {
      const dataUrl = await toPng(flyerRef.current, { pixelRatio: 2, backgroundColor: "#ffffff" });
      const blob = await (await fetch(dataUrl)).blob();
      const fileName = `baaux-${offer.public_id}.png`;
      const file = new File([blob], fileName, { type: "image/png" });

      if (typeof navigator.share === "function" && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: shareText, title: offer.title });
          toast.success("Flyer compartido");
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }

      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener");
      toast.success("Flyer descargado. Adjúntalo en WhatsApp.");
    } catch {
      toast.error("No pudimos compartir el flyer. Intenta de nuevo.");
    } finally {
      setSharing(false);
    }
  };

  const print = async () => {
    if (!flyerRef.current || !offer) return;
    try {
      const dataUrl = await toPng(flyerRef.current, { pixelRatio: 2, backgroundColor: "#ffffff" });
      const win = window.open("", "_blank", "width=680,height=900");
      if (!win) {
        toast.error("Permite las ventanas emergentes para imprimir.");
        return;
      }
      win.document.write(
        `<html><head><title>${offer.title}</title></head><body style="margin:0;display:flex;justify-content:center;padding:24px"><img src="${dataUrl}" style="width:100%;max-width:560px" onload="window.print()"/></body></html>`,
      );
      win.document.close();
    } catch {
      toast.error("No pudimos preparar la impresión.");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Flyer y enlace de la oferta"
      description="Compártelo por WhatsApp, imprímelo o pégalo en tu mostrador."
      footer={
        <>
          <Button variant="outline" onClick={print} className="gap-2">
            <Printer className="h-4 w-4" /> Imprimir
          </Button>
          <Button variant="outline" onClick={download} className="gap-2">
            <Download className="h-4 w-4" /> Descargar PNG
          </Button>
          <Button onClick={shareWhatsApp} loading={sharing} className="gap-2">
            <MessageCircle className="h-4 w-4" /> Compartir por WhatsApp
          </Button>
        </>
      }
    >
      {offer ? (
        <div className="space-y-4">
          <div ref={flyerRef} className="mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl bg-white text-stone-900">
            <div className="flex items-center justify-between bg-brand-700 px-5 py-3.5">
              <span className="inline-flex items-center gap-2">
                <LogoMark className="h-7 w-7" />
                <span className="font-display text-lg font-extrabold text-white">
                  baa<span className="text-brand-200">Ux</span>
                </span>
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Oferta flash
              </span>
            </div>

            <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-stone-100 to-stone-200">
              {offer.image_url ? (
                <img src={resolveMediaUrl(offer.image_url) ?? offer.image_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-stone-400">
                  <LogoMark className="h-16 w-16" />
                </div>
              )}
              {discount > 0 && (
                <span className="absolute left-4 top-4 rounded-full bg-brand-600 px-3 py-1.5 text-sm font-extrabold text-white shadow">
                  -{discount}%
                </span>
              )}
            </div>

            <div className="px-5 pb-5 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                {business?.name}
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold leading-tight text-stone-900">{offer.title}</h3>

              <div className="mt-3 flex items-end gap-2">
                <span className="font-display text-3xl font-extrabold text-stone-900">
                  {money(offer.price_cents)}
                </span>
                {offer.original_price_cents > offer.price_cents && (
                  <span className="pb-1 text-base text-stone-400 line-through">
                    {money(offer.original_price_cents)}
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-end justify-between gap-4 border-t border-stone-200 pt-3">
                <div className="min-w-0 text-[11px] leading-relaxed text-stone-600">
                  <p className="font-semibold text-stone-800">
                    Aparta escaneando el QR
                  </p>
                  <p className="truncate">{url.replace(/^https?:\/\//, "")}</p>
                  <p className="mt-1">
                    Vence {formatDateTime(offer.expires_at)}
                  </p>
                  <p>{offer.available_units} unidades disponibles</p>
                  {business?.phone && <p>Tel. {business.phone}</p>}
                </div>
                <div className="shrink-0 rounded-xl border border-stone-200 bg-white p-2">
                  <QRCodeSVG value={url} size={84} level="M" />
                </div>
              </div>

              {business && (
                <p className="mt-3 truncate text-[10px] text-stone-500">
                  {business.address ? `${business.address} · ` : ""}
                  {business.colony}, {business.city}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-700 dark:bg-stone-800/60">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-600 dark:text-stone-300">
              <QrCode className="h-3.5 w-3.5" /> Enlace público
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-white px-2.5 py-2 text-[11px] text-stone-600 dark:bg-stone-900 dark:text-stone-300">
                {url}
              </code>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => {
                  void navigator.clipboard.writeText(url);
                  toast.success("Enlace copiado");
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copiar
              </Button>
            </div>
            {business && (
              <a
                href={mapsLink(business.address, business.colony)}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-[11px] font-semibold text-brand-700 dark:text-brand-400"
              >
                Ver ubicación en el mapa
              </a>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
