import { cn } from "@/lib/utils";

export function LogoMark({ className, src = "/icons/baaux.svg" }: { className?: string; src?: string }) {
  return <img src={src} alt="" aria-hidden className={cn("h-20 w-auto", className)} />;
}

export function Logo({
  className,
  markOnly,
  markClassName = "h-12",
  markSrc = "/icons/ba-mark.svg",
}: {
  className?: string;
  markOnly?: boolean;
  markClassName?: string;
  markSrc?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} src={markSrc} />
      {!markOnly && (
        <span className="font-display text-[22px] font-black tracking-tight text-stone-900 dark:text-white">
          Baa<span className="text-brand-600 dark:text-brand-400">Ux</span>
        </span>
      )}
    </span>
  );
}
