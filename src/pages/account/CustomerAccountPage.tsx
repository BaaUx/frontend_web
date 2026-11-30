import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReservationStatusBadge } from "@/components/ui/StatusBadge";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { money, pickupLabel, errorMessage } from "@/lib/utils";
import { loyaltyService } from "@/services/loyalty.service";
import { Gift, LogOut, ShoppingBag, Store, UserRound } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

export function CustomerAccountPage() {
  useDocumentTitle("Mi cuenta");
  const { customer, logout, reservations, refreshReservations, updateCustomer } = useCustomerAuth();
  const [params] = useSearchParams();
  const tab = params.get("tab") ?? "pedidos";
  const [profile, setProfile] = useState({ full_name: "", phone: "", address: "", city: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    if (loggingOut) return;
    setLoggingOut(true);
    logout();
  };
  const points = useApi(() => loyaltyService.myPoints(), []);
  const rewards = useApi(() => loyaltyService.rewards(), []);
  useEffect(() => {
    if (customer) setProfile({ full_name: customer.full_name, phone: customer.phone ?? "", address: customer.address ?? "", city: customer.city ?? "" });
  }, [customer]);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateCustomer({ full_name: profile.full_name, phone: profile.phone || null, address: profile.address || null, city: profile.city || null });
      toast.success("Perfil actualizado");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  };

  if (!customer) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold">Inicia sesión</h1>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          Accede a tu cuenta de cliente para ver tus compras y códigos QR.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to="/cliente/login">
            <Button>Iniciar sesión</Button>
          </Link>
          <Link to="/cliente/registro">
            <Button variant="outline">Crear cuenta</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Cliente"
        title={tab === "pedidos" ? "Mis pedidos" : tab === "puntos" ? "Mis puntos" : "Mi perfil"}
        description={
          tab === "pedidos"
            ? "Tus compras, códigos QR y estado de cada pedido."
            : tab === "puntos"
              ? "Tus saldos y recompensas por establecimiento."
              : "Tus datos personales y de contacto."
        }
      />

      {tab === "perfil" && (
        <Card className="mt-6">
          <CardContent className="pt-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <UserRound className="h-4 w-4 text-brand-600" /> Mi perfil
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              Estos datos se usan al apartar ofertas para que no tengas que escribirlos de nuevo.
            </p>
            <form onSubmit={saveProfile} className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Nombre completo" htmlFor="cust-name">
                <Input id="cust-name" maxLength={120} value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} />
              </Field>
              <Field label="Teléfono" htmlFor="cust-phone">
                <Input id="cust-phone" inputMode="tel" maxLength={10} value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              </Field>
              <Field label="Dirección" htmlFor="cust-address">
                <Input id="cust-address" maxLength={255} value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
              </Field>
              <Field label="Ciudad" htmlFor="cust-city">
                <Input id="cust-city" maxLength={120} value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full sm:w-auto" loading={savingProfile}>Guardar cambios</Button>
              </div>
            </form>
            <div className="mt-6 border-t border-stone-200 pt-4 dark:border-stone-800">
              <Button variant="outline" className="w-full gap-2" onClick={handleLogout} loading={loggingOut}>
                {!loggingOut && <LogOut className="h-4 w-4" />}
                {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "pedidos" && (
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-stone-500 dark:text-stone-400">Compras</p>
            <p className="mt-1 font-display text-2xl font-extrabold">{reservations.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-stone-500 dark:text-stone-400">Pendientes</p>
            <p className="mt-1 font-display text-2xl font-extrabold">
              {reservations.filter((r) => r.status === "pending" || r.status === "confirmed").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-stone-500 dark:text-stone-400">Recogidas</p>
            <p className="mt-1 font-display text-2xl font-extrabold">
              {reservations.filter((r) => r.status === "picked_up").length}
            </p>
          </CardContent>
        </Card>
      </div>
      )}

      {tab === "puntos" && (
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="pt-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold">
              <Gift className="h-4 w-4 text-brand-600" /> Mis puntos
            </h2>
            <div className="mt-3 space-y-2">
              {points.data?.length ? points.data.map((p) => (
                <div key={p.business_id} className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2 dark:bg-stone-800/60">
                  <span className="text-sm">{p.business_name}</span>
                  <span className="font-display font-bold text-brand-700 dark:text-brand-400">{p.points} pts</span>
                </div>
              )) : <p className="text-xs text-stone-500">Aún no tienes puntos. Compra en un comercio con programa activo.</p>}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <h2 className="font-display text-base font-bold">Recompensas disponibles</h2>
            <div className="mt-3 space-y-2">
              {rewards.data?.length ? rewards.data.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl bg-stone-50 px-3 py-2 dark:bg-stone-800/60">
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{r.name}</p><p className="text-[11px] text-stone-500">{r.points_cost} pts · {r.stock} disponibles</p></div>
                  <Button size="sm" onClick={async () => { try { await loyaltyService.redeem(r.id); toast.success("Recompensa canjeada"); rewards.reload(); points.reload(); } catch (e) { toast.error(errorMessage(e)); } }}>Canjear</Button>
                </div>
              )) : <p className="text-xs text-stone-500">No hay recompensas activas.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
      )}

      {tab === "pedidos" && (
      <>
      <div className="mt-6 space-y-4">
        {reservations.length === 0 ? (
          <div className="surface">
            <EmptyState
              icon={ShoppingBag}
              title="Aún no tienes compras"
              description="Explora ofertas de comercios cercanos y aparta con tu código QR."
              action={
                <Link to="/ofertas">
                  <Button>Explorar ofertas</Button>
                </Link>
              }
            />
          </div>
        ) : (
          reservations.map((reservation) => (
            <Card key={reservation.id}>
              <CardContent className="pt-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="flex shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white p-2 dark:border-stone-700">
                    <QRCodeSVG value={reservation.public_code} size={96} level="M" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                          {reservation.offer.business_name ?? "Comercio"}
                        </p>
                        <h3 className="font-display text-lg font-bold leading-tight">{reservation.offer.title}</h3>
                      </div>
                      <ReservationStatusBadge status={reservation.status} />
                    </div>
                    <p className="mt-2 text-sm">
                      <span className="font-semibold">{reservation.quantity}</span> unidad{reservation.quantity === 1 ? "" : "es"} ·{" "}
                      <span className="font-semibold">{money(reservation.offer.price_cents * reservation.quantity)}</span>
                    </p>
                    <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                      Recogida: {pickupLabel(reservation.pickup_at)} · Código <span className="font-mono font-semibold">{reservation.public_code}</span>
                    </p>
                    {reservation.offer.business_slug && (
                      <Link
                        to={`/tienda/${reservation.offer.business_slug}`}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-400"
                      >
                        <Store className="h-3.5 w-3.5" /> Ver tienda
                      </Link>
                    )}
                    <p className="mt-2 text-[11px] text-stone-400">
                      Muestra este QR o dicta tu código al recoger.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="mt-6 text-center">
        <Button variant="outline" onClick={() => void refreshReservations()}>
          Actualizar pedidos
        </Button>
      </div>
      </>
      )}
    </>
  );
}