import { cn, resolveMediaUrl } from "@/lib/utils";
import { ImageOff } from "lucide-react";

interface SmartOfferImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  /** Extra classes for the foreground image. */
  imgClassName?: string;
}

/**
 * Product photo framing that keeps the whole product visible:
 * a blurred copy of the same image fills the container while the real
 * image is contained (never aggressively cropped).
 */
export function SmartOfferImage({ src, alt, className, imgClassName }: SmartOfferImageProps) {
  const resolvedSrc = resolveMediaUrl(src);
  return (
    <div
      className={cn(
        "relative isolate flex items-center justify-center overflow-hidden bg-stone-100 dark:bg-stone-800",
        "aspect-[16/10] max-h-[420px] w-full",
        className,
      )}
    >
      {resolvedSrc ? (
        <>
          <img
            src={resolvedSrc}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-35 blur-xl"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-stone-50/20 dark:bg-stone-950/30"
          />
          <img
            src={resolvedSrc}
            alt={alt}
            loading="lazy"
            className={cn("relative z-10 h-full w-full object-contain", imgClassName)}
          />
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 text-stone-400 dark:text-stone-500">
          <ImageOff className="h-8 w-8" aria-hidden="true" />
          <span className="text-xs font-medium">Sin foto del producto</span>
        </div>
      )}
    </div>
  );
}
