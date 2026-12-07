import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { AlertTriangle, ArrowLeft, RotateCw } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** When it changes (e.g. the route), a caught error is cleared automatically. */
  resetKey?: string;
  className?: string;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Error inesperado de render:", error, info.componentStack);
  }

  componentDidUpdate(previous: ErrorBoundaryProps) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  private retry = () => this.setState({ error: null });

  private goToOrders = () => {
    window.location.assign("/mi-cuenta?tab=pedidos");
  };

  private goHome = () => {
    window.location.assign("/");
  };

  render() {
    const { children, className } = this.props;
    const { error } = this.state;

    if (!error) return children;

    return (
      <div className={cn("flex min-h-[60vh] items-center justify-center px-4 py-16", className)}>
        <div className="surface w-full max-w-lg p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Algo salió mal
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500 dark:text-stone-400">
            No pudimos mostrar esta pantalla. Puedes reintentar o volver a tus pedidos; tu
            información está a salvo.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button
              type="button"
              onClick={this.retry}
              className="w-full gap-2 sm:w-auto"
              aria-label="Reintentar"
            >
              <RotateCw className="h-4 w-4" /> Reintentar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={this.goToOrders}
              className="w-full gap-2 sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" /> Mis pedidos
            </Button>
          </div>
          <button
            type="button"
            onClick={this.goHome}
            className="mt-4 text-xs font-semibold text-brand-700 hover:underline dark:text-brand-400"
          >
            Volver al inicio
          </button>
          {import.meta.env.DEV && (
            <details className="mt-6 text-left">
              <summary className="cursor-pointer text-xs font-medium text-stone-400">
                Detalle técnico
              </summary>
              <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-stone-100 p-3 text-[11px] text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                {error.message}
              </pre>
            </details>
          )}
        </div>
      </div>
    );
  }
}

/** Error boundary that clears itself whenever the route or query string changes. */
export function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();
  return (
    <ErrorBoundary resetKey={`${location.pathname}${location.search}`}>{children}</ErrorBoundary>
  );
}
