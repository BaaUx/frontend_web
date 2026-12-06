import { http, type TokenKind } from "@/lib/api";

export interface VapidPublicKeyResponse {
  public_key: string;
}

export interface PushResponse {
  ok: boolean;
}

export const pushService = {
  vapidPublicKey: (kind: TokenKind) =>
    http.get<VapidPublicKeyResponse>("/push/vapid-public-key", kind),
  subscribe: (subscription: PushSubscriptionJSON, kind: TokenKind) =>
    http.post<PushResponse>("/push/subscribe", subscription, kind),
  unsubscribe: (endpoint: string, kind: TokenKind) =>
    http.post<PushResponse>("/push/unsubscribe", { endpoint }, kind),
};
