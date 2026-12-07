import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useTheme } from "@/context/ThemeContext";
import { cn, scrollToSection } from "@/lib/utils";
import { ArrowRight, Award, Bell, LogOut, Moon, Store, Sun, UserRound } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";

type NavLink = { id: string; label: string; to: string; hash?: string; state?: { flow: string } };

export function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const { isAuthenticated: isCustomer, customer, logout: logoutCustomer } = useCustomerAuth();
  const { theme, toggleTheme } = useTheme();
  const [loggingOut, setLoggingOut] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const hideMobileNav = !isHome;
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
      document.querySelectorAll<HTMLElement>(`[id="${id}"]`).forEach((el) => observer.observe(el));
    });
    return () => {
      observer.disconnect();
      topMarker.remove();
    };
  }, [isLanding, isCustomer, location.pathname]);

  const isLinkActive = (link: NavLink) => link.id === activeId;
  const isCommerceActive = location.pathname.startsWith("/comercios");
  // "Negocios" es una invitación al flujo de comercios: solo para visitantes
  // en la landing. Con sesión de cliente o fuera de "/" se oculta para no
  // desviar al comprador.
  const showBusinessLink = !isCustomer && location.pathname === "/";

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, link: NavLink) => {
    if (!link.hash) return;
    // Solo intercepta anclas de la misma landing: evita apilar entradas de historial.
    if (location.pathname !== (isBusinessContext ? "/comercios" : "/")) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    scrollToSection(link.hash.replace(/^#/, ""));
  };

  useEffect(() => { setNotifOpen(false); }, [location.pathname]);

  return (
    <>
      {/* Desktop navbar */}
      <header className="hidden border-b border-stone-200/60 bg-white/80 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/80 md:block">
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
                  onClick={(event) => handleNavClick(event, link)}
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

            {showBusinessLink && (
              <>
                <span aria-hidden="true" className="mx-1 h-4 w-px bg-stone-200 dark:bg-stone-800" />

                <Link
                  to="/comercios"
                  aria-current={isCommerceActive ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    isCommerceActive
                      ? "border-brand-300 bg-brand-100 text-brand-900 ring-1 ring-brand-300/70 dark:border-brand-500/40 dark:bg-brand-500/20 dark:text-brand-200 dark:ring-brand-500/30"
                      : "border-brand-200/90 bg-brand-50/70 text-brand-800 hover:border-brand-300 hover:bg-brand-100/80 dark:border-brand-500/25 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:border-brand-500/40 dark:hover:bg-brand-500/20",
                  )}
                >
                  <Store className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                  Negocios
                </Link>
              </>
            )}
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
                  <Button variant="ghost" size="sm">Iniciar sesión</Button>
                </Link>
                <Link to={registerPath}>
                  <Button size="sm" className="rounded-full">Crear cuenta</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile navbar: only on Home */}
      {!hideMobileNav && (
        <header className="sticky top-0 z-40 border-b border-stone-200/60 bg-white/95 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/95 md:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link to="/" aria-label="baaUx, inicio" className="flex shrink-0 items-center">
              <Logo />
            </Link>
            <div className="flex items-center gap-0.5">
              {showBusinessLink && (
                <Link
                  to="/comercios"
                  className="mr-0.5 inline-flex h-9 items-center gap-1 rounded-full border border-stone-200 px-2.5 text-xs font-semibold text-stone-700 transition hover:border-brand-200 hover:text-brand-700 dark:border-stone-700 dark:text-stone-200 dark:hover:border-brand-800 dark:hover:text-brand-400"
                >
                  <Store className="h-3.5 w-3.5" />
                  Negocios
                </Link>
              )}
              <Link
                to="/mi-cuenta?tab=puntos"
                className="flex h-12 w-12 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100 active:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800"
                aria-label="Puntos y recompensas"
              >
                <Award className="h-5 w-5" />
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="flex h-12 w-12 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100 active:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800"
                  aria-label="Notificaciones"
                >
                  <Bell className="h-5 w-5" />
                </button>
                {notifOpen && (
                  <>
                    <button type="button" className="fixed inset-0 z-40 cursor-default" aria-label="Cerrar notificaciones" onClick={() => setNotifOpen(false)} />
                    <div className="absolute right-0 top-full z-50 mt-1 w-72 rounded-2xl border border-stone-200 bg-white p-4 shadow-lg dark:border-stone-700 dark:bg-stone-900">
                      <p className="text-sm font-semibold text-stone-900 dark:text-white">Notificaciones</p>
                      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">No tienes notificaciones por ahora.</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>
      )}
    </>
  );
}
