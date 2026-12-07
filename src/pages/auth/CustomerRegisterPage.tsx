import { Button } from "@/components/ui/Button";
import { BackButton } from "@/components/ui/BackButton";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useDocumentTitle } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  full_name: z.string().min(2, "Escribe tu nombre.").max(120),
  email: z.string().min(1, "Escribe tu correo.").email("Correo inválido."),
  password: z.string().min(8, "Mínimo 8 caracteres.").max(72).refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), "Combina letras y números."),
  phone: z.string().optional().refine((v) => !v || v.replace(/\D/g, "").length >= 10, "Al menos 10 dígitos."),
});

type V = z.infer<typeof schema>;

export function CustomerRegisterPage() {
  useDocumentTitle("Crear cuenta de cliente");
  const { register: registerCustomer, isAuthenticated } = useCustomerAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema) });

  if (isAuthenticated) return <Navigate to="/mi-cuenta" replace />;

  const onSubmit = async (values: V) => {
    setSubmitting(true);
    try {
      await registerCustomer({ full_name: values.full_name, email: values.email, password: values.password, phone: values.phone?.trim() || undefined });
      toast.success("Cuenta creada. ¡Explora ofertas!");
      navigate("/mi-tienda", { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">Cliente global</p>
          <h2 className="mt-4 max-w-md font-display text-4xl font-extrabold leading-tight text-white">
            Una cuenta para comprar en todos los comercios.
          </h2>
          <ul className="mt-7 space-y-3 text-sm text-stone-300">
            {["Sin registro por establecimiento.", "Historial completo de compras.", "QR y código manual para recoger.", "Puntos por negocio."].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col px-5 py-8 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="baaUx">
            <Logo />
          </Link>
          <BackButton fallback="/" />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Crea tu cuenta de cliente</h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Compra ofertas de cualquier comercio con un solo registro.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-3.5" noValidate>
            <Field label="Tu nombre" htmlFor="full_name" error={errors.full_name?.message} required>
              <Input id="full_name" autoComplete="name" {...register("full_name")}  maxLength={180} />
            </Field>
            <Field label="Correo" htmlFor="email" error={errors.email?.message} required>
              <Input id="email" type="email" autoComplete="email" {...register("email")}  maxLength={254} />
            </Field>
            <Field label="Contraseña" htmlFor="password" error={errors.password?.message} hint="Mínimo 8 caracteres, letras y números." required>
              <Input id="password" type="password" autoComplete="new-password" {...register("password")}  maxLength={72} />
            </Field>
            <Field label="WhatsApp / teléfono" htmlFor="phone" error={errors.phone?.message} hint="Opcional. Lo usamos para avisarte de tu reserva.">
              <Input id="phone" inputMode="tel" maxLength={10} {...register("phone")} />
            </Field>
            <Button type="submit" size="lg" className="mt-2 w-full gap-2" loading={submitting}>
              Crear cuenta <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-stone-500 dark:text-stone-400">
            ¿Ya tienes cuenta?{" "}
            <Link to="/cliente/login" className="font-semibold text-brand-700 dark:text-brand-400">
              Iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}