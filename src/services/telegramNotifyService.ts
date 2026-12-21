import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

export type TelegramNotifyPayload =
  | { type: "visit"; path: string; device: string; referrer?: string }
  | { type: "signup"; fullName: string; email?: string; whatsappPhone?: string }
  | { type: "bid"; fullName: string; whatsappPhone?: string; productId?: string; productName: string; productUrl?: string; amount: number }
  | { type: "support"; message: string }
  | { type: "new_product"; productId: string; productName: string; price: number; imageUrl?: string; description?: string; productUrl: string };

const SESSION_VISIT_KEY = "onlyone_visit_notified";

export async function notifyTelegram(payload: TelegramNotifyPayload): Promise<void> {
  if (!isSupabaseConfigured) return;
  try {
    await supabase.functions.invoke("bright-action", { body: payload });
  } catch {
    // Non-blocking: never disrupt UX if Edge Function or secrets aren't configured yet
  }
}

export function trackUniqueSessionVisit(path: string) {
  if (typeof window === "undefined" || !isSupabaseConfigured) return;
  if (path.startsWith("/admin")) return;
  try {
    if (sessionStorage.getItem(SESSION_VISIT_KEY)) return;
    sessionStorage.setItem(SESSION_VISIT_KEY, "1");

    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const device = isMobile ? "موبايل" : "كمبيوتر / لاب توب";
    const referrer = document.referrer ? document.referrer : undefined;

    void notifyTelegram({
      type: "visit",
      path,
      device,
      referrer,
    });
  } catch {
    // Ignore storage errors
  }
}
