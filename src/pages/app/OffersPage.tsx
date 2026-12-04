import { FlyerModal } from "@/components/offers/FlyerModal";
import { OfferFormModal } from "@/components/offers/OfferFormModal";
import { OffersCards, OffersTable } from "@/components/offers/OffersTable";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useApi, useDebounce, useDocumentTitle } from "@/hooks/useApi";
import { cn, errorMessage } from "@/lib/utils";
import { offersService } from "@/services/offers.service";
import type { Offer } from "@/types";
import { Plus, Search, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const tabs = [
  { value: "", label: "Todas" },
  { value: "active", label: "Activas" },
  { value: "sold_out", label: "Agotadas" },
  { value: "expired", label: "Vencidas" },
  { value: "paused", label: "Pausadas" },
  { value: "closed", label: "Cerradas" },
];

type ConfirmAction = { offer: Offer; action: "pause" | "activate" | "close" };

const confirmCopy = {
  pause: {
    title: "¿Pausar esta oferta?",
    description:
      "El enlace público dejará de aceptar solicitudes mientras esté pausada. Puedes reactivarla cuando quieras.",
    confirmLabel: "Pausar oferta",
    danger: false,
  },
  activate: {
    title: "¿Reactivar esta oferta?",
    description:
      "Volverá a aparecer en el catálogo público y aceptará reservas si todavía tiene stock y vigencia.",
    confirmLabel: "Activar oferta",
    danger: false,
  },
  close: {
    title: "¿Cerrar esta oferta definitivamente?",
    description:
      "Se ocultará del catálogo y ya no podrás reactivarla. Las reservas existentes seguirán registradas.",
    confirmLabel: "Cerrar oferta",
    danger: true,
  },
};

export function OffersPage() {
  useDocumentTitle("Ofertas");
  const { business } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(searchParams.get("nueva") === "1");
  const [editing, setEditing] = useState<Offer | null>(null);
  const [flyerOffer, setFlyerOffer] = useState<Offer | null>(null);
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [confirming, setConfirming] = useState(false);

  const debouncedSearch = useDebounce(search, 350);
  const query = useApi(
    () => offersService.list({ status, q: debouncedSearch, page, page_size: 8 }),
    [status, debouncedSearch, page],
  );

  useEffect(() => {
    if (searchParams.get("nueva") === "1") {
      if (!business?.is_demo) {
        setEditing(null);
        setFormOpen(true);
      }
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, business?.is_demo]);

  const openCreate = () => {
    if (business?.is_demo) return;
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (offer: Offer) => {
    setEditing(offer);
    setFormOpen(true);
  };

  const runConfirm = async () => {
    if (!confirm) return;
    setConfirming(true);
    try {
      const next = confirm.action === "pause" ? "paused" : confirm.action === "activate" ? "active" : "closed";
      await offersService.updateStatus(confirm.offer.id, next);
      toast.success(
        confirm.action === "pause"
          ? "Oferta pausada"
          : confirm.action === "activate"
            ? "Oferta activa de nuevo"
            : "Oferta cerrada",
      );
      setConfirm(null);
      query.reload();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setConfirming(false);
    }
  };

  const hasFilters = Boolean(debouncedSearch || status);

  return (
    <>
      <PageHeader
        eyebrow="Catálogo"
        title="Ofertas"
        description="Publica, comparte y cierra ofertas antes de que el producto pierda valor."
        action={
          <Button onClick={openCreate} disabled={business?.is_demo} className="gap-1.5">
            <Plus className="h-4 w-4" /> {business?.is_demo ? "Solo lectura" : "Nueva oferta"}
          </Button>
        }
      />

      <div className="mt-6 space-y-4">
        <div className="surface p-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por título o descripción…"
                className="pl-10"
                aria-label="Buscar ofertas"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setStatus(tab.value);
                    setPage(1);
                  }}
                  className={cn("chip", status === tab.value && "chip-active")}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {query.loading ? (
          <TableSkeleton rows={5} />
        ) : query.error ? (
          <div className="surface">
            <EmptyState
              icon={Tag}
              title="No pudimos cargar tus ofertas"
              description={query.error}
              action={
                <Button variant="outline" onClick={query.reload}>
                  Reintentar
                </Button>
              }
            />
          </div>
        ) : query.data && query.data.items.length > 0 ? (
          <>
            <div className="surface overflow-hidden lg:overflow-visible">
              <OffersTable
                offers={query.data.items}
                onEdit={openEdit}
                onFlyer={setFlyerOffer}
                onPause={(offer) => setConfirm({ offer, action: "pause" })}
                onActivate={(offer) => setConfirm({ offer, action: "activate" })}
                onClose={(offer) => setConfirm({ offer, action: "close" })}
              />
              <OffersCards
                offers={query.data.items}
                onEdit={openEdit}
                onFlyer={setFlyerOffer}
                onPause={(offer) => setConfirm({ offer, action: "pause" })}
                onActivate={(offer) => setConfirm({ offer, action: "activate" })}
                onClose={(offer) => setConfirm({ offer, action: "close" })}
              />
            </div>
            <Pagination
              page={query.data.page}
              pages={query.data.pages}
              total={query.data.total}
              pageSize={query.data.page_size}
              onPageChange={setPage}
            />
          </>
        ) : (
          <div className="surface">
            <EmptyState
              icon={Tag}
              title={hasFilters ? "Sin ofertas con estos filtros" : "Todavía no tienes ofertas"}
              description={
                hasFilters
                  ? "Prueba con otro estado o limpia la búsqueda para ver todo tu catálogo."
                  : "Publica tu primera oferta: sube una foto, define precio y stock, y comparte el enlace con QR."
              }
              action={
                hasFilters ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch("");
                      setStatus("");
                      setPage(1);
                    }}
                  >
                    Ver todas
                  </Button>
                ) : (
                  <Button onClick={openCreate} disabled={business?.is_demo} className="gap-1.5">
                    <Plus className="h-4 w-4" /> Crear oferta
                  </Button>
                )
              }
            />
          </div>
        )}
      </div>

      <OfferFormModal
        open={formOpen}
        offer={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => query.reload()}
      />

      <FlyerModal
        open={Boolean(flyerOffer)}
        offer={flyerOffer}
        business={business}
        onClose={() => setFlyerOffer(null)}
      />

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm ? confirmCopy[confirm.action].title : ""}
        description={confirm ? confirmCopy[confirm.action].description : ""}
        confirmLabel={confirm ? confirmCopy[confirm.action].confirmLabel : "Confirmar"}
        danger={confirm ? confirmCopy[confirm.action].danger : false}
        loading={confirming}
        onConfirm={runConfirm}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}
