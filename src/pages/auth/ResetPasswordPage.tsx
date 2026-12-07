import { Button } from "@/components/ui/Button";
import { BackButton } from "@/components/ui/BackButton";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { http } from "@/lib/api";
import { errorMessage } from "@/lib/utils";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <BackButton fallback="/cliente/login" />
        <Link to="/" className="text-xs font-semibold text-stone-500 dark:text-stone-400">
          Ir al inicio
        </Link>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Recuperar contraseña</h1>
      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Solicita un token con tu correo y úsalo para elegir una nueva contraseña.</p>
      <div className="mt-6 space-y-4">
        <Field label="Correo" htmlFor="email"><Input id="email" type="email" maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Button onClick={async () => { setBusy(true); try { const r = await http.post<{ token?: string }>("/customer/auth/reset-request", { email }); if (r.token) { setToken(r.token); toast.success("Token generado"); } else toast.success("Revisa tu correo"); } catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); } }} loading={busy}>Solicitar token</Button>
        <Field label="Token" htmlFor="token"><Input id="token" maxLength={64} value={token} onChange={(e) => setToken(e.target.value)} /></Field>
        <Field label="Nueva contraseña" htmlFor="pass" hint="Mínimo 8 caracteres."><Input id="pass" type="password" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <Button onClick={async () => { setBusy(true); try { await http.post("/customer/auth/reset", { token, new_password: password }); toast.success("Contraseña actualizada"); } catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); } }} loading={busy}>Cambiar contraseña</Button>
        <Link to="/cliente/login" className="block text-center text-xs font-semibold text-brand-700 dark:text-brand-400">Volver a iniciar sesión</Link>
      </div>
    </div>
  );
}
