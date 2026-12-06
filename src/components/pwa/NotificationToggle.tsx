import { Button, type ButtonProps } from "@/components/ui/Button";
import { cn, errorMessage } from "@/lib/utils";
import { pushService } from "@/services/push.service";
import { Bell, BellOff } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type PushKind = "merchant" | "customer";

interface NotificationToggleProps extends Pick<ButtonProps, "className" | "variant" | "size"> {
  kind: PushKind;
}

function pushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let index = 0; index < rawData.length; index += 1) {
    output[index] = rawData.charCodeAt(index);
  }
  return output;
}

export function NotificationToggle({
  kind,
  className,
  variant = "outline",
  size = "sm",
}: NotificationToggleProps) {
  const [supported] = useState(pushSupported);
  const [subscribed, setSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>(
    supported ? Notification.permission : "denied",
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supported) return;
    let active = true;
    void navigator.serviceWorker.ready
      .then(async (registration) => {
        const subscription = await registration.pushManager.getSubscription();
        if (active) setSubscribed(Boolean(subscription));
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [supported]);

  if (!supported) return null;

  const toggle = async () => {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;

      if (subscribed) {
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
          await pushService.unsubscribe(subscription.endpoint, kind);
          await subscription.unsubscribe();
        }
        setSubscribed(false);
        toast.success("Notificaciones desactivadas");
        return;
      }

      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") {
        toast.error("Permiso de notificaciones denegado. Habilítalo en tu navegador.");
        return;
      }

      const { public_key: publicKey } = await pushService.vapidPublicKey(kind);
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      await pushService.subscribe(subscription.toJSON(), kind);
      setSubscribed(true);
      toast.success("Notificaciones activadas", {
        description: "Te avisaremos de nuevos apartados aunque tengas la app cerrada.",
      });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const blocked = permission === "denied" && !subscribed;

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn("gap-1.5", className)}
      loading={busy}
      disabled={blocked}
      title={blocked ? "Habilita las notificaciones desde la configuración del navegador." : undefined}
      onClick={() => void toggle()}
    >
      {subscribed ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
      {subscribed ? "Desactivar notificaciones" : "Activar notificaciones"}
    </Button>
  );
}
