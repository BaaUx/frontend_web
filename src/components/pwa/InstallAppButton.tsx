import { Button, type ButtonProps } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { CheckCircle2, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

type InstallAppButtonProps = Pick<ButtonProps, "className" | "variant" | "size">;

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const navigatorWithStandalone = window.navigator as NavigatorWithStandalone;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    navigatorWithStandalone.standalone === true
  );
}

function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function InstallAppButton({ className, variant = "outline", size = "sm" }: InstallAppButtonProps) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(isStandalone);
  const [installing, setInstalling] = useState(false);
  const [ios] = useState(isIosDevice);

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      toast.success("baaUx instalada en tu dispositivo");
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (installed) {
    return (
      <span
        className={cn(
          "inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold text-brand-700 dark:text-brand-400",
          className,
        )}
      >
        <CheckCircle2 className="h-4 w-4" /> App instalada
      </span>
    );
  }

  if (!promptEvent && !ios) return null;

  const install = async () => {
    if (!promptEvent) {
      toast("Instala baaUx en tu iPhone", {
        description: "Toca Compartir y elige “Añadir a pantalla de inicio”.",
        duration: 7000,
      });
      return;
    }
    setInstalling(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      } else {
        toast("Puedes instalar baaUx cuando quieras desde este mismo botón.");
      }
      setPromptEvent(null);
    } catch {
      toast.error("No pudimos abrir la instalación. Intenta desde el menú del navegador.");
    } finally {
      setInstalling(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn("gap-1.5", className)}
      loading={installing}
      onClick={() => void install()}
    >
      <Download className="h-4 w-4" /> Instalar app
    </Button>
  );
}
