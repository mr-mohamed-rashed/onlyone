import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function getNotificationPermission(): NotificationPermission | "unsupported" {
  if (!isNotificationSupported()) return "unsupported";
  return Notification.permission;
}

export async function registerNotificationServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("/sw.js");
  } catch {
    return null;
  }
}

export async function requestAuctionNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  await registerNotificationServiceWorker();

  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export async function savePushSubscriptionToSupabase(userId?: string | null) {
  if (!isSupabaseConfigured || !userId || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
  try {
    const reg = await registerNotificationServiceWorker();
    if (!reg) return;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return;

    await (supabase as unknown as {
      from: (t: string) => {
        upsert: (row: Record<string, unknown>, opts: { onConflict: string }) => Promise<unknown>;
      };
    })
      .from("push_subscriptions")
      .upsert(
        {
          user_id: userId,
          endpoint: sub.endpoint,
          subscription: sub.toJSON(),
        },
        { onConflict: "endpoint" }
      );
  } catch {
    // Ignore if push_subscriptions table or VAPID subscription is not configured yet
  }
}

export async function sendAuctionNotification(params: {
  title: string;
  body: string;
  url?: string;
}) {
  if (!isNotificationSupported() || Notification.permission !== "granted") return;

  try {
    const reg = await registerNotificationServiceWorker();
    if (reg && reg.showNotification) {
      await reg.showNotification(params.title, {
        body: params.body,
        icon: "/onlyone-logo.png",
        badge: "/onlyone-logo.png",
        dir: "rtl",
        lang: "ar",
        data: { url: params.url || "/" },
      });
      return;
    }
  } catch {
    // Fallback to standard window Notification
  }

  try {
    const notification = new Notification(params.title, {
      body: params.body,
      icon: "/onlyone-logo.png",
      badge: "/onlyone-logo.png",
    });

    if (params.url) {
      notification.onclick = () => {
        window.focus();
        window.location.href = params.url!;
        notification.close();
      };
    }
  } catch {
    // Ignore environments that restrict Notification constructor
  }
}
