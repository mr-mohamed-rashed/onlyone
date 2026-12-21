import { useState } from "react";
import { Link } from "react-router-dom";
import { Headphones, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { SocialLinks } from "@/components/store/SocialLinks";
import { SupportChatDialog } from "@/components/store/SupportChatWidget";

export function StoreFooter() {
  const {
    storeName,
    storeLogoUrl,
    footerDescription,
    footerWhatsappUrl,
    footerFacebookUrl,
    footerInstagramUrl,
    footerTiktokUrl,
    footerYoutubeUrl,
    footerTelegramUrl,
  } = useSiteSettings();
  const [chatOpen, setChatOpen] = useState(false);

  const socialUrls = {
    whatsapp: footerWhatsappUrl,
    tiktok: footerTiktokUrl,
    instagram: footerInstagramUrl,
    facebook: footerFacebookUrl,
    youtube: footerYoutubeUrl,
    telegram: footerTelegramUrl,
  };

  return (
    <>
      <footer className="mt-12 border-t border-border bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Brand + Social Icons */}
            <div>
              <div className="mb-3 flex items-center gap-3">
                <img
                  src={storeLogoUrl && storeLogoUrl !== "/onlyone-logo.jpg" ? storeLogoUrl : "/onlyone-logo.png"}
                  alt={storeName || "OnlyOne"}
                  className="h-14 w-14 object-contain"
                />
                <div className="flex flex-col leading-tight">
                  <span className="text-2xl font-extrabold tracking-tight text-foreground">
                    <span className="text-primary">Only</span>
                    <span style={{ color: "hsl(var(--warm-500))" }}>One</span>
                  </span>
                  <span className="text-xs font-bold text-muted-foreground">أونلي ون • قطعة واحدة 1/1</span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{footerDescription}</p>
              <div className="mt-4">
                <SocialLinks urls={socialUrls} titlePrefix={storeName} showAll />
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="mb-3 font-semibold text-foreground">روابط سريعة</h3>
              <ul className="space-y-2">
                {[
                  { label: "المزادات المباشرة", to: "/" },
                  { label: "كل القطع", to: "/products" },
                  { label: "شروط الاستخدام", to: "/terms" },
                  { label: "سياسة الخصوصية", to: "/privacy" },
                  { label: "سياسة الاستبدال والاسترجاع", to: "/return-policy" },
                  { label: "سياسة الشحن", to: "/shipping-policy" },
                  { label: "تحميل التطبيق", to: "/app" },
                ].map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technical Support Chat (replaces Contact Us) */}
            <div>
              <h3 className="mb-3 font-semibold text-foreground">الدعم الفني</h3>
              <div
                className="rounded-2xl border p-4"
                style={{
                  background: "hsl(var(--warm-50))",
                  borderColor: "hsl(var(--warm-100))",
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Headphones className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-foreground">مساعدة فورية للمزايدين</p>
                    <p className="text-xs text-muted-foreground">اسأل عن المزاد، التوثيق، أو الشحن</p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setChatOpen(true)}
                  className="mt-3 h-9 w-full gap-2 rounded-xl bg-primary text-xs font-bold text-white shadow-xs hover:bg-primary/90"
                >
                  <MessageSquare className="h-4 w-4" />
                  ابدأ شات الدعم الفني
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} OnlyOne. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>

      <SupportChatDialog open={chatOpen} onClose={() => setChatOpen(false)} />
    </>
  );
}
