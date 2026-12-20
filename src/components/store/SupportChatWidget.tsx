import { useEffect, useRef, useState } from "react";
import { Headphones, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { extractWhatsappDigits } from "@/services/bidderService";
import { notifyTelegram } from "@/services/telegramNotifyService";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  time: string;
}

const FAQ_ANSWERS: { label: string; answer: string }[] = [
  {
    label: "كيف أشارك في المزاد؟",
    answer:
      "اختر القطعة التي تريدها ثم اضغط 'زايد الآن'، وثّق حسابك بالاسم والبريد الإلكتروني ورقم الواتساب، وبعدها يمكنك وضع مزايدتك فوراً.",
  },
  {
    label: "ما قاعدة التمديد 5 دقائق؟",
    answer:
      "لضمان العدالة ومنع القنص في الثواني الأخيرة، إذا تم وضع مزايدة خلال آخر 60 ثانية يتمدد المزاد تلقائياً 5 دقائق إضافية.",
  },
  {
    label: "كيف يتم الشحن والاستبدال؟",
    answer:
      "عند فوزك بالمزاد نتواصل معك على رقم الواتساب لتأكيد العنوان والشحن المؤمّن، مع ضمان حق الاستبدال والاسترجاع حسب السياسة المعلنة.",
  },
];

function nowTime() {
  return new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
}

export function SupportChatDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { footerWhatsappUrl } = useSiteSettings();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "أهلاً بك في الدعم الفني لمنصة OnlyOne 👋 كيف يمكننا مساعدتك اليوم؟",
      time: nowTime(),
    },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  if (!open) return null;

  const sendUserMessage = (text: string, presetReply?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
      time: nowTime(),
    };

    const replyText =
      presetReply ||
      "تم استلام رسالتك بنجاح! سيتواصل معك فريق الدعم الفني في أقرب وقت، ويمكنك أيضاً مراجعة الأسئلة السريعة بالأعلى.";

    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      text: replyText,
      time: nowTime(),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");

    if (!presetReply) {
      void notifyTelegram({ type: "support", message: trimmed });
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-2xl border border-border bg-white shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between bg-primary px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
            <Headphones className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-extrabold leading-tight">الدعم الفني المباشر</p>
            <p className="text-[11px] text-white/80">OnlyOne • نرد عليك في أسرع وقت</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق الشات"
          className="rounded-full p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick FAQ Chips */}
      <div className="flex flex-wrap gap-1.5 border-b border-border bg-muted/40 px-3 py-2">
        {FAQ_ANSWERS.map((faq) => (
          <button
            key={faq.label}
            type="button"
            onClick={() => sendUserMessage(faq.label, faq.answer)}
            className="rounded-full border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            {faq.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="max-h-64 space-y-2.5 overflow-y-auto p-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === "user" ? "items-start" : "items-end"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-primary text-white"
                  : "border border-border bg-muted/50 text-foreground"
              }`}
            >
              {msg.text}
            </div>
            <span className="mt-0.5 px-1 text-[10px] text-muted-foreground">{msg.time}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Direct Live Support Button (Distinct Color) */}
      <div className="border-t border-border bg-muted/30 px-3 pt-2.5 pb-1">
        <a
          href={`https://wa.me/${extractWhatsappDigits(footerWhatsappUrl)}?text=${encodeURIComponent(
            "مرحباً فريق الدعم الفني في OnlyOne، أحتاج إلى مساعدة بخصوص:"
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#20bd5a]"
        >
          <MessageCircle className="h-4 w-4" />
          التحدث مع الدعم الفني
        </a>
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendUserMessage(input);
        }}
        className="flex items-center gap-2 border-t border-border bg-white p-2.5"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب استفسارك هنا..."
          className="h-9 flex-1 rounded-full text-xs"
        />
        <Button type="submit" size="icon" className="h-9 w-9 flex-shrink-0 rounded-full bg-primary text-white hover:bg-primary/90">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
