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

export type TokenKind = "merchant" | "customer" | "superadmin";

const KEYS: Record<TokenKind, string> = {
  merchant: "baaux.token.merchant",
  customer: "baaux.token.customer",
  superadmin: "baaux.token.superadmin",
};
const LEGACY_KEY = "baaux.token";

function decodeKind(token: string): TokenKind {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (payload.kind === "customer" || payload.kind === "superadmin") return payload.kind;
  } catch {}
  return "merchant";
}

function migrateLegacy() {
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (!legacy) return;
  const kind = decodeKind(legacy);
  if (!localStorage.getItem(KEYS[kind])) localStorage.setItem(KEYS[kind], legacy);
  localStorage.removeItem(LEGACY_KEY);
}

function kindForPath(path: string, method = "GET"): TokenKind {
  if (path.startsWith("/customer/")) return "customer";
  if (
    method.toUpperCase() === "POST" &&
    /^\/public\/offers\/[^/?]+\/reservations(?:\/|\?|$)/.test(path)
  ) {
    return "customer";
  }
  if (path.startsWith("/superadmin/")) return "superadmin";
  if (path.startsWith("/admin/")) {
    return tokenStore.get("superadmin") ? "superadmin" : "merchant";
  }
  return "merchant";
}

export const tokenStore = {
  get: (kind: TokenKind): string | null => {
    migrateLegacy();
    return localStorage.getItem(KEYS[kind]);
  },
  set: (kind: TokenKind, token: string) => {
    localStorage.setItem(KEYS[kind], token);
    localStorage.removeItem(LEGACY_KEY);
  },
  clear: (kind?: TokenKind) => {
    if (kind) {
      localStorage.removeItem(KEYS[kind]);
      return;
    }
    for (const key of Object.values(KEYS)) localStorage.removeItem(key);
    localStorage.removeItem(LEGACY_KEY);
  },
};

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown; tokenKind?: TokenKind };

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { tokenKind, ...init } = options;
  const kind = tokenKind ?? kindForPath(path, init.method);
  const token = tokenStore.get(kind);
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      ...init,
      headers,
      body:
        init.body instanceof FormData
          ? init.body
          : init.body !== undefined
            ? JSON.stringify(init.body)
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
    tokenStore.clear(kind);
    window.dispatchEvent(new CustomEvent("baaux:unauthorized", { detail: { kind } }));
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
  get: <T>(path: string, tokenKind?: TokenKind) => request<T>(path, { tokenKind }),
  post: <T>(path: string, body?: unknown, tokenKind?: TokenKind) =>
    request<T>(path, { method: "POST", body, tokenKind }),
  patch: <T>(path: string, body?: unknown, tokenKind?: TokenKind) =>
    request<T>(path, { method: "PATCH", body, tokenKind }),
  put: <T>(path: string, body?: unknown, tokenKind?: TokenKind) =>
    request<T>(path, { method: "PUT", body, tokenKind }),
  delete: <T>(path: string, tokenKind?: TokenKind) =>
    request<T>(path, { method: "DELETE", tokenKind }),
  upload: <T>(path: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<T>(path, { method: "POST", body: form });
  },
};

export function apiOrigin(): string {
  return API_BASE;
}
