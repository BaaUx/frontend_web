import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";
import { ArrowRight, LayoutDashboard, Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/Button";

const links = [
  { to: "/ofertas", label: "Explorar ofertas" },
  { to: "/#como-funciona", label: "Cómo funciona" },
];

const customerLinks = [
  { to: "/mi-tienda", label: "Inicio" },
  { to: "/mi-cuenta?tab=pedidos", label: "Mis pedidos" },
  { to: "/mi-cuenta?tab=puntos", label: "Mis puntos" },
  { to: "/mi-cuenta?tab=perfil", label: "Mi perfil" },
];

export function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const { isAuthenticated: isCustomer } = useCustomerAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isBusinessContext = location.pathname.startsWith("/comercios");
  const loginPath = isBusinessContext ? "/login" : "/cliente/login";
  const registerPath = isBusinessContext ? "/registro" : "/cliente/registro";
  const isLinkActive = (to: string) => {
    const [path, query] = to.split("?");
    if (location.pathname !== path) return false;
    return !query || location.search.includes(query);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-stone-50/85 backdrop-blur-xl dark:border-stone-800/80 dark:bg-stone-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="baaUx, inicio" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {(isCustomer ? customerLinks : links).map((link) => {
            const active = isLinkActive(link.to);
            return (
              <Link
                key={link.label}
                to={link.to}
                className={cn(
                  "group relative rounded-lg px-3 py-2 text-sm font-medium transition-all duration-300",
                  active
                    ? "text-brand-700 dark:text-brand-300"
                    : "text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white",
                )}
              >
                <span className="relative z-10">{link.label}</span>
                <span
                  className={cn(
                    "absolute inset-x-2 -bottom-0.5 h-0.5 origin-center rounded-full bg-gradient-to-r from-brand-500 to-lime-500 transition-transform duration-300",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  )}
                />
                {active && <span className="absolute inset-0 -z-0 rounded-lg bg-brand-50/80 dark:bg-brand-500/10" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-200/60 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-white"
            aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
          >
            {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          {isAuthenticated ? (
            <Link to="/app" className="hidden sm:block">
              <Button size="sm" className="gap-1.5">
                Ir al panel <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : isCustomer ? null : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link to={loginPath}>
                <Button variant="ghost" size="sm">
                  Iniciar sesión
                </Button>
              </Link>
              <Link to={registerPath}>
                <Button size="sm">Crear cuenta</Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-stone-600 transition hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-800 md:hidden"
            aria-label="Abrir menú"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "grid overflow-hidden border-t border-stone-200/70 transition-all duration-300 dark:border-stone-800 md:hidden",
          open ? "max-h-96 opacity-100" : "max-h-0 border-transparent opacity-0",
        )}
      >
        <div className="space-y-1 px-4 py-3">
          {(isCustomer ? customerLinks : links).map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setOpen(false)}
              className={cn(
                "block rounded-lg px-3 py-2.5 text-sm font-medium transition",
                isLinkActive(link.to)
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                  : "text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800",
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="flex flex-col gap-2 border-t border-stone-200 pt-3 dark:border-stone-800">
            {isAuthenticated ? (
              <Link to="/app" onClick={() => setOpen(false)}>
                <Button className="w-full gap-2">
                  <LayoutDashboard className="h-4 w-4" /> Ir al panel
                </Button>
              </Link>
            ) : isCustomer ? null : (
              <>
                <Link to={loginPath} onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Iniciar sesión
                  </Button>
                </Link>
                <Link to={registerPath} onClick={() => setOpen(false)}>
                  <Button className="w-full">Crear cuenta gratis</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
