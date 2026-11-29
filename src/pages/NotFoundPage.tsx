import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { useDocumentTitle } from "@/hooks/useApi";
import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  useDocumentTitle("Página no encontrada");

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <LogoMark className="h-12 w-12" />
      <p className="mt-5 font-display text-6xl font-extrabold tracking-tight text-stone-200 dark:text-stone-800">
        404
      </p>
      <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
        No encontramos esta página
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-500 dark:text-stone-400">
        El enlace puede estar mal escrito o la oferta ya venció. Prueba con el catálogo de ofertas
        activas de comercios cercanos.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link to="/ofertas">
          <Button className="w-full gap-2">
            <Compass className="h-4 w-4" /> Explorar ofertas
          </Button>
        </Link>
        <Link to="/">
          <Button variant="outline" className="w-full gap-2">
            <ArrowLeft className="h-4 w-4" /> Volver al inicio
          </Button>
        </Link>
      </div>
    </div>
  );
}
