import { createSupabaseClient } from "./client";
import { resolveWorkspaceId } from "./workspace";

const VAPID_PUBLIC_KEY = (
  import.meta.env.VITE_VAPID_PUBLIC_KEY || ""
).trim();

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isWebPushConfigured(): boolean {
  return Boolean(VAPID_PUBLIC_KEY);
}

export async function syncDevicePushSubscription(
  workspaceId?: string
): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!VAPID_PUBLIC_KEY) return false;
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return false;
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return false;
  }

  const wsId = (workspaceId || resolveWorkspaceId()).trim();
  if (wsId.length < 6) return false;

  const supabase = createSupabaseClient(wsId);
  if (!supabase) return false;

  try {
    let reg = await navigator.serviceWorker.getRegistration();
    if (!reg || !reg.active) {
      reg = await Promise.race<ServiceWorkerRegistration | undefined>([
        navigator.serviceWorker.ready,
        new Promise<undefined>((resolve) =>
          setTimeout(() => resolve(undefined), 4000)
        ),
      ]);
    }
    if (!reg || !reg.active || !reg.pushManager) return false;

    let subscription = await reg.pushManager.getSubscription();
    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }

    const json = subscription.toJSON();
    const endpoint = json.endpoint;
    const p256dh = json.keys?.p256dh;
    const auth = json.keys?.auth;
    if (!endpoint || !p256dh || !auth) return false;

    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    const { error } = await supabase.from("push_subscriptions").upsert(
      {
        workspace_id: wsId,
        endpoint,
        p256dh,
        auth,
        timezone,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" }
    );

    return !error;
  } catch {
    return false;
  }
}
