import { Logo, LogoMark } from "@/components/ui/Logo";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { NotificationToggle } from "@/components/pwa/NotificationToggle";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { playNotificationSound, primeNotificationSound } from "@/lib/notification-sound";
import { cn, resolveMediaUrl } from "@/lib/utils";
import {
  BarChart3,
  Bell,
  BellRing,
  CalendarCheck,
  ChevronDown,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Plus,
  QrCode,
  Settings,
  Sparkles,
  Store,
  Sun,
  Tag,
  ShieldCheck,
  X,
} from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/PageLoader";
import { notificationsService } from "@/services/notifications.service";
import { toast } from "sonner";

interface NavItem { to: string; label: string; icon: typeof LayoutDashboard; end?: boolean }

const navigation: { group: string; items: NavItem[] }[] = [
  { group: "Resumen", items: [{ to: "/app", label: "Panel", icon: LayoutDashboard, end: true }] },
  { group: "Catálogo", items: [
    { to: "/app/ofertas", label: "Ofertas e inventario", icon: Tag },
    { to: "/app/sucursales", label: "Sucursales", icon: Store },
  ] },
  { group: "Ventas y operaciones", items: [
    { to: "/app/validar", label: "Validar y entregar", icon: QrCode },
    { to: "/app/reservas", label: "Pedidos y reservas", icon: CalendarCheck },
    { to: "/app/notificaciones", label: "Notificaciones", icon: Bell },
  ] },
  { group: "Marketing", items: [{ to: "/app/fidelizacion", label: "Puntos y recompensas", icon: Sparkles }] },
  { group: "Administración", items: [
    { to: "/app/analitica", label: "Analítica", icon: BarChart3 },
    { to: "/app/ajustes", label: "Datos y ajustes", icon: Settings },
    { to: "/app/admin", label: "Administración global", icon: ShieldCheck },
  ] },
];

export function AppShell() {
  const { business, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadNotif, setUnreadNotif] = useState(0);
  const unreadRef = useRef<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const { count } = await notificationsService.businessUnread();
        if (cancelled) return;
        const previous = unreadRef.current;
        if (previous !== null && count > previous) {
          playNotificationSound();
          toast.success("Nuevo aviso en tu comercio", {
            description: `Tienes ${count} ${count === 1 ? "notificación sin leer" : "notificaciones sin leer"}.`,
            icon: <BellRing className="h-4 w-4" />,
            duration: 7000,
          });
        }
        unreadRef.current = count;
        setUnreadNotif(count);
      } catch {
        // Un error de red transitorio no debe romper el panel; el siguiente ciclo reintenta.
      }
    };

    void load();
    const timer = window.setInterval(() => void load(), 15_000);
    const unlockAudio = () => primeNotificationSound();
    window.addEventListener("pointerdown", unlockAudio, { once: true });

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("pointerdown", unlockAudio);
    };
  }, []);

  const performLogout = (redirectTo: string) => {
    if (loggingOut) return;
    setLoggingOut(true);
    logout();
    navigate(redirectTo, { replace: true });
  };

  const handleLogout = () => performLogout("/");
  const handleDemoExit = () => performLogout("/comercios");

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link to="/app" aria-label="Panel de baaUx">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 lg:hidden"
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pb-2 pt-3">
        {business?.is_demo ? (
          <div
            aria-disabled="true"
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-500 dark:bg-stone-800 dark:text-stone-400"
          >
            <Plus className="h-4 w-4" /> Solo lectura · Demo
          </div>
        ) : (
          <Link
            to="/app/ofertas?nueva=1"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" /> Nueva oferta
          </Link>
        )}
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
        {navigation.map((group) => (
          <div key={group.group}>
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">{group.group}</p>
            <div className="space-y-0.5">
              {group.items
                .filter((item) => item.to !== "/app/admin" || Boolean(business?.is_admin))
                .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                      isActive
                        ? "bg-brand-50 text-brand-800 dark:bg-brand-500/10 dark:text-brand-300"
                        : "text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800/70 dark:hover:text-white",
                    )
                  }
                >
                  <item.icon className="h-[18px] w-[18px]" />
                  <span className="flex-1">{item.label}</span>
                  {item.to === "/app/notificaciones" && unreadNotif > 0 && <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{unreadNotif}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-2 border-t border-stone-200/80 p-4 dark:border-stone-800">
        {business && (
          <div className="rounded-xl bg-stone-50 p-3 dark:bg-stone-800/60">
            <div className="flex items-center gap-2.5">
              {business.logo_url ? (
                <img
                  src={resolveMediaUrl(business.logo_url) ?? business.logo_url}
                  alt=""
                  className="h-9 w-9 rounded-lg border border-stone-200 object-cover dark:border-stone-700"
                />
              ) : (
                <LogoMark className="h-9 w-9" />
              )}
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-stone-800 dark:text-stone-100">
                  {business.name}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  {business.plan === "pro" ? "Plan Local Pro" : "Plan Gratis"} · {business.colony}
                </p>
              </div>
            </div>
            <Link
              to={`/tienda/${business.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
            >
              Ver mi página pública <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 disabled:opacity-60 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-white"
        >
          {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
          {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-stone-200/80 bg-white dark:border-stone-800 dark:bg-stone-900 lg:flex">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-stone-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[290px] animate-slide-up border-r border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-stone-200/70 bg-stone-50/85 px-4 backdrop-blur-xl dark:border-stone-800/80 dark:bg-stone-950/85 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-stone-500 transition hover:bg-stone-200/60 dark:text-stone-400 dark:hover:bg-stone-800 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-stone-400 dark:text-stone-500 sm:inline">Panel de comercio</span>
              <span className="hidden text-stone-300 dark:text-stone-700 sm:inline">/</span>
              <span className="font-semibold text-stone-800 dark:text-stone-100">
                {navigation.flatMap((g) => g.items).find((item) =>
                  item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
                )?.label ?? "Panel"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link to="/ofertas" target="_blank" rel="noopener noreferrer" className="hidden sm:block">
              <Button variant="ghost" size="sm" className="gap-1.5">
                <Store className="h-4 w-4" /> Catálogo
              </Button>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-200/60 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-white"
              aria-label="Cambiar tema"
            >
              {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>

            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl p-1.5 pr-2 transition hover:bg-stone-200/60 dark:hover:bg-stone-800">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
                  {(user?.full_name ?? "U").slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-[120px] truncate text-[13px] font-medium text-stone-700 dark:text-stone-200 sm:block">
                  {user?.full_name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-stone-400 transition group-open:rotate-180" />
              </summary>
              <div className="absolute right-0 top-[calc(100%+8px)] w-56 overflow-hidden rounded-xl border border-stone-200 bg-white p-1.5 shadow-xl dark:border-stone-700 dark:bg-stone-900">
                <div className="px-3 py-2">
                  <p className="truncate text-[13px] font-semibold text-stone-800 dark:text-stone-100">
                    {user?.full_name}
                  </p>
                  <p className="truncate text-[11px] text-stone-500 dark:text-stone-400">{user?.email}</p>
                </div>
                <div className="my-1 h-px bg-stone-100 dark:bg-stone-800" />
                <Link
                  to="/app/ajustes"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                >
                  <Settings className="h-4 w-4" /> Ajustes
                </Link>
                {business && (
                  <Link
                    to={`/tienda/${business.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                  >
                    <ExternalLink className="h-4 w-4" /> Mi página pública
                  </Link>
                )}
                <div className="my-1 h-px bg-stone-100 dark:bg-stone-800" />
                <div className="space-y-1 p-1">
                  <InstallAppButton className="w-full justify-start" variant="ghost" size="sm" />
                  <NotificationToggle
                    kind="merchant"
                    className="w-full justify-start text-[12px]"
                    variant="ghost"
                    size="sm"
                  />
                </div>
                <div className="my-1 h-px bg-stone-100 dark:bg-stone-800" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" /> Cerrar sesión
                </button>
              </div>
            </details>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {business?.is_demo && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Modo demostración · solo lectura. Puedes explorar los módulos con datos de ejemplo.
                Para crear u operar, contrata baaUx.
                {business.demo_expires_at && ` La demo vence el ${new Date(business.demo_expires_at).toLocaleDateString()}.`}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 gap-1.5 rounded-full"
                onClick={handleDemoExit}
              >
                <LogOut className="h-4 w-4" /> Salir de demo
              </Button>
            </div>
          )}
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
