import { Logo } from "@/components/ui/Logo";
import { Link } from "react-router-dom";

export function PublicFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-500 dark:text-stone-400">
            Ofertas flash para comercios de barrio. Publica, comparte y cierra reservas antes de que
            el producto pierda valor.
          </p>
          <p className="mt-4 text-xs text-stone-400 dark:text-stone-500">
            Piloto local · Mérida, Yucatán
          </p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">Producto</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/ofertas" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Explorar ofertas
              </Link>
            </li>
            <li>
              <a href="/#como-funciona" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Cómo funciona
              </a>
            </li>
            <li>
              <Link to="/mi-cuenta" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Mi cuenta
              </Link>
            </li>
            <li>
              <Link to="/reserva" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Consultar reserva
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">Clientes</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/cliente/registro" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Crear cuenta
              </Link>
            </li>
            <li>
              <Link to="/cliente/login" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Iniciar sesión
              </Link>
            </li>
            <li>
              <Link to="/ofertas" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Ofertas activas
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">Comercios</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/comercios" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Conoce baaUx
              </Link>
            </li>
            <li>
              <Link to="/comercios#precios" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Planes y precios
              </Link>
            </li>
            <li>
              <Link to="/registro" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Crear cuenta de comercio
              </Link>
            </li>
            <li>
              <Link to="/login" className="text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-400">
                Acceso para negocios
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">Contacto</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-600 dark:text-stone-300">
            <li>hola@baaux.app</li>
            <li>Mérida, Yucatán</li>
            <li className="text-stone-400 dark:text-stone-500">Lun–Sáb · 9:00–19:00</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-100 py-5 dark:border-stone-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 text-xs text-stone-400 dark:text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} baaUx. Proyecto académico y piloto local.</p>
          <p>Las ofertas y reservas las gestiona cada comercio. Pago y recogida en tienda.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link
              to="/terminos"
              className="font-medium text-stone-500 transition hover:text-brand-700 dark:text-stone-400 dark:hover:text-brand-400"
            >
              Términos de uso
            </Link>
            <Link
              to="/privacidad"
              className="font-medium text-stone-500 transition hover:text-brand-700 dark:text-stone-400 dark:hover:text-brand-400"
            >
              Aviso de privacidad
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
