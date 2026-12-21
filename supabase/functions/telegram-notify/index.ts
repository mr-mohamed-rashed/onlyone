const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotifyPayload {
  type: "visit" | "signup" | "bid" | "support" | "new_product";
  path?: string;
  device?: string;
  referrer?: string;
  fullName?: string;
  email?: string;
  whatsappPhone?: string;
  productId?: string;
  productName?: string;
  productUrl?: string;
  amount?: number;
  price?: number;
  imageUrl?: string;
  description?: string;
  message?: string;
}

function escapeMarkdown(value: string): string {
  return value.replace(/[_*`[\]]/g, "\\$&");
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
        `• الاسم: ${escapeMarkdown(payload.fullName || "—")}`,
        payload.email ? `• الإيميل: ${payload.email}` : null,
        payload.whatsappPhone ? `• واتساب: +${payload.whatsappPhone.replace(/^\+/, "")}` : null,
      ]
        .filter(Boolean)
        .join("\n");

    case "bid":
      return [
        "🔨 *مزايدة جديدة على OnlyOne*",
        `• القطعة: ${escapeMarkdown(payload.productName || "—")}`,
        `• المبلغ: *${Number(payload.amount || 0).toLocaleString("en-US")} ج.م*`,
        `• المزايد: ${escapeMarkdown(payload.fullName || "—")}`,
        payload.whatsappPhone ? `• واتساب: +${payload.whatsappPhone.replace(/^\+/, "")}` : null,
      ]
        .filter(Boolean)
        .join("\n");

    case "support":
      return [
        "💬 *رسالة دعم فني جديدة*",
        `• الرسالة: ${escapeMarkdown(payload.message || "—")}`,
      ].join("\n");

    case "new_product":
      return [
        "✨ *قطعة جديدة متاحة للمزايدة على OnlyOne*",
        `• القطعة: *${escapeMarkdown(payload.productName || "—")}*`,
        `• السعر الابتدائي: *${Number(payload.price || 0).toLocaleString("en-US")} ج.م*`,
        payload.description ? `• الوصف: ${escapeMarkdown(payload.description.slice(0, 180))}` : null,
        payload.productUrl ? `\n🔗 ${payload.productUrl}` : null,
      ]
        .filter(Boolean)
        .join("\n");

    default:
      return "🔔 إشعار جديد من منصة OnlyOne";
  }
}

function formatChannelMessage(payload: NotifyPayload): string | null {
  if (payload.type === "new_product") {
    return [
      "✨ *قطعة جديدة الآن في المزاد — OnlyOne*",
      "",
      `🏷️ *${escapeMarkdown(payload.productName || "قطعة حصرية")}*`,
      `💰 السعر الابتدائي: *${Number(payload.price || 0).toLocaleString("en-US")} ج.م*`,
      payload.description ? `📝 ${escapeMarkdown(payload.description.slice(0, 220))}` : null,
      "",
      "⏳ نسخة واحدة 1/1 — السعر بقرارك!",
    ]
      .filter((line) => line !== null)
      .join("\n");
  }

  if (payload.type === "bid") {
    return [
      "🔥 *تحديث سعر المزاد الآن!*",
      "",
      `🏷️ القطعة: *${escapeMarkdown(payload.productName || "—")}*`,
      `📈 أعلى مزايدة حالية: *${Number(payload.amount || 0).toLocaleString("en-US")} ج.م*`,
      "",
      "⚡ هل تزايد الآن وتقتنص القطعة؟",
    ].join("\n");
  }

  return null;
}

async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  text: string,
  productUrl?: string
) {
  const replyMarkup = productUrl
    ? { inline_keyboard: [[{ text: "🔨 زايد الآن", url: productUrl }]] }
    : undefined;

  const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "Markdown",
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    }),
  });
  const json = await res.json();
  return { ok: res.ok, json };
}

async function sendTelegramPhoto(
  botToken: string,
  chatId: string,
  photoUrl: string,
  caption: string,
  productUrl?: string
) {
  const replyMarkup = productUrl
    ? { inline_keyboard: [[{ text: "🔨 زايد الآن", url: productUrl }]] }
    : undefined;

  const res = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      photo: photoUrl,
      caption,
      parse_mode: "Markdown",
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    }),
  });
  const json = await res.json();
  return { ok: res.ok, json };
}

export default {
  async fetch(req: Request): Promise<Response> {
    if (req.method === "OPTIONS") {
      return new Response("ok", { headers: corsHeaders });
    }

    try {
      const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
      const chatId = Deno.env.get("TELEGRAM_CHAT_ID");
      const channelId = Deno.env.get("TELEGRAM_CHANNEL_ID");

      if (!botToken || (!chatId && !channelId)) {
        return new Response(
          JSON.stringify({ ok: false, error: "Missing TELEGRAM_BOT_TOKEN or target chat/channel secret" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const payload = (await req.json()) as NotifyPayload;
      const results: Record<string, unknown> = {};
      let anyOk = false;

      if (chatId) {
        const text = formatTelegramMessage(payload);
        const adminRes = await sendTelegramMessage(botToken, chatId, text, payload.productUrl);
        results.admin = adminRes.json;
        if (adminRes.ok) anyOk = true;
      }

      const channelText = formatChannelMessage(payload);
      if (channelId && channelText) {
        let channelRes;
        if (
          payload.type === "new_product" &&
          payload.imageUrl &&
          /^https?:\/\//i.test(payload.imageUrl)
        ) {
          channelRes = await sendTelegramPhoto(
            botToken,
            channelId,
            payload.imageUrl,
            channelText,
            payload.productUrl
          );
          if (!channelRes.ok) {
            channelRes = await sendTelegramMessage(botToken, channelId, channelText, payload.productUrl);
          }
        } else {
          channelRes = await sendTelegramMessage(botToken, channelId, channelText, payload.productUrl);
        }
        results.channel = channelRes.json;
        if (channelRes.ok) anyOk = true;
      }

      return new Response(JSON.stringify({ ok: anyOk, results }), {
        status: anyOk ? 200 : 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ ok: false, error: err instanceof Error ? err.message : "Unknown error" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  },
};
