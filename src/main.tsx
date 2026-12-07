import { App } from "@/App";
import { AuthProvider } from "@/context/AuthContext";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import { SuperAdminProvider } from "@/context/SuperAdminContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import "@/index.css";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";

function ToastHost() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{ className: "font-sans" }}
    />
  );
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.register("/sw.js").catch(() => null);
}

if ("serviceWorker" in navigator) {
  if (document.readyState === "complete") {
    registerServiceWorker();
  } else {
    window.addEventListener("load", registerServiceWorker, { once: true });
  }
}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <AuthProvider>
      <CustomerAuthProvider>
      <SuperAdminProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
        <ToastHost />
      </SuperAdminProvider>
      </CustomerAuthProvider>
    </AuthProvider>
  </ThemeProvider>,
);
