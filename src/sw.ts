import { clientsClaim } from "workbox-core";
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { CacheFirst } from "workbox-strategies";
import { CacheableResponsePlugin } from "workbox-cacheable-response";
import { ExpirationPlugin } from "workbox-expiration";

interface SwPushMessageData {
  json: () => unknown;
  text: () => string;
}

interface SwPushEvent extends Event {
  data: SwPushMessageData | null;
  waitUntil: (promise: Promise<unknown>) => void;
}

interface SwNotificationActionEvent extends Event {
  notification: Notification & { data?: { url?: string } };
  waitUntil: (promise: Promise<unknown>) => void;
}

interface SwWindowClient {
  url: string;
  focus: () => Promise<SwWindowClient>;
}

interface SwGlobalScope {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
  location: Location;
  skipWaiting: () => Promise<void>;
  registration: ServiceWorkerRegistration;
  clients: {
    matchAll: (options?: { type?: string; includeUncontrolled?: boolean }) => Promise<SwWindowClient[]>;
    openWindow: (url: string) => Promise<SwWindowClient | null>;
  };
  addEventListener: (
    type: string,
    listener: (event: Event) => void
  ) => void;
}

const sw = self as unknown as SwGlobalScope;

void sw.skipWaiting();
clientsClaim();
cleanupOutdatedCaches();

sw.addEventListener("message", (rawEvent: Event) => {
  const event = rawEvent as MessageEvent<{ type?: string }>;
  if (event.data?.type === "SKIP_WAITING") {
    void sw.skipWaiting();
  }
});

// Workbox injectManifest replaces self.__WB_MANIFEST at build time
precacheAndRoute((self as unknown as SwGlobalScope).__WB_MANIFEST);

// SPA fallback to index.html (never intercept /api routes)
registerRoute(
  new NavigationRoute(createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/api\//],
  })
);

// Cache Google Fonts stylesheets & font files
registerRoute(
  ({ url }) =>
    url.origin === "https://fonts.googleapis.com" ||
    url.origin === "https://fonts.gstatic.com",
  new CacheFirst({
    cacheName: "google-fonts",
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
    ],
  })
);

// Handle background / closed-app Web Push reminders
sw.addEventListener("push", (rawEvent: Event) => {
  const event = rawEvent as SwPushEvent;
  let title = "KINETIC Habit Reminder";
  let body = "Time to check off your habit!";
  let tag = "kinetic-push";
  let url = "/";

  if (event.data) {
    try {
      const parsed = event.data.json() as Partial<{
        title: string;
        body: string;
        tag: string;
        url: string;
      }>;
      if (parsed?.title) title = parsed.title;
      if (parsed?.body) body = parsed.body;
      if (parsed?.tag) tag = parsed.tag;
      if (parsed?.url) url = parsed.url;
    } catch {
      const text = event.data.text();
      if (text) body = text;
    }
  }

  event.waitUntil(
    (async () => {
      if (tag && tag !== "kinetic-test" && typeof sw.registration.getNotifications === "function") {
        const existing = await sw.registration.getNotifications({ tag });
        if (existing.length > 0) return;
      }

      await sw.registration.showNotification(title, {
        body,
        icon: "/icon-512.png",
        badge: "/icon-192.png",
        tag,
        renotify: false,
        data: { url },
      } as NotificationOptions);
    })()
  );
});

// Focus existing app window or open KINETIC when tapping a notification
sw.addEventListener("notificationclick", (rawEvent: Event) => {
  const event = rawEvent as SwNotificationActionEvent;
  event.notification.close();

  const targetPath = event.notification.data?.url || "/";
  const targetUrl = new URL(targetPath, sw.location.origin).href;

  event.waitUntil(
    sw.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (client.url.startsWith(sw.location.origin) && "focus" in client) {
            return client.focus();
          }
        }
        return sw.clients.openWindow(targetUrl);
      })
  );
});
