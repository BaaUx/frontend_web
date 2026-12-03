import { cn } from "@/lib/utils";
import { Compass, Home, Settings, ShoppingBag } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const items = [
  { to: "/", label: "Inicio", icon: Home, match: (p: string) => p === "/" },
  { to: "/ofertas", label: "Explorar", icon: Compass, match: (p: string) => p.startsWith("/ofertas") || p.startsWith("/tienda") },
  { to: "/mi-cuenta?tab=pedidos", label: "Pedidos", icon: ShoppingBag, match: (p: string, s: string) => p.startsWith("/reserva") || (p.startsWith("/mi-cuenta") && s.includes("tab=pedidos")) },
  { to: "/mi-cuenta?tab=ajustes", label: "Ajustes", icon: Settings, match: (p: string, s: string) => p.startsWith("/mi-cuenta") && !s.includes("tab=pedidos") },
];

export function MobileBottomNav() {
  const { pathname, search } = useLocation();
  if (pathname.startsWith("/comercios") || pathname.startsWith("/login") || pathname.startsWith("/registro") || pathname.startsWith("/cliente/")) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg dark:border-stone-800 dark:bg-stone-950/95 md:hidden" aria-label="Navegación principal">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-4 px-2">
        {items.map(({ to, label, icon: Icon, match }) => {
          const active = match(pathname, search);
          return (
            <Link
              key={label}
              to={to}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition",
                active ? "text-brand-600 dark:text-brand-400" : "text-stone-400 hover:text-stone-700 dark:text-stone-500 dark:hover:text-stone-200",
              )}
            >
              <Icon className={cn("h-5 w-5", active && "stroke-[2.2]")} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
