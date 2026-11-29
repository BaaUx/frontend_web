import { OfferCard } from "@/components/public/OfferCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { publicService } from "@/services/public.service";
import { ArrowRight, MapPin, Search, Store } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

export function CustomerHomePage() {
  useDocumentTitle("Mi tienda · baaUx");
  const { customer } = useCustomerAuth();
  const [q, setQ] = useState("");
  const offers = useApi(() => publicService.offers({ page_size: 12, q: q || undefined }), [q]);
  const colonies = useApi(() => publicService.colonies(), []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-brand-700 to-lime-600 p-6 text-white sm:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-100">Tu tienda</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
          Hola{customer?.full_name ? `, ${customer.full_name.split(" ")[0]}` : ""} 👋
        </h1>
        <p className="mt-2 max-w-xl text-sm text-brand-50/90">Descubre ofertas cerca de ti, aparta y recoge en tu comercio favorito.</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar mango, pan, aguacate…" className="pl-10"  maxLength={180} />
          </div>
          <Link to="/ofertas"><Button variant="outline" className="gap-2 border-white/30 bg-white/10 text-white hover:bg-white/20">Ver todas <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Ofertas para ti</h2>
          <Badge variant="success" dot>Disponibles ahora</Badge>
        </div>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {offers.loading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="surface overflow-hidden"><Skeleton className="aspect-[4/3] rounded-none" /><div className="space-y-2 p-4"><Skeleton className="h-3 w-1/2" /><Skeleton className="h-4 w-4/5" /></div></div>)
            : offers.data?.items.map((offer) => <OfferCard key={offer.public_id} offer={offer} />)}
        </div>
        {!offers.loading && offers.data?.items.length === 0 && <p className="mt-6 text-sm text-stone-500">No encontramos ofertas con ese texto.</p>}
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold">Comercios y zonas</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {(colonies.data ?? []).map((c: string) => (
            <Link key={c} to={`/ofertas?colonia=${encodeURIComponent(c)}`} className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 hover:border-brand-400 hover:text-brand-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300">
              <MapPin className="h-3.5 w-3.5" /> {c}
            </Link>
          ))}
          <Link to="/tienda/fruteria-la-huerta" className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 hover:border-brand-400 hover:text-brand-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300">
            <Store className="h-3.5 w-3.5" /> Frutería La Huerta
          </Link>
        </div>
      </section>
    </div>
  );
}
