import { playCompletionChime } from "./sound";

export type NotificationStatus =
  | "granted"
  | "denied"
  | "default"
  | "unsupported"
  | "insecure";

export function getNotificationStatus(): NotificationStatus {
  if (typeof window === "undefined") return "unsupported";
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";
  if (!window.isSecureContext && !isLocal) {
    return "insecure";
  }
  if (!("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

export async function requestAppNotificationPermission(): Promise<NotificationStatus> {
  const status = getNotificationStatus();
  if (status === "insecure" || status === "unsupported" || status === "granted") {
    return status;
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return getNotificationStatus();
  }
}

export async function sendAppNotification(
  title: string,
  body: string,
  tag?: string
): Promise<boolean> {
  if (getNotificationStatus() !== "granted") {
    return false;
  }

  const notifTag = tag || title;
  const isTest = notifTag === "kinetic-test";

  // Android Chrome and installed PWAs require ServiceWorkerRegistration.showNotification
  if ("serviceWorker" in navigator) {
    try {
      let reg = await navigator.serviceWorker.getRegistration();
      if (!reg || !reg.active) {
        reg = await Promise.race<ServiceWorkerRegistration | undefined>([
          navigator.serviceWorker.ready,
          new Promise<undefined>((resolve) =>
            setTimeout(() => resolve(undefined), 2000)
          ),
        ]);
      }
      if (reg && typeof reg.showNotification === "function") {
        // Prevent duplicate OS alerts if this exact reminder tag was already shown
        if (!isTest && typeof reg.getNotifications === "function") {
          try {
            const existing = await reg.getNotifications({ tag: notifTag });
            if (existing.length > 0) {
              return false;
            }
          } catch {
            // Some browsers restrict getNotifications; continue to showNotification
          }
        }
        await reg.showNotification(title, {
          body,
          icon: "/icon-512.png",
          badge: "/icon-192.png",
          tag: notifTag,
          renotify: false,
        } as NotificationOptions);
        playCompletionChime();
        return true;
      }
    } catch {
      // Fall through to Notification constructor on desktop/dev
    }
  }

  try {
    playCompletionChime();
    new Notification(title, {
      body,
      icon: "/icon-512.png",
      tag: notifTag,
    });
    return true;
  } catch {
    return false;
  }
}
