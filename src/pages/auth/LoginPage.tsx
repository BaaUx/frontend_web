import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  email: z.string().min(1, "Escribe tu correo.").email("Escribe un correo válido."),
  password: z.string().min(1, "Escribe tu contraseña."),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  useDocumentTitle("Iniciar sesión");
  const { login, isAuthenticated, business, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const demoSession = Boolean(business?.is_demo);

  // Permite salir de la demo y volver a una cuenta real desde /login.
  useEffect(() => {
    if (isAuthenticated && demoSession) logout();
  }, [isAuthenticated, demoSession, logout]);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const from = (location.state as { from?: string } | null)?.from ?? "/app";

  if (isAuthenticated && !demoSession) return <Navigate to="/app" replace />;

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await login(values);
      toast.success("Bienvenido de nuevo");
      navigate(from, { replace: true });
    } catch (error) {
      const message = errorMessage(error);
      setError("password", { message });
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const loadDemo = async () => {
    setDemoLoading(true);
    setValue("email", "demo@baaux.app");
    setValue("password", "demo1234");
    try {
      await login({ email: "demo@baaux.app", password: "demo1234" });
      toast.success("Sesión demo iniciada");
      navigate("/app", { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-8 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="Volver a baaUx">
            <Logo />
          </Link>
          <BackButton fallback="/comercios" />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Entra a tu panel</h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Gestiona ofertas, confirma reservas y revisa tu valor recuperado.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
            <Field label="Correo" htmlFor="email" error={errors.email?.message} required>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="tu@comercio.mx"
                {...register("email")}
              />
            </Field>
            <Field label="Contraseña" htmlFor="password" error={errors.password?.message} required>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register("password")}
              />
            </Field>

            <Button type="submit" size="lg" className="w-full gap-2" loading={submitting}>
              Iniciar sesión <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-stone-400">o</span>
            <span className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
          </div>

          <Button variant="outline" size="lg" className="w-full gap-2" onClick={loadDemo} loading={demoLoading}>
            <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            Entrar con la cuenta demo
          </Button>
          <p className="mt-2 text-center text-[11px] text-stone-400">
            demo@baaux.app · demo1234
          </p>

          <p className="mt-8 text-center text-sm text-stone-500 dark:text-stone-400">
            ¿Aún no tienes cuenta?{" "}
            <Link to="/registro" className="font-semibold text-brand-700 dark:text-brand-400">
              Crear cuenta gratis
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-stone-900 lg:block">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-lime-500 blur-3xl" />
        </div>
        <div className="relative flex h-full flex-col justify-center px-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">
            Panel de comercio
          </p>
          <h2 className="mt-4 max-w-md font-display text-4xl font-extrabold leading-tight text-white">
            La merma se convierte en reservas confirmadas.
          </h2>
          <ul className="mt-7 space-y-3 text-sm text-stone-300">
            {[
              "Publica una oferta en menos de un minuto.",
              "Comparte flyer, QR y enlace único.",
              "Confirma apartados y registra recogidas.",
              "Mide el valor que recuperaste hoy.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
