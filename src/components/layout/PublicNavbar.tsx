import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";
import { ArrowRight, LayoutDashboard, LogOut, Menu, Moon, Sun, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";

type NavLink = { id: string; label: string; to: string; hash?: string; state?: { flow: string } };

export function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const { isAuthenticated: isCustomer, customer, logout: logoutCustomer } = useCustomerAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  // Keep the comercio flow on shared pages such as /quienes-somos.
  const businessState = (location.state as { flow?: string } | null)?.flow === "comercio";
  const isBusinessContext = location.pathname.startsWith("/comercios") || businessState;
  const isLanding = location.pathname === "/" || location.pathname === "/comercios";
  const loginPath = isBusinessContext ? "/login" : "/cliente/login";
  const registerPath = isBusinessContext ? "/registro" : "/cliente/registro";
  const customerName = customer?.full_name?.trim().split(/\s+/)[0] || "Mi cuenta";

  const handleCustomerLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      logoutCustomer();
      setOpen(false);
      navigate("/", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const landingLinks: NavLink[] = isBusinessContext
    ? [
        { id: "inicio", label: "Inicio", to: "/comercios", hash: "#inicio" },
        { id: "como-funciona", label: "Cómo funciona", to: "/comercios#como-funciona" },
        { id: "precios", label: "Precios", to: "/comercios#precios" },
        { id: "contacto", label: "Contacto", to: "/comercios#contacto" },
        { id: "quienes-somos", label: "Quiénes somos", to: "/quienes-somos", state: { flow: "comercio" } },
      ]
    : [
        { id: "inicio", label: "Inicio", to: "/", hash: "#inicio" },
        { id: "como-funciona", label: "Cómo funciona", to: "/#como-funciona" },
        { id: "quienes-somos", label: "Quiénes somos", to: "/quienes-somos", state: { flow: "cliente" } },
      ];

  const customerLinks: NavLink[] = [
    { id: "ofertas", label: "Ofertas", to: "/ofertas" },
    { id: "mi-cuenta", label: "Mi cuenta", to: "/mi-cuenta" },
  ];

  // Cliente con sesión: menú simple y sin rutas rotas. Visitante: menú de landing.
  const activeLinks: NavLink[] = isCustomer ? customerLinks : landingLinks;

  const [activeId, setActiveId] = useState<string>(isLanding ? "inicio" : "");

  // active by route for non-section links
  useEffect(() => {
    if (isCustomer) {
      if (location.pathname.startsWith("/mi-cuenta")) setActiveId("mi-cuenta");
      else if (location.pathname.startsWith("/ofertas") || location.pathname.startsWith("/tienda") || location.pathname.startsWith("/reserva")) setActiveId("ofertas");
      else setActiveId("");
      return;
    }
    if (location.pathname === "/quienes-somos") {
      setActiveId("quienes-somos");
      return;
    }
    if (!isLanding) {
      setActiveId("");
      return;
    }
    // reset on landing entry
    if (location.hash) {
      const id = location.hash.replace("#", "");
      if (landingLinks.some((l) => l.id === id)) setActiveId(id);
    } else {
      setActiveId("inicio");
    }
  }, [location.pathname, location.hash, isLanding, isCustomer]);

  // IntersectionObserver for section tracking on landings
  useEffect(() => {
    if (!isLanding || isCustomer) return;
    const ids = landingLinks.map((l) => l.id).filter((id) => id !== "quienes-somos");
    const topMarker = document.createElement("div");
    topMarker.id = "__inicio_marker__";
    topMarker.style.position = "absolute";
    topMarker.style.top = "0";
    topMarker.style.height = "1px";
    document.body.prepend(topMarker);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length === 0) return;
        const id = visible[0].target.id === "__inicio_marker__" ? "inicio" : visible[0].target.id;
        if (id) setActiveId(id);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );
    observer.observe(topMarker);
    ids.forEach((id) => {
      if (id === "inicio") return;
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => {
      observer.disconnect();
      topMarker.remove();
    };
  }, [isLanding, isCustomer, location.pathname]);

  const isLinkActive = (link: NavLink) => link.id === activeId;

  const handleNavClick = (link: NavLink) => {
    setOpen(false);
    if (link.hash && location.pathname === (isBusinessContext ? "/comercios" : "/")) {
      const id = link.hash.replace("#", "");
      if (id === "inicio") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header className="border-b border-stone-200/60 bg-white/80 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/80">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="baaUx, inicio" className="flex shrink-0 items-center">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {activeLinks.map((link) => {
            const active = isLinkActive(link);
            return (
              <Link
                key={link.label}
                to={link.to}
                state={link.state}
                onClick={() => handleNavClick(link)}
                className={cn(
                  "group relative rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "text-brand-700 dark:text-brand-400"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-white",
                )}
              >
                <span className="relative z-10">{link.label}</span>
                {active && <span className="absolute inset-x-2 -bottom-1 h-0.5 rounded-full bg-brand-600 dark:bg-brand-400" />}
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
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

          {isAuthenticated ? (
            <Link to="/app" className="hidden sm:block">
              <Button size="sm" variant="secondary" className="gap-1.5 rounded-full">
                Ir al panel <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : isCustomer ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-200">
                <UserRound className="h-3.5 w-3.5" />
                {customerName}
              </span>
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5 text-stone-500 hover:text-rose-600 dark:text-stone-400 dark:hover:text-rose-400"
                onClick={handleCustomerLogout}
                loading={loggingOut}
              >
                {!loggingOut && <LogOut className="h-4 w-4" />}
                Cerrar sesión
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link to={loginPath}>
                <Button variant="ghost" size="sm">
                  Iniciar sesión
                </Button>
              </Link>
              <Link to={registerPath}>
                <Button size="sm" className="rounded-full">
                  Crear cuenta
                </Button>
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
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "mx-auto grid max-w-7xl overflow-hidden rounded-2xl border border-stone-200 bg-white transition-all duration-300 md:hidden dark:border-stone-800 dark:bg-stone-950",
          open ? "max-h-96 opacity-100" : "max-h-0 border-transparent opacity-0",
        )}
      >
        <div className="space-y-1 px-3 py-3">
          {activeLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              state={link.state}
              onClick={() => handleNavClick(link)}
              className={cn(
                "block rounded-xl px-3 py-2.5 text-sm font-medium transition",
                isLinkActive(link)
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
                  : "text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="flex flex-col gap-2 border-t border-stone-200 pt-3 dark:border-stone-800">
            {isAuthenticated ? (
              <Link to="/app" onClick={() => setOpen(false)}>
                <Button className="w-full gap-2 rounded-full">
                  <LayoutDashboard className="h-4 w-4" /> Ir al panel
                </Button>
              </Link>
            ) : isCustomer ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1 text-sm font-medium text-stone-700 dark:text-stone-200">
                  <UserRound className="h-4 w-4 text-stone-400" />
                  {customer?.full_name || "Mi cuenta"}
                </div>
                <Button
                  variant="outline"
                  className="w-full gap-2 text-rose-600 hover:text-rose-700 dark:text-rose-400"
                  onClick={handleCustomerLogout}
                  loading={loggingOut}
                >
                  {!loggingOut && <LogOut className="h-4 w-4" />}
                  Cerrar sesión
                </Button>
              </>
            ) : (
              <>
                <Link to={loginPath} onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Iniciar sesión
                  </Button>
                </Link>
                <Link to={registerPath} onClick={() => setOpen(false)}>
                  <Button className="w-full rounded-full">Crear cuenta</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
