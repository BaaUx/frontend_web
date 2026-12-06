import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";

export function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando página"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Cargando página…</span>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-3 h-4 w-72 max-w-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
      <Skeleton className="mt-6 h-64 w-full rounded-2xl" />
    </div>
  );
}
