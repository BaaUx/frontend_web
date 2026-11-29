import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { useSuperAdmin } from "@/context/SuperAdminContext";
import { errorMessage } from "@/lib/utils";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function SuperAdminLoginPage() {
  const { admin, login } = useSuperAdmin();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@baaux.app");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to="/superadmin" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-950 px-4">
      <div className="w-full max-w-sm rounded-3xl border border-stone-800 bg-stone-900 p-8">
        <Logo />
        <h1 className="mt-8 font-display text-2xl font-extrabold text-white">Panel de baaUx</h1>
        <p className="mt-2 text-sm text-stone-400">Acceso exclusivo del propietario de la plataforma.</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await login(email, password);
              navigate("/superadmin", { replace: true });
            } catch (error) {
              toast.error(errorMessage(error));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Correo" htmlFor="email"><Input id="email" type="email" maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Contraseña" htmlFor="password"><Input id="password" type="password" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Button type="submit" className="w-full" loading={busy}>Iniciar sesión</Button>
        </form>
      </div>
    </div>
  );
}
