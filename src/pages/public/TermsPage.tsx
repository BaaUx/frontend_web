import { Badge } from "@/components/ui/Badge";
import { useDocumentTitle } from "@/hooks/useApi";
import { ArrowLeft, Mail } from "lucide-react";
import { Link } from "react-router-dom";

interface LegalSection {
  title: string;
  intro?: string;
  bullets?: string[];
}

const sections: LegalSection[] = [
  {
    title: "1. Qué es baaUx",
    intro:
      "baaUx es una plataforma local con base en Mérida, Yucatán, que conecta comercios de barrio con personas interesadas en aprovechar ofertas flash de productos disponibles. baaUx no vende ni posee los productos: publica y organiza la información que cada comercio proporciona.",
  },
  {
    title: "2. Ofertas y responsabilidad del comercio",
    intro:
      "Cada comercio es responsable de la veracidad de su oferta, del precio publicado, de la calidad y aptitud de sus productos, y de contar con los permisos sanitarios y comerciales que correspondan.",
    bullets: [
      "Las ofertas deben describir productos reales, disponibles y aptos para consumo.",
      "No se permite publicar alimentos caducados, productos ilegales o servicios distintos al giro del comercio.",
      "El comercio puede pausar o cerrar una oferta cuando lo necesite; los apartados ya confirmados conservan su vigencia salvo cancelación justificada.",
    ],
  },
  {
    title: "3. Apartados, vigencia y recogida",
    intro:
      "El cliente solicita apartar unidades desde baaUx sin pagar en línea. El apartado queda sujeto a la confirmación del comercio, a la disponibilidad de stock y a la hora límite publicada.",
    bullets: [
      "El pago se realiza directamente en el mostrador al momento de recoger el producto.",
      "El cliente debe respetar la hora y el horario de atención del comercio. El tiempo de tolerancia se muestra en la oferta.",
      "Si el cliente no recoge a tiempo, el comercio puede liberar las unidades y marcar el apartado como vencido.",
      "Los topes de unidades por apartado y de apartados activos se muestran antes de confirmar la solicitud.",
    ],
  },
  {
    title: "4. Uso de la plataforma",
    intro:
      "Al usar baaUx te comprometes a proporcionar información veraz, no suplantar a otras personas y no interferir con el funcionamiento del servicio.",
    bullets: [
      "Las cuentas de comercio son personales y el comercio responde por el uso que se haga de ellas.",
      "No está permitido extraer datos de la plataforma, automatizar reservas masivas ni intentar vulnerar la seguridad.",
      "Podemos suspender cuentas que incumplan estos términos o que afecten a otros usuarios.",
    ],
  },
  {
    title: "5. Precios y disponibilidad",
    intro:
      "Los precios se muestran en pesos mexicanos. La plataforma no procesa pagos ni cobra comisiones por venta en esta versión piloto. Cualquier cambio de precio o disponibilidad lo define el comercio antes de confirmar el apartado.",
  },
  {
    title: "6. Limitación de responsabilidad",
    intro:
      "baaUx facilita el encuentro entre comercios y clientes, pero no interviene en la entrega física, el pago, la calidad del producto ni el cumplimiento de horarios. Cualquier reclamación sobre el producto debe dirigirse al comercio correspondiente.",
  },
  {
    title: "7. Cambios y contacto",
    intro:
      "Podemos actualizar estos términos para reflejar cambios en el servicio. La versión vigente se publica en esta página. Si tienes dudas, escríbenos a hola@baaux.app.",
  },
];

export function TermsPage() {
  useDocumentTitle("Términos de uso");

  return (
    <div className="overflow-hidden">
      <header className="border-b border-stone-200/80 bg-white dark:border-stone-800 dark:bg-stone-950">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition hover:text-brand-700 dark:text-stone-400 dark:hover:text-brand-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Volver al inicio
          </Link>
          <Badge variant="brand" className="mt-5">
            Legal
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.04em] text-stone-950 dark:text-white sm:text-4xl">
            Términos de uso
          </h1>
          <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">
            Última actualización: diciembre de 2026 · Mérida, Yucatán
          </p>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-stone-600 dark:text-stone-300">
            Estas condiciones explican cómo funciona baaUx, qué puede esperar un comercio y qué puede
            esperar un cliente al apartar una oferta flash.
          </p>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white sm:text-xl">
                {section.title}
              </h2>
              {section.intro && (
                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                  {section.intro}
                </p>
              )}
              {section.bullets && (
                <ul className="mt-3 space-y-2">
                  {section.bullets.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-stone-200 bg-stone-50 p-5 dark:border-stone-800 dark:bg-stone-900/60">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-stone-900 dark:text-white">
                ¿Tienes dudas sobre estos términos?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                Escríbenos a{" "}
                <a
                  href="mailto:hola@baaux.app"
                  className="font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
                >
                  hola@baaux.app
                </a>{" "}
                y te respondemos con gusto.
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
