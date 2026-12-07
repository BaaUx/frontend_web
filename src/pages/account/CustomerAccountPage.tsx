import { ProductImage } from "@/components/public/ProductImage";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReservationStatusBadge } from "@/components/ui/StatusBadge";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { NotificationToggle } from "@/components/pwa/NotificationToggle";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useTheme } from "@/context/ThemeContext";
import { favorites } from "@/lib/favorites";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { cn, money, pickupLabel, errorMessage } from "@/lib/utils";
import { loyaltyService } from "@/services/loyalty.service";
import { notificationsService, type NotificationItem } from "@/services/notifications.service";
import { customerReservationsService } from "@/services/customer.service";
import { publicService } from "@/services/public.service";
import type { OfferPublic } from "@/types";
import {
  ArrowLeft, Award, BellRing, ChevronDown, ChevronRight, Headphones, Heart, HelpCircle, Info, LogOut, Moon, Pencil, RefreshCw, ShoppingBag, Store, Sun, UserRound, X,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

export function CustomerAccountPage() {
  useDocumentTitle("Mi cuenta");
  const { customer, logout, reservations, refreshReservations, updateCustomer } = useCustomerAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab: "pedidos" | "ajustes" | "puntos" | "favoritos" | "faq" | "notificaciones" =
    rawTab === "pedidos" ? "pedidos" : rawTab === "puntos" ? "puntos" : rawTab === "favoritos" ? "favoritos" : rawTab === "faq" ? "faq" : rawTab === "notificaciones" ? "notificaciones" : "ajustes";

  const points = useApi(() => loyaltyService.myPoints(), []);
  const rewards = useApi(() => loyaltyService.rewards(), []);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [favOffers, setFavOffers] = useState<OfferPublic[]>([]);
  const [favLoading, setFavLoading] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [movementsByBiz, setMovementsByBiz] = useState<Record<number, { id: number; delta: number; reason: string; reference: string | null; created_at: string }[]>>({});

  useEffect(() => {
    if (customer) { setName(customer.full_name); setPhone(customer.phone ?? ""); }
  }, [customer]);

  useEffect(() => {
    if (!customer) return;
    void notificationsService.customerList().then(setNotifications).catch(() => null);
  }, [customer, tab]);

  useEffect(() => {
    if (tab !== "puntos" || !points.data?.length) return;
    void Promise.all(points.data.map(async (p) => {
      try { const mv = await loyaltyService.movements(p.business_id); return [p.business_id, mv] as const; } catch { return [p.business_id, []] as const; }
    })).then((rows) => setMovementsByBiz(Object.fromEntries(rows)));
  }, [tab, points.data]);

  useEffect(() => {
    const loadFavs = async () => {
      const ids = favorites.list();
      if (ids.length === 0) { setFavOffers([]); return; }
      setFavLoading(true);
      try {
        const results = await Promise.all(ids.map(async (id) => { try { return await publicService.offer(id, { track: false }); } catch { return null; } }));
        const now = Date.now();
        const kept: OfferPublic[] = [];
        for (const o of results) {
          if (!o) continue;
          const expiredMs = now - new Date(o.expires_at).getTime();
          if (expiredMs > 3 * 24 * 60 * 60 * 1000) { favorites.remove(o.public_id); continue; }
          kept.push(o);
        }
        setFavOffers(kept);
      } finally {
        setFavLoading(false);
      }
    };
    void loadFavs();
    window.addEventListener("baaux:favorites", loadFavs);
    return () => window.removeEventListener("baaux:favorites", loadFavs);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCustomer({ full_name: name, phone: phone || null });
      toast.success("Perfil actualizado");
      setEditing(false);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => { logout(); navigate("/", { replace: true }); };

  if (!customer) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={UserRound}
          title="Inicia sesión para ver tu cuenta"
          description="Crea una cuenta gratis para apartar ofertas, ver tus códigos QR y acumular puntos."
          action={<Link to="/cliente/login"><Button>Iniciar sesión</Button></Link>}
        />
      </div>
    );
  }

  const pendingCount = reservations.filter((r) => r.status === "pending" || r.status === "confirmed").length;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 sm:px-6 sm:pt-10">
      <div className="sticky top-0 z-30 -mx-4 mb-4 flex h-14 items-center gap-2 border-b border-stone-200/60 bg-white/95 px-4 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/95 sm:hidden">
        {(tab === "puntos" || tab === "favoritos" || tab === "faq" || tab === "notificaciones") ? (
          <button type="button" onClick={() => setSearchParams({ tab: "ajustes" })} className="flex h-12 w-12 -ml-2 items-center justify-center rounded-full text-stone-700 transition hover:bg-stone-100 active:bg-stone-200 dark:text-stone-200 dark:hover:bg-stone-800" aria-label="Volver a ajustes">
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : <div className="w-10 -ml-2" />}
        <h1 className="flex-1 font-display text-lg font-bold tracking-tight">
          {tab === "pedidos" ? "Pedidos" : tab === "puntos" ? "Puntos y recompensas" : tab === "favoritos" ? "Favoritos" : tab === "faq" ? "Preguntas frecuentes" : tab === "notificaciones" ? "Notificaciones" : "Ajustes"}
        </h1>
        <div className="w-10" />
      </div>

      <div className="hidden sm:block">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Mi cuenta</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{customer.email}</p>
        <div className="mt-5 flex gap-2">
          {(["pedidos", "ajustes"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setSearchParams({ tab: t })} className={`rounded-full px-4 py-2 text-sm font-medium transition ${tab === t ? "bg-brand-600 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300"}`}>
              {t === "pedidos" ? "Pedidos" : "Ajustes"}
            </button>
          ))}
        </div>
      </div>

      {tab === "pedidos" && (
        <div className="mt-2 sm:mt-6">
          <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-4">
            <div className="rounded-2xl bg-stone-50 p-3 text-center dark:bg-stone-800/60 sm:p-4">
              <p className="font-display text-xl font-extrabold sm:text-2xl">{reservations.length}</p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">Compras</p>
            </div>
            <div className="rounded-2xl bg-brand-50 p-3 text-center dark:bg-brand-500/10 sm:p-4">
              <p className="font-display text-xl font-extrabold text-brand-700 dark:text-brand-400 sm:text-2xl">{pendingCount}</p>
              <p className="text-[11px] text-brand-700/70 dark:text-brand-400/70">Pendientes</p>
            </div>
            <div className="rounded-2xl bg-stone-50 p-3 text-center dark:bg-stone-800/60 sm:p-4">
              <p className="font-display text-xl font-extrabold sm:text-2xl">{reservations.filter((r) => r.status === "picked_up").length}</p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">Recogidas</p>
            </div>
          </div>
          <div className="mb-3 flex justify-end">
            <button type="button" onClick={() => void refreshReservations()} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-50 active:bg-brand-100 dark:text-brand-400 dark:hover:bg-brand-500/10">
              <RefreshCw className="h-4 w-4" /> Actualizar
            </button>
          </div>
          {reservations.length === 0 ? (
            <div className="surface">
              <EmptyState icon={ShoppingBag} title="Aún no tienes pedidos" description="Explora ofertas de comercios cercanos y aparta con tu código QR." action={<Link to="/ofertas"><Button>Explorar ofertas</Button></Link>} />
            </div>
          ) : (
            <div className="space-y-3">
              {reservations.map((reservation) => (
                <Link key={reservation.id} to={`/reserva/${reservation.public_code}`} className="block">
                  <Card className="transition hover:border-brand-200 hover:shadow-sm active:scale-[0.995] dark:hover:border-brand-800">
                    <CardContent className="p-4">
                      <div className="flex gap-3">
                        <ProductImage src={reservation.offer.image_url} alt={reservation.offer.title} className="h-[76px] w-[76px] shrink-0 rounded-xl border border-stone-200 dark:border-stone-700" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">{reservation.offer.business_name ?? "Comercio"}</p>
                              <h3 className="truncate font-display text-sm font-bold leading-tight sm:text-base">{reservation.offer.title}</h3>
                            </div>
                            <ReservationStatusBadge status={reservation.status} />
                          </div>
                          <p className="mt-1 text-sm"><span className="font-semibold">{reservation.quantity}</span> ud. · <span className="font-semibold text-brand-700 dark:text-brand-400">{money(reservation.amount_due_cents ?? Math.max((reservation.subtotal_cents ?? reservation.offer.price_cents * reservation.quantity) - (reservation.redeem_discount_cents ?? 0), 0))}</span></p>
                          <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">{pickupLabel(reservation.pickup_at)} · <span className="font-mono font-semibold">{reservation.public_code}</span></p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            {reservation.offer.business_slug && (
                              <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/tienda/${reservation.offer.business_slug}`); }} className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 dark:text-brand-400">
                                <Store className="h-3 w-3" /> Ver tienda
                              </button>
                            )}
                            {(reservation.status === "pending" || reservation.status === "confirmed") && (
                              <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCancelTarget(reservation.public_code); }} className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                                <X className="h-3 w-3" /> Cancelar
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "puntos" && (
        <div className="mt-2 space-y-5 sm:mt-6">
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
            <div className="px-4 pb-2 pt-4 sm:px-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">Mis puntos</p>
            </div>
            <div className="px-4 pb-4 sm:px-5">
              <div className="space-y-2">
                {points.data?.length ? points.data.map((p) => (
                  <div key={p.business_id} className="rounded-2xl bg-stone-50 px-4 py-3 dark:bg-stone-800/60">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{p.business_name}</span>
                      <span className="font-display font-bold text-brand-700 dark:text-brand-400">{p.points} pts</span>
                    </div>
                    {movementsByBiz[p.business_id]?.length ? (
                      <div className="mt-2 space-y-1 border-t border-stone-200 pt-2 dark:border-stone-700">
                        {movementsByBiz[p.business_id].slice(0,10).map((m) => (
                          <div key={m.id} className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate text-stone-500 dark:text-stone-400">{m.reason}{m.reference ? ` · ${m.reference}` : ""}</span>
                            <span className={m.delta >= 0 ? "font-medium text-emerald-600" : "font-medium text-rose-600"}>{m.delta > 0 ? "+" : ""}{m.delta}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                )) : <p className="py-2 text-sm text-stone-500 dark:text-stone-400">Aún no tienes puntos. Compra en un comercio con programa activo.</p>}
              </div>
            </div>
          </section>
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
            <div className="px-4 pb-2 pt-4 sm:px-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">Recompensas disponibles</p>
            </div>
            <div className="px-4 pb-4 sm:px-5">
              {rewards.data?.length ? (
                <div className="space-y-2">
                  {rewards.data.map((r) => (
                    <div key={r.id} className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl bg-stone-50 px-4 py-3 dark:bg-stone-800/60">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{r.name}</p>
                        <p className="text-xs text-stone-500">{r.points_cost} pts · {r.stock} disponibles</p>
                      </div>
                      <Button size="sm" className="rounded-full" onClick={async () => { try { await loyaltyService.redeem(r.id); toast.success("Recompensa canjeada"); rewards.reload(); points.reload(); } catch (e) { toast.error(errorMessage(e)); } }}>Canjear</Button>
                    </div>
                  ))}
                </div>
              ) : <p className="py-2 text-sm text-stone-500 dark:text-stone-400">No hay recompensas activas por ahora.</p>}
            </div>
          </section>
        </div>
      )}

      {tab === "favoritos" && (
        <div className="mt-2 space-y-4 sm:mt-6">
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
            <div className="px-4 pb-2 pt-4 sm:px-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">Tus favoritos</p>
            </div>
            <div className="px-4 pb-4 sm:px-5">
              {favLoading ? (
                <p className="py-2 text-sm text-stone-500">Cargando favoritos...</p>
              ) : favOffers.length === 0 ? (
                <EmptyState icon={Heart} title="Aún no tienes favoritos" description="Guarda ofertas desde su detalle para verlas aquí." action={<Link to="/ofertas"><Button>Explorar ofertas</Button></Link>} />
              ) : (
                <div className="space-y-2">
                  {favOffers.map((o) => {
                    const expired = o.status === "expired" || new Date(o.expires_at).getTime() <= Date.now();
                    return (
                    <div key={o.public_id} className={cn("flex items-center gap-3 rounded-2xl bg-stone-50 p-3 dark:bg-stone-800/60", expired && "opacity-80")}>
                      <Link to={`/ofertas/${o.public_id}`} className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-stone-900 dark:text-white">{o.title}</p>
                        <p className="text-xs text-stone-500">{o.business?.name ?? "Comercio"} · {money(o.price_cents)}</p>
                        {expired && <p className="mt-0.5 text-xs font-medium text-rose-600 dark:text-rose-400">Venció la oferta</p>}
                      </Link>
                      <button type="button" onClick={() => favorites.remove(o.public_id)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10" aria-label="Quitar de favoritos">
                        <Heart className="h-5 w-5 fill-rose-500" />
                      </button>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {tab === "faq" && (
        <div className="mt-2 space-y-3 sm:mt-6">
          {[
            { q: "¿Cómo aparto una oferta?", a: "Abre una oferta, elige cantidad y hora de recogida dentro del mismo día, y confirma. Recibirás un código QR para mostrar en el comercio." },
            { q: "¿Cuándo pago?", a: "El pago se realiza al recoger en el comercio. En baaUx solo apartas la oferta; el comercio confirma la entrega." },
            { q: "¿Puedo cancelar una reserva?", a: "Sí, mientras no haya sido recogida. Si no recoges a tiempo, la reserva puede expirar y las unidades se liberan." },
            { q: "¿Cómo funcionan los puntos?", a: "Algunos comercios otorgan puntos al completar una recogida. Puedes verlos y canjear recompensas en Puntos y recompensas." },
            { q: "¿Qué pasa si la oferta ya no está disponible?", a: "Si otro cliente tomó las últimas unidades, verás que la oferta está apartada. Puedes explorar otras opciones cercanas." },
          ].map((item) => (
            <details key={item.q} className="group rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-sm font-medium text-stone-900 dark:text-white sm:px-5">
                {item.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-stone-400 transition group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-stone-600 dark:text-stone-400 sm:px-5">{item.a}</p>
            </details>
          ))}
          <a href="mailto:hola@baaux.app" className="flex min-h-[56px] items-center justify-center gap-2 rounded-3xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
            <Headphones className="h-4 w-4" /> ¿Necesitas más ayuda? Contacta soporte
          </a>
        </div>
      )}

      
      {tab === "notificaciones" && (
        <div className="mt-2 space-y-3 sm:mt-6">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" className="rounded-full" onClick={async () => { await notificationsService.customerReadAll(); setNotifications((ns)=>ns.map(n=>({...n, read_at: n.read_at ?? new Date().toISOString()}))); }}>Marcar todo leído</Button>
          </div>
          {notifications.length === 0 ? (
            <div className="surface"><EmptyState icon={BellRing} title="Sin notificaciones" description="Aquí verás avisos de tus apartados y puntos." /></div>
          ) : notifications.map((n) => (
            <button key={n.id} type="button" onClick={async () => { if (!n.read_at) { await notificationsService.customerRead(n.id).catch(()=>null); setNotifications((ns)=>ns.map(x=>x.id===n.id?{...x, read_at: new Date().toISOString()}:x)); } }} className={cn("w-full rounded-2xl border p-4 text-left transition", n.read_at ? "border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900" : "border-brand-200 bg-brand-50/40 dark:border-brand-800 dark:bg-brand-500/10") }>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-stone-900 dark:text-white">{n.title}</p>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{n.body}</p>
                </div>
                {!n.read_at && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600" />}
              </div>
              <p className="mt-2 text-[11px] text-stone-400">{new Date(n.created_at).toLocaleString("es-MX")}</p>
            </button>
          ))}
        </div>
      )}
{tab === "ajustes" && (
        <div className="mt-2 space-y-5 sm:mt-6">
          {/* Profile */}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
            <div className="flex flex-col items-center px-5 py-6 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-400">
                {customer.full_name.charAt(0).toUpperCase()}
              </div>
              <p className="mt-3 font-display text-xl font-bold text-stone-900 dark:text-white">{customer.full_name}</p>
              <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{customer.email}</p>
              {customer.phone && <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{customer.phone}</p>}
              <button
                type="button"
                onClick={() => { setName(customer.full_name); setPhone(customer.phone ?? ""); setEditing(true); }}
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-brand-50 px-5 text-sm font-semibold text-brand-700 transition active:scale-[0.98] dark:bg-brand-500/10 dark:text-brand-400"
              >
                <Pencil className="h-4 w-4" /> Editar perfil
              </button>
            </div>
          </section>

          {/* Apariencia */}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
            <div className="px-4 pb-2 pt-4 sm:px-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">Apariencia</p>
            </div>
            <button type="button" onClick={toggleTheme} className="flex min-h-[56px] w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-stone-50 active:bg-stone-100 dark:hover:bg-stone-800/40 sm:px-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200">
                {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-stone-900 dark:text-white">Modo noche</p>
                <p className="text-xs text-stone-500 dark:text-stone-400">{theme === "dark" ? "Activado" : "Desactivado"}</p>
              </div>
              <div className={`relative h-7 w-12 shrink-0 rounded-full transition ${theme === "dark" ? "bg-brand-600" : "bg-stone-300 dark:bg-stone-600"}`}>
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${theme === "dark" ? "left-[22px]" : "left-0.5"}`} />
              </div>
            </button>
          </section>

          {/* Aplicación */}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
            <div className="px-4 pb-2 pt-4 sm:px-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">Aplicación</p>
            </div>
            <div className="px-4 pb-4 sm:px-5">
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Instala baaUx y activa notificaciones para tus apartados, puntos y recordatorios de recogida.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <InstallAppButton />
                <NotificationToggle kind="customer" />
              </div>
            </div>
          </section>

          {/* Más opciones */}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
            <div className="px-4 pb-2 pt-4 sm:px-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">Más opciones</p>
            </div>
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              <button type="button" onClick={() => setSearchParams({ tab: 'puntos' })} className="flex min-h-[56px] w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-stone-50 active:bg-stone-100 dark:hover:bg-stone-800/40 sm:px-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"><Award className="h-5 w-5" /></span>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-stone-900 dark:text-white">Puntos y recompensas</p><p className="text-xs text-stone-500 dark:text-stone-400">Consulta tus puntos y canjes</p></div>
                <ChevronRight className="h-5 w-5 text-stone-300" />
              </button>
              <button type="button" onClick={() => setSearchParams({ tab: 'favoritos' })} className="flex min-h-[56px] w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-stone-50 active:bg-stone-100 dark:hover:bg-stone-800/40 sm:px-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-400"><Heart className="h-5 w-5" /></span>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-stone-900 dark:text-white">Favoritos</p><p className="text-xs text-stone-500 dark:text-stone-400">Ofertas que guardaste</p></div>
                <ChevronRight className="h-5 w-5 text-stone-300" />
              </button>
              <button type="button" onClick={() => setSearchParams({ tab: 'notificaciones' })} className="flex min-h-[56px] w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-stone-50 active:bg-stone-100 dark:hover:bg-stone-800/40 sm:px-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"><BellRing className="h-5 w-5" /></span>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-stone-900 dark:text-white">Notificaciones</p><p className="text-xs text-stone-500 dark:text-stone-400">Avisos de tus apartados y puntos</p></div>
                <ChevronRight className="h-5 w-5 text-stone-300" />
              </button>
              <button type="button" onClick={() => setSearchParams({ tab: 'faq' })} className="flex min-h-[56px] w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-stone-50 active:bg-stone-100 dark:hover:bg-stone-800/40 sm:px-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200"><HelpCircle className="h-5 w-5" /></span>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-stone-900 dark:text-white">Preguntas frecuentes</p><p className="text-xs text-stone-500 dark:text-stone-400">Respuestas rápidas sobre la app</p></div>
                <ChevronRight className="h-5 w-5 text-stone-300" />
              </button>
              <Link to="/quienes-somos" className="flex min-h-[56px] w-full items-center gap-4 px-4 py-3 transition hover:bg-stone-50 active:bg-stone-100 dark:hover:bg-stone-800/40 sm:px-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200"><Info className="h-5 w-5" /></span>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-stone-900 dark:text-white">Acerca de</p><p className="text-xs text-stone-500 dark:text-stone-400">Conoce baaUx y nuestra misión</p></div>
                <ChevronRight className="h-5 w-5 text-stone-300" />
              </Link>
              <a href="mailto:hola@baaux.app" className="flex min-h-[56px] w-full items-center gap-4 px-4 py-3 transition hover:bg-stone-50 active:bg-stone-100 dark:hover:bg-stone-800/40 sm:px-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200"><Headphones className="h-5 w-5" /></span>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-stone-900 dark:text-white">Soporte</p><p className="text-xs text-stone-500 dark:text-stone-400">Escríbenos a hola@baaux.app</p></div>
                <ChevronRight className="h-5 w-5 text-stone-300" />
              </a>
            </div>
          </section>

          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70 dark:bg-stone-900 dark:ring-stone-800">
            <button type="button" onClick={handleLogout} className="flex min-h-[56px] w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-rose-50 active:bg-rose-100 dark:hover:bg-rose-500/10 sm:px-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"><LogOut className="h-5 w-5" /></span>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium text-rose-600 dark:text-rose-400">Cerrar sesión</p><p className="text-xs text-stone-500 dark:text-stone-400">Salir de tu cuenta en este dispositivo</p></div>
            </button>
          </section>
        </div>
      )}

      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/40 p-0 sm:items-center sm:p-4">
          <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-xl dark:bg-stone-900 sm:rounded-3xl">
            <h2 className="font-display text-lg font-bold">Cancelar apartado</h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">Si cancelas, tu unidad se libera. Si la oferta ya terminó, la unidad no volverá a estar disponible. ¿Deseas continuar?</p>
            <div className="mt-5 flex gap-2">
              <Button variant="outline" className="flex-1 rounded-full" onClick={() => setCancelTarget(null)}>Volver</Button>
              <Button className="flex-1 rounded-full bg-rose-600 hover:bg-rose-700" loading={canceling} onClick={async () => {
                if (!cancelTarget) return;
                setCanceling(true);
                try {
                  await customerReservationsService.cancel(cancelTarget);
                  toast.success("Apartado cancelado");
                  setCancelTarget(null);
                  await refreshReservations();
                } catch (e) { toast.error(errorMessage(e)); }
                finally { setCanceling(false); }
              }}>Sí, cancelar</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit profile modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/40 p-0 sm:items-center sm:p-4">
          <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-xl dark:bg-stone-900 sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Editar perfil</h2>
              <button type="button" onClick={() => setEditing(false)} className="flex h-10 w-10 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <Field label="Nombre completo" htmlFor="edit-name"><Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Teléfono" htmlFor="edit-phone"><Input id="edit-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9991234567" /></Field>
              <div className="flex gap-2 pt-1">
                <Button type="button" variant="outline" className="flex-1 rounded-full" onClick={() => setEditing(false)}>Cancelar</Button>
                <Button type="submit" loading={saving} className="flex-1 rounded-full">Guardar</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
