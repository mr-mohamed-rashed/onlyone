import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotifyPayload {
  type: "visit" | "signup" | "bid" | "support";
  path?: string;
  device?: string;
  referrer?: string;
  fullName?: string;
  email?: string;
  whatsappPhone?: string;
  productName?: string;
  amount?: number;
  message?: string;
}

function formatTelegramMessage(payload: NotifyPayload): string {
  switch (payload.type) {
    case "visit":
      return [
        "👀 *زائر جديد فتح منصة OnlyOne*",
        `• الصفحة: \`${payload.path || "/"}\``,
        `• الجهاز: ${payload.device || "غير معروف"}`,
        payload.referrer ? `• المصدر: ${payload.referrer}` : "• المصدر: دخول مباشر",
      ].join("\n");

    case "signup":
      return [
        "🆕 *مزايد جديد سجّل ووثّق حسابه*",
        `• الاسم: ${payload.fullName || "—"}`,
        payload.email ? `• الإيميل: ${payload.email}` : null,
        payload.whatsappPhone ? `• واتساب: +${payload.whatsappPhone.replace(/^\+/, "")}` : null,
      ]
        .filter(Boolean)
        .join("\n");

    case "bid":
      return [
        "🔨 *مزايدة جديدة على OnlyOne*",
        `• القطعة: ${payload.productName || "—"}`,
        `• المبلغ: *${Number(payload.amount || 0).toLocaleString("en-US")} ج.م*`,
        `• المزايد: ${payload.fullName || "—"}`,
        payload.whatsappPhone ? `• واتساب: +${payload.whatsappPhone.replace(/^\+/, "")}` : null,
      ]
        .filter(Boolean)
        .join("\n");

    case "support":
      return [
        "💬 *رسالة دعم فني جديدة*",
        `• الرسالة: ${payload.message || "—"}`,
      ].join("\n");

    default:
      return "🔔 إشعار جديد من منصة OnlyOne";
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
    const chatId = Deno.env.get("TELEGRAM_CHAT_ID");

    if (!botToken || !chatId) {
      return new Response(
        JSON.stringify({ ok: false, error: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID secret" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const payload = (await req.json()) as NotifyPayload;
    const text = formatTelegramMessage(payload);

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
      }),
    });

    const tgJson = await tgRes.json();
    return new Response(JSON.stringify({ ok: tgRes.ok, result: tgJson }), {
      status: tgRes.ok ? 200 : 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
