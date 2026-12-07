import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "@/lib/utils";

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(loader: () => Promise<T> | null, deps: unknown[] = []) {
  const [state, setState] = useState<ApiState<T>>({ data: null, loading: true, error: null });
  const [version, setVersion] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: null }));
    const request = loaderRef.current();
    if (!request) {
      // `null` pausa la consulta: las dependencias volverán a disparar el efecto
      // cuando la condición previa (por ejemplo, la carga de sesión) termine.
      return () => {
        active = false;
      };
    }
    request
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (active) setState((current) => ({ ...current, loading: false, error: errorMessage(error) }));
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const setData = useCallback((data: T) => setState({ data, loading: false, error: null }), []);

  return { ...state, reload, setData };
}

export function useDebounce<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · baaUx` : "baaUx · Ofertas flash para comercios locales";
  }, [title]);
}

export function useCountdown(target: string | null | undefined) {
  const compute = useCallback(() => {
    if (!target) return { expired: false, label: "Sin límite" };
    const date = new Date(target);
    const time = date.getTime();
    if (Number.isNaN(time)) return { expired: false, label: "Sin límite" };
    const diff = time - Date.now();
    if (diff <= 0) return { expired: true, label: "Vencida" };
    const hours = Math.floor(diff / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1000);
    if (hours >= 24) {
      return { expired: false, label: `${Math.floor(hours / 24)} d ${hours % 24} h` };
    }
    if (hours > 0) return { expired: false, label: `${hours} h ${minutes} min` };
    return { expired: false, label: `${minutes} min ${seconds} s` };
  }, [target]);

  const [state, setState] = useState(compute);

  useEffect(() => {
    setState(compute());
    const timer = window.setInterval(() => setState(compute()), 30_000);
    return () => window.clearInterval(timer);
  }, [compute]);

  return state;
}
