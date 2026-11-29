import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, pages, total, pageSize, onPageChange, className }: PaginationProps) {
  if (pages <= 1) {
    return total > 0 ? (
      <p className={cn("text-xs text-stone-500 dark:text-stone-400", className)}>
        {total} {total === 1 ? "resultado" : "resultados"}
      </p>
    ) : null;
  }

  const start = Math.max(1, Math.min(page - 1, pages - 2));
  const visible = Array.from({ length: Math.min(3, pages) }, (_, index) => start + index).filter(
    (value) => value <= pages,
  );
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="text-xs text-stone-500 dark:text-stone-400">
        Mostrando <span className="font-semibold text-stone-700 dark:text-stone-200">{from}</span>–
        <span className="font-semibold text-stone-700 dark:text-stone-200">{to}</span> de {total}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-500 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:hover:bg-stone-800"
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {visible.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onPageChange(value)}
            aria-current={value === page ? "page" : undefined}
            className={cn(
              "h-9 min-w-9 rounded-lg px-2 text-sm font-medium transition",
              value === page
                ? "bg-brand-600 text-white"
                : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800",
            )}
          >
            {value}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-500 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:hover:bg-stone-800"
          aria-label="Página siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
