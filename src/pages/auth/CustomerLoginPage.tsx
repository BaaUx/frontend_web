import { Button } from "@/components/ui/Button";
import { BackButton } from "@/components/ui/BackButton";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useDocumentTitle } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  email: z.string().min(1, "Escribe tu correo.").email("Correo inválido."),
  password: z.string().min(1, "Escribe tu contraseña."),
});

type V = z.infer<typeof schema>;

export function CustomerLoginPage() {
  useDocumentTitle("Iniciar sesión · cliente");
  const { login, isAuthenticated } = useCustomerAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema) });

  if (isAuthenticated) return <Navigate to="/mi-cuenta" replace />;

  const onSubmit = async (values: V) => {
    setSubmitting(true);
    try {
      await login(values.email, values.password);
      toast.success("Bienvenido");
      navigate("/mi-tienda", { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col px-5 py-8 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="baaUx">
            <Logo />
          </Link>
          <BackButton fallback="/" />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Tu cuenta de cliente</h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Un solo registro para comprar en todos los establecimientos.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
            <Field label="Correo" htmlFor="email" error={errors.email?.message} required>
              <Input id="email" type="email" autoComplete="email" {...register("email")}  maxLength={254} />
            </Field>
            <Field label="Contraseña" htmlFor="password" error={errors.password?.message} required>
              <Input id="password" type="password" autoComplete="current-password" {...register("password")}  maxLength={72} />
            </Field>
            <Button type="submit" size="lg" className="w-full gap-2" loading={submitting}>
              Iniciar sesión <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
          <Link to="/recuperar" className="mt-2 block text-center text-xs text-stone-500 dark:text-stone-400">
            ¿Olvidaste tu contraseña?
          </Link>
          <p className="mt-8 text-center text-sm text-stone-500 dark:text-stone-400">
            ¿No tienes cuenta?{" "}
            <Link to="/cliente/registro" className="font-semibold text-brand-700 dark:text-brand-400">
              Crear cuenta gratis
            </Link>
          </p>
          <p className="mt-6 text-center text-[11px] text-stone-400">
            Una sola cuenta para todos los comercios.
          </p>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-stone-900 lg:block">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-lime-500 blur-3xl" />
        </div>
        <div className="relative flex h-full flex-col justify-center px-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">Cliente global</p>
          <h2 className="mt-4 max-w-md font-display text-4xl font-extrabold leading-tight text-white">
            Un código para cada compra, en cualquier comercio.
          </h2>
          <ul className="mt-7 space-y-3 text-sm text-stone-300">
            {["Historial de todas tus compras.", "QR y código manual para recoger.", "Puntos por establecimiento.", "Estados claros y fechas visibles."].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}