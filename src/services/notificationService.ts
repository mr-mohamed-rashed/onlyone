export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function getNotificationPermission(): NotificationPermission | "unsupported" {
  if (!isNotificationSupported()) return "unsupported";
  return Notification.permission;
}

export async function requestAuctionNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export function sendAuctionNotification(params: {
  title: string;
  body: string;
  url?: string;
}) {
  if (!isNotificationSupported() || Notification.permission !== "granted") return;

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
