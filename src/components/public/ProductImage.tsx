import { cn, resolveMediaUrl } from "@/lib/utils";
import { ImageOff } from "lucide-react";
import { useEffect, useState } from "react";

interface ProductImageProps {
  src: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
}

export function ProductImage({ src, alt, className, imgClassName }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const resolvedSrc = resolveMediaUrl(src);
  const showFallback = !resolvedSrc || failed;

  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-br from-brand-100 via-lime-50 to-amber-50 dark:from-stone-800 dark:via-stone-800 dark:to-stone-900", className)}>
      {showFallback ? (
        <div className="grain flex h-full w-full items-center justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70 text-brand-600 shadow-sm backdrop-blur dark:bg-stone-900/70 dark:text-brand-400">
            <ImageOff className="h-6 w-6" />
          </div>
        </div>
      ) : (
        <img
          src={resolvedSrc ?? undefined}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
