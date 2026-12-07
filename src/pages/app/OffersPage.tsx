import { FlyerModal } from "@/components/offers/FlyerModal";
import { OfferFormModal } from "@/components/offers/OfferFormModal";
import { OfferInspectModal } from "@/components/offers/OfferInspectModal";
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
import { absoluteOfferUrl, cn, errorMessage, money } from "@/lib/utils";
import { offersService } from "@/services/offers.service";
import { branchService } from "@/services/saas.service";
import type { Offer } from "@/types";
import { AlertTriangle, Plus, Search, Tag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
  const hasSchedule = Boolean(business?.opens_at && business?.closes_at);
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(searchParams.get("nueva") === "1");
  const [editing, setEditing] = useState<Offer | null>(null);
  const [flyerOffer, setFlyerOffer] = useState<Offer | null>(null);
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [discountingId, setDiscountingId] = useState<number | null>(null);
  const [quickPausingId, setQuickPausingId] = useState<number | null>(null);
  const [highlightedOfferId, setHighlightedOfferId] = useState<number | null>(null);
  const [pinnedOffer, setPinnedOffer] = useState<Offer | null>(null);
  const [inspectOffer, setInspectOffer] = useState<Offer | null>(null);
  const [branches, setBranches] = useState<{ id: number; name: string }[]>([]);
  const discountLockRef = useRef(false);
  const quickPauseLockRef = useRef(false);

  useEffect(() => {
    branchService
      .list()
      .then((rows) => setBranches(rows))
      .catch(() => setBranches([]));
  }, []);

  const debouncedSearch = useDebounce(search, 350);
  const query = useApi(
    () => offersService.list({ status, q: debouncedSearch, page, page_size: 8 }),
    [status, debouncedSearch, page],
  );

  // El dashboard enlaza aquí con `?oferta=<id>` para resaltar la oferta dentro
  // del panel. No abrimos el modal de edición: el comerciante decide qué hacer.
  const focusOfferId = searchParams.get("oferta");
  const focusHandledRef = useRef<string | null>(null);
  useEffect(() => {
    if (!focusOfferId) {
      focusHandledRef.current = null;
      return;
    }
    if (focusHandledRef.current === focusOfferId) return;
    focusHandledRef.current = focusOfferId;

    const clearFocusParam = () => {
      const next = new URLSearchParams(searchParams);
      next.delete("oferta");
      setSearchParams(next, { replace: true });
    };

    const focus = (offer: Offer) => {
      setPinnedOffer(offer);
      setHighlightedOfferId(offer.id);
    };

    const local = query.data?.items.find(
      (offer) => String(offer.id) === focusOfferId || offer.public_id === focusOfferId,
    );
    if (local) {
      focus(local);
      clearFocusParam();
      return;
    }

    const numericId = Number(focusOfferId);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      toast.error("No pudimos identificar la oferta solicitada.");
      clearFocusParam();
      return;
    }

    offersService
      .get(numericId)
      .then(focus)
      .catch((error) => toast.error(errorMessage(error)))
      .finally(clearFocusParam);
  }, [focusOfferId, query.data, searchParams, setSearchParams]);

  // Desplazamiento y resaltado temporal hacia la fila/tarjeta enfocada.
  useEffect(() => {
    if (highlightedOfferId === null) return;
    const nodes = document.querySelectorAll(`[data-offer-id="${highlightedOfferId}"]`);
    const target = Array.from(nodes).find((node) => node.getClientRects().length > 0);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });

    const timer = window.setTimeout(() => {
      setHighlightedOfferId(null);
      setPinnedOffer(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [highlightedOfferId]);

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

  const shareOffer = async (offer: Offer) => {
    const url = absoluteOfferUrl(offer.public_id);
    const message = `${offer.title} en ${business?.name ?? "mi comercio"} por ${money(offer.price_cents)}. Aparta aquí: ${url}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: offer.title, text: message });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  };

  const discountOne = async (offer: Offer): Promise<boolean> => {
    if (business?.is_demo || discountLockRef.current) return false;
    if (offer.stock <= 0 || offer.available_units <= 0) {
      toast.error("Esta oferta ya no tiene unidades disponibles.");
      return false;
    }
    discountLockRef.current = true;
    setDiscountingId(offer.id);
    try {
      await offersService.update(offer.id, { stock: Math.max(0, offer.stock - 1) });
      toast.success("Descontamos 1 unidad del stock");
      query.reload();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      discountLockRef.current = false;
      setDiscountingId(null);
    }
  };

  const quickPause = async (offer: Offer) => {
    if (business?.is_demo || quickPauseLockRef.current || offer.status !== "active") return;
    quickPauseLockRef.current = true;
    setQuickPausingId(offer.id);
    try {
      await offersService.updateStatus(offer.id, "paused");
      toast.success("Oferta pausada", {
        description: "Detuvimos nuevos apartados. Los QR y códigos ya emitidos siguen válidos.",
      });
      query.reload();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      quickPauseLockRef.current = false;
      setQuickPausingId(null);
    }
  };

  const openInspect = (offer: Offer) => setInspectOffer(offer);

  const inspectEdit = (offer: Offer) => {
    setInspectOffer(null);
    openEdit(offer);
  };

  const inspectDiscount = async (offer: Offer) => {
    if (await discountOne(offer)) setInspectOffer(null);
  };

  const inspectToggleStatus = (offer: Offer) => {
    const action = offer.status === "active" ? "pause" : "activate";
    setInspectOffer(null);
    setConfirm({ offer, action });
  };

  const inspectFlyer = (offer: Offer) => {
    setInspectOffer(null);
    setFlyerOffer(offer);
  };

  const branchNameFor = (offer: Offer) => {
    if (!offer.branch_id) return "Principal";
    return branches.find((branch) => branch.id === offer.branch_id)?.name ?? "Sucursal asignada";
  };

  const visibleOffers = query.data
    ? pinnedOffer && !query.data.items.some((offer) => offer.id === pinnedOffer.id)
      ? [pinnedOffer, ...query.data.items]
      : query.data.items
    : [];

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

      {!business?.is_demo && !hasSchedule && (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/25 dark:bg-amber-500/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Define tu horario antes de publicar ofertas
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-800/90 dark:text-amber-200/80">
                Tus clientes necesitan saber hasta qué hora pueden pasar a recoger. Configura
                apertura y cierre en Ajustes para habilitar nuevas ofertas.
              </p>
            </div>
          </div>
          <Link to="/app/ajustes" className="shrink-0">
            <Button size="sm" variant="outline" className="w-full border-amber-300 dark:border-amber-500/40 sm:w-auto">
              Configurar horario
            </Button>
          </Link>
        </div>
      )}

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
                offers={visibleOffers}
                onEdit={openEdit}
                onFlyer={setFlyerOffer}
                onShare={(offer) => void shareOffer(offer)}
                onDiscount={(offer) => void discountOne(offer)}
                onPause={(offer) => setConfirm({ offer, action: "pause" })}
                onActivate={(offer) => setConfirm({ offer, action: "activate" })}
                onClose={(offer) => setConfirm({ offer, action: "close" })}
                onQuickPause={(offer) => void quickPause(offer)}
                onInspect={openInspect}
                canDiscount={!business?.is_demo}
                canQuickPause={!business?.is_demo}
                discountingId={discountingId}
                quickPausingId={quickPausingId}
                highlightedId={highlightedOfferId}
              />
              <OffersCards
                offers={visibleOffers}
                onEdit={openEdit}
                onFlyer={setFlyerOffer}
                onShare={(offer) => void shareOffer(offer)}
                onDiscount={(offer) => void discountOne(offer)}
                onPause={(offer) => setConfirm({ offer, action: "pause" })}
                onActivate={(offer) => setConfirm({ offer, action: "activate" })}
                onClose={(offer) => setConfirm({ offer, action: "close" })}
                onQuickPause={(offer) => void quickPause(offer)}
                onInspect={openInspect}
                canDiscount={!business?.is_demo}
                canQuickPause={!business?.is_demo}
                discountingId={discountingId}
                quickPausingId={quickPausingId}
                highlightedId={highlightedOfferId}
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

      <OfferInspectModal
        offer={inspectOffer}
        branchName={inspectOffer ? branchNameFor(inspectOffer) : ""}
        isDemo={Boolean(business?.is_demo)}
        discounting={inspectOffer ? discountingId === inspectOffer.id : false}
        onClose={() => setInspectOffer(null)}
        onEdit={inspectEdit}
        onDiscount={(offer) => void inspectDiscount(offer)}
        onToggleStatus={inspectToggleStatus}
        onFlyer={inspectFlyer}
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
