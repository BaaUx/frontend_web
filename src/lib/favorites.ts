import { tokenStore } from "@/lib/api";
import { customerFavoritesService } from "@/services/customer.service";

const KEY = "baaux.favorites";
const EVENT = "baaux:favorites";

let cache: string[] = readLocal();
let hydratedFor: string | null = null;

function readLocal(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeLocal(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
}

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

function hasCustomerToken() {
  return Boolean(tokenStore.get("customer"));
}

async function hydrate() {
  const token = tokenStore.get("customer");
  if (!token) {
    hydratedFor = null;
    cache = readLocal();
    emit();
    return;
  }
  if (hydratedFor === token) return;
  hydratedFor = token;
  try {
    const res = await customerFavoritesService.list();
    let ids = Array.isArray(res.items) ? res.items : [];
    const local = readLocal();
    const missing = local.filter((id) => !ids.includes(id));
    if (missing.length > 0) {
      await Promise.all(missing.map((id) => customerFavoritesService.add(id).catch(() => null)));
      ids = [...missing.filter((id) => !ids.includes(id)), ...ids];
      writeLocal([]);
    }
    cache = ids;
  } catch {
    cache = readLocal();
  }
  emit();
}

void hydrate();
window.addEventListener("baaux:unauthorized", (e: Event) => {
  const detail = (e as CustomEvent).detail as { kind?: string } | undefined;
  if (detail?.kind === "customer") {
    hydratedFor = null;
    cache = readLocal();
    emit();
  }
});

export const favorites = {
  list: () => cache,
  has: (id: string) => cache.includes(id),
  toggle: (id: string) => {
    const exists = cache.includes(id);
    cache = exists ? cache.filter((x) => x !== id) : [id, ...cache];
    if (hasCustomerToken()) {
      void (exists ? customerFavoritesService.remove(id) : customerFavoritesService.add(id)).catch(() => { void hydrate(); });
    } else {
      writeLocal(cache);
    }
    emit();
    return !exists;
  },
  remove: (id: string) => {
    if (!cache.includes(id)) return;
    cache = cache.filter((x) => x !== id);
    if (hasCustomerToken()) {
      void customerFavoritesService.remove(id).catch(() => { void hydrate(); });
    } else {
      writeLocal(cache);
    }
    emit();
  },
  hydrate,
};
