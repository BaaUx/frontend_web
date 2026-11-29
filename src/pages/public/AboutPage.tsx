import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useDocumentTitle } from "@/hooks/useApi";
import { Link } from "react-router-dom";
import { Store, Users, Zap } from "lucide-react";

export function AboutPage() {
  useDocumentTitle("Quiénes somos · baaUx");

  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Badge variant="brand">Quiénes somos</Badge>
          <h1 className="mt-4 font-display text-[38px] font-black uppercase leading-[1.05] tracking-[-0.03em] text-stone-900 dark:text-white sm:text-[52px] lg:text-[58px]">
            baaUx conecta comercios locales con sus vecinos.
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
            Somos una plataforma pensada para comercios de barrio: publica ofertas flash, comparte un
            enlace con QR y gestiona reservas para recogida en tienda. Sin comisiones por venta y sin
            cobros en línea.
          </p>
        </div>
      </section>

      <section className="border-y border-stone-200/70 bg-white py-20 dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { icon: Store, title: "Para comercios", text: "Publica ofertas en un minuto, controla stock y apartados, y mide lo que recuperas." },
              { icon: Users, title: "Para clientes", text: "Encuentra ofertas reales de tu colonia y aparta sin pagar en línea." },
              { icon: Zap, title: "Simple y rápido", text: "Flyer, QR y enlace listos al instante. Sin diseñadores ni conocimientos técnicos." },
            ].map((item) => (
              <div key={item.title} className="surface p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500 dark:text-stone-400">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-black uppercase text-stone-900 dark:text-white">
              ¿Listo para empezar?
            </h2>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Crea tu cuenta y publica tu primera oferta hoy.</p>
          </div>
          <div className="flex gap-2.5">
            <Link to="/registro">
              <Button>Crear cuenta de comercio</Button>
            </Link>
            <Link to="/ofertas">
              <Button variant="outline">Ver ofertas</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
