import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("h-9 w-9", className)}>
      <defs>
        <linearGradient id="baaux-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#059669" />
          <stop offset="1" stopColor="#65A30D" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#baaux-logo)" />
      <path
        d="M18 31h28l-3.2 16.4A7 7 0 0 1 35.9 53H28.1a7 7 0 0 1-6.9-5.6L18 31Z"
        fill="#ECFCCB"
      />
      <path
        d="M32 31v-9m0 0c0-5.5 3.6-9.2 9-9.7-.3 5.5-3.9 9.2-9 9.7Zm0 0c0-5.5-3.6-9.2-9-9.7.3 5.5 3.9 9.2 9 9.7Z"
        stroke="#ECFCCB"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M25 39h14" stroke="#65A30D" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, markOnly }: { className?: string; markOnly?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {!markOnly && (
        <span className="font-display text-[22px] font-extrabold tracking-tight text-stone-900 dark:text-white">
          baa<span className="text-brand-600 dark:text-brand-400">Ux</span>
        </span>
      )}
    </span>
  );
}
