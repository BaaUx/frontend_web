import { Badge } from "@/components/ui/Badge";
import { useDocumentTitle } from "@/hooks/useApi";
import { ArrowLeft, Lock, Mail } from "lucide-react";
import { Link } from "react-router-dom";

interface PrivacySection {
  title: string;
  intro?: string;
  bullets?: string[];
}

const sections: PrivacySection[] = [
  {
    title: "1. Qué datos recopilamos",
    intro:
      "Para operar baaUx recopilamos únicamente la información necesaria para crear tu cuenta, gestionar ofertas y coordinar la recogida en tienda.",
    bullets: [
      "Cuenta de cliente: nombre, correo electrónico y, si lo proporcionas, teléfono y dirección.",
      "Cuenta de comercio: nombre del negocio, correo, teléfono, colonia, dirección, categoría y horario de atención.",
      "Actividad: ofertas publicadas, apartados solicitados, códigos de reserva, estado de recogida y puntos de fidelidad.",
      "Datos técnicos mínimos para seguridad y funcionamiento, como registros de acceso y el token de sesión guardado en tu navegador.",
    ],
  },
  {
    title: "2. Para qué usamos tus datos",
    bullets: [
      "Mostrar ofertas y permitir que los clientes aparten productos de comercios locales.",
      "Confirmar apartados, validar códigos y registrar la recogida en el mostrador.",
      "Enviar avisos relacionados con tus ofertas o reservas, incluidos recordatorios y notificaciones push si las autorizas.",
      "Calcular puntos de fidelidad y mostrar métricas agregadas a cada comercio sobre su propio catálogo.",
      "Atender dudas, reportes y solicitudes de soporte.",
    ],
  },
  {
    title: "3. Base y alcance del tratamiento",
    intro:
      "Tratamos tus datos porque son necesarios para prestarte el servicio y porque tú otorgas tu consentimiento al crear una cuenta o solicitar un apartado. No vendemos ni rentamos datos personales a terceros.",
  },
  {
    title: "4. Pagos y datos sensibles",
    intro:
      "baaUx no procesa pagos en línea en esta versión. El pago se realiza directamente en el comercio al recoger el producto, por lo que no almacenamos números de tarjeta ni datos bancarios. Tampoco solicitamos datos personales sensibles.",
  },
  {
    title: "5. Cookies y almacenamiento local",
    intro:
      "Usamos almacenamiento local del navegador para conservar la sesión, el tema visual y favoritos. No utilizamos cookies publicitarias ni rastreadores de terceros. Puedes borrar estos datos desde la configuración de tu navegador, aunque eso cerrará tu sesión.",
  },
  {
    title: "6. Con quién compartimos información",
    intro:
      "Compartimos los datos estrictamente necesarios con el comercio que emite el apartado, para que pueda preparar tu pedido y confirmar la recogida. También podemos usar proveedores de hosting y notificaciones push que procesan información bajo medidas de seguridad, sin fines publicitarios.",
  },
  {
    title: "7. Conservación y derechos",
    intro:
      "Conservamos los datos mientras tu cuenta esté activa y durante el tiempo necesario para cumplir obligaciones legales o resolver reclamaciones. Puedes solicitar acceso, corrección, eliminación u oposición al tratamiento escribiendo a hola@baaux.app. También puedes eliminar tu cuenta desde la aplicación cuando la opción esté disponible.",
  },
  {
    title: "8. Seguridad y menores",
    intro:
      "Aplicamos medidas razonables para proteger tu información, pero ningún sistema es infalible. baaUx está dirigido a personas mayores de edad o a menores que cuenten con autorización de su tutor. Si detectas un uso indebido, contáctanos de inmediato.",
  },
  {
    title: "9. Cambios a este aviso",
    intro:
      "Podemos actualizar este aviso de privacidad cuando cambien nuestras prácticas o la normativa aplicable. Publicaremos la versión vigente en esta página con su fecha de actualización.",
  },
];

export function PrivacyPage() {
  useDocumentTitle("Aviso de privacidad");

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
            Aviso de privacidad
          </h1>
          <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">
            Última actualización: diciembre de 2026 · Mérida, Yucatán
          </p>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-stone-600 dark:text-stone-300">
            En baaUx cuidamos los datos mínimos que necesitamos para conectar comercios locales con
            sus vecinos. Aquí te explicamos qué recopilamos y cómo lo usamos.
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
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-stone-900 dark:text-white">
                Ejerce tus derechos de privacidad
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                Escríbenos a{" "}
                <a
                  href="mailto:hola@baaux.app"
                  className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
                >
                  <Mail className="h-3.5 w-3.5" /> hola@baaux.app
                </a>{" "}
                para solicitar acceso, corrección o eliminación de tus datos.
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
