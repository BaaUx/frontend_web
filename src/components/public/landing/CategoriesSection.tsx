import { CATEGORIES } from "@/lib/constants";
import { Package } from "lucide-react";
import { Link } from "react-router-dom";
import { categoryIcons } from "./landing.data";

export function CategoriesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Categorías</h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Encuentra lo que buscas por tipo de producto.</p>
        </div>
        <Link to="/ofertas" className="text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300">Ver todo</Link>
      </div>
      <div className="mt-6 flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4">
        {CATEGORIES.map((cat) => {
          const Icon = categoryIcons[cat] ?? Package;
          return (
            <Link
              key={cat}
              to={`/ofertas?category=${encodeURIComponent(cat)}`}
              className="group flex w-[88px] shrink-0 flex-col items-center gap-2.5 rounded-2xl border border-stone-200/80 bg-white p-3 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/80 dark:hover:border-brand-800 sm:w-24"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-400 dark:ring-brand-500/20 sm:h-14 sm:w-14">
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
              <span className="text-[11px] font-medium leading-tight text-stone-600 dark:text-stone-300 sm:text-xs">{cat}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
