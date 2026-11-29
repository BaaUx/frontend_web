const TOKEN_KEY = "baaux.token";
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "";

export class ApiError extends Error {
  status: number;
  code: string;
  fieldErrors: Record<string, string>;

  constructor(
    message: string,
    status: number,
    code = "error",
    fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export type TokenKind = "merchant" | "customer" | "superadmin";

export function tokenKind(): TokenKind | null {
  const token = tokenStore.get();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.kind === "customer" || payload.kind === "superadmin" ? payload.kind : "merchant";
  } catch {
    return null;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown };

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = tokenStore.get();
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      ...options,
      headers,
      body:
        options.body instanceof FormData
          ? options.body
          : options.body !== undefined
            ? JSON.stringify(options.body)
            : undefined,
    });
  } catch {
    throw new ApiError(
      "No pudimos conectar con el servidor. Revisa que la API esté en ejecución.",
      0,
      "network_error",
    );
  }

  if (response.status === 401 && token && !path.endsWith("/auth/me")) {
    tokenStore.clear();
    window.dispatchEvent(new Event("baaux:unauthorized"));
  }

  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(payload?.errors)) {
      for (const item of payload.errors as { field: string; message: string }[]) {
        if (item.field) fieldErrors[item.field] = item.message;
      }
    }
    throw new ApiError(
      payload?.detail ?? "No pudimos completar la solicitud.",
      response.status,
      payload?.code ?? "error",
      fieldErrors,
    );
  }

  return payload as T;
}

export const http = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: "PUT", body }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  upload: <T>(path: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<T>(path, { method: "POST", body: form });
  },
};

export function apiOrigin(): string {
  return API_BASE;
}
