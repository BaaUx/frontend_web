/* Service worker de baaUx: Web Push y apertura de rutas. */
const DEFAULT_ICON = "/icons/icon-192.svg";
const DEFAULT_BADGE = "/icons/icon-192.svg";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }

  const notification = payload && typeof payload === "object" ? payload : {};
  const data = notification.data && typeof notification.data === "object" ? notification.data : {};
  const title = typeof notification.title === "string" && notification.title ? notification.title : "baaUx";
  const body =
    typeof notification.body === "string" && notification.body
      ? notification.body
      : "Tienes una nueva notificación.";
  const icon =
    typeof notification.icon === "string" && notification.icon ? notification.icon : DEFAULT_ICON;
  const badge =
    typeof notification.badge === "string" && notification.badge ? notification.badge : DEFAULT_BADGE;
  const url =
    (typeof notification.url === "string" && notification.url) ||
    (typeof data.url === "string" && data.url) ||
    (typeof data.reservation_code === "string" && data.reservation_code
      ? `/reserva/${encodeURIComponent(data.reservation_code)}`
      : "/app/reservas");
  const tag = typeof notification.tag === "string" ? notification.tag : undefined;

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon,
      badge,
      data: { ...data, url },
      tag,
      renotify: Boolean(tag),
      vibrate: [120, 60, 120],
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification.data && typeof event.notification.data === "object"
    ? event.notification.data
    : {};
  const target =
    (typeof data.url === "string" && data.url) ||
    (typeof data.reservation_code === "string" && data.reservation_code
      ? `/reserva/${encodeURIComponent(data.reservation_code)}`
      : "/app/reservas");

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if ("focus" in client) {
          if ("navigate" in client) {
            try {
              await client.navigate(target);
            } catch {
              /* La ventana puede no permitir navegación; igual la enfocamos. */
            }
          }
          await client.focus();
          return;
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});
