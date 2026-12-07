import { Button } from "@/components/ui/Button";
import { BackButton } from "@/components/ui/BackButton";
import { Field } from "@/components/ui/Field";
import { Input, Select } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useApi";
import { BUSINESS_CATEGORIES, COLONIES } from "@/lib/constants";
import { errorMessage } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

const schema = z
  .object({
    full_name: z.string().min(2, "Escribe tu nombre completo.").max(120),
    business_name: z.string().min(2, "Escribe el nombre de tu comercio.").max(140),
    email: z.string().min(1, "Escribe tu correo.").email("Escribe un correo válido."),
    password: z
      .string()
      .min(8, "Usa al menos 8 caracteres.")
      .max(72, "Máximo 72 caracteres.")
      .refine((value) => /[a-zA-Z]/.test(value) && /\d/.test(value), "Combina letras y números."),
    category: z.string().min(1, "Elige una categoría."),
    colony: z.string().min(2, "Escribe tu colonia.").max(120),
    phone: z
      .string()
      .optional()
      .refine((value) => !value || value.replace(/\D/g, "").length >= 10, "Escribe al menos 10 dígitos."),
  })
  .refine((values) => values.password.toLowerCase() !== values.email.toLowerCase(), {
    message: "La contraseña no puede ser igual a tu correo.",
    path: ["password"],
  });

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  useDocumentTitle("Crear cuenta");
  const { register: registerAccount, isAuthenticated, business, logout } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const demoSession = Boolean(business?.is_demo);

  // Una sesión demo no debe encerrar al usuario en /app al intentar registrarse.
  useEffect(() => {
    if (isAuthenticated && demoSession) logout();
  }, [isAuthenticated, demoSession, logout]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "",
      business_name: "",
      email: "",
      password: "",
      category: "Frutería",
      colony: "Centro",
      phone: "",
    },
  });

  if (isAuthenticated && !demoSession) return <Navigate to="/app" replace />;

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await registerAccount({
        ...values,
        phone: values.phone?.trim() || undefined,
      });
      toast.success("Cuenta creada. ¡Publica tu primera oferta!");
      navigate("/app", { replace: true });
    } catch (error) {
      const message = errorMessage(error);
      setError("email", { message });
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-stone-900 lg:block">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute -left-24 bottom-10 h-96 w-96 rounded-full bg-brand-500 blur-3xl" />
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-lime-500 blur-3xl" />
        </div>
        <div className="relative flex h-full flex-col justify-center px-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">
            Empieza hoy
          </p>
          <h2 className="mt-4 max-w-md font-display text-4xl font-extrabold leading-tight text-white">
            Tu primera oferta puede estar lista en un minuto.
          </h2>
          <ul className="mt-7 space-y-3 text-sm text-stone-300">
            {[
              "Sin comisiones por venta ni pagos en línea.",
              "Tus clientes apartan con su cuenta de baaUx.",
              "Flyer, QR y enlace listos para WhatsApp.",
              "Panel con reservas y valor recuperado.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col px-5 py-8 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="Volver a baaUx">
            <Logo />
          </Link>
          <BackButton fallback="/comercios" />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Crea tu cuenta</h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Registra tu comercio y publica tu primera oferta flash hoy mismo.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-3.5" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tu nombre" htmlFor="full_name" error={errors.full_name?.message} required>
                <Input id="full_name" autoComplete="name" placeholder="María López" {...register("full_name")}  maxLength={180} />
              </Field>
              <Field
                label="Nombre del comercio"
                htmlFor="business_name"
                error={errors.business_name?.message}
                required
              >
                <Input id="business_name" placeholder="Frutería La Huerta" {...register("business_name")}  maxLength={150} />
              </Field>
            </div>

            <Field label="Correo" htmlFor="email" error={errors.email?.message} required>
              <Input id="email" type="email" autoComplete="email" placeholder="tu@comercio.mx" {...register("email")}  maxLength={254} />
            </Field>

            <Field
              label="Contraseña"
              htmlFor="password"
              error={errors.password?.message}
              hint="Mínimo 8 caracteres, con letras y números."
              required
            >
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                {...register("password")}
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Giro" htmlFor="category" error={errors.category?.message} required>
                <Select id="category" {...register("category")}>
                  {BUSINESS_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Colonia" htmlFor="colony" error={errors.colony?.message} required>
                <Input id="colony" list="register-colonies" {...register("colony")}  maxLength={100} />
                <datalist id="register-colonies">
                  {COLONIES.filter((item) => item !== "Otra").map((colony) => (
                    <option key={colony} value={colony} />
                  ))}
                </datalist>
              </Field>
            </div>

            <Field
              label="WhatsApp del comercio"
              htmlFor="phone"
              error={errors.phone?.message}
              hint="Opcional. Lo mostramos en tus ofertas para que te contacten."
            >
              <Input id="phone" inputMode="tel" maxLength={10} placeholder="999 123 4567" {...register("phone")} />
            </Field>

            <Button type="submit" size="lg" className="mt-2 w-full gap-2" loading={submitting}>
              Crear cuenta <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-stone-500 dark:text-stone-400">
            ¿Ya tienes cuenta?{" "}
            <Link to="/login" className="font-semibold text-brand-700 dark:text-brand-400">
              Iniciar sesión
            </Link>
          </p>
          <p className="mt-6 text-center text-[11px] leading-relaxed text-stone-400">
            Al crear tu cuenta aceptas que baaUx es una herramienta de publicación y reservas. El pago
            y la entrega ocurren en tu tienda.
          </p>
        </div>
      </div>
    </div>
  );
}
