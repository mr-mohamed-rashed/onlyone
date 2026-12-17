import { Link } from "react-router-dom";
import { Mail, MapPin } from "lucide-react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { FacebookIcon, SocialLinks, WhatsAppIcon } from "@/components/store/SocialLinks";

export function StoreFooter() {
  const {
    storeName,
    storeLogoUrl,
    footerDescription,
    footerWhatsappUrl,
    footerFacebookUrl,
    footerInstagramUrl,
    footerTiktokUrl,
    footerEmail,
    footerAddress,
  } = useSiteSettings();

  const socialUrls = {
    whatsapp: footerWhatsappUrl,
    tiktok: footerTiktokUrl,
    instagram: footerInstagramUrl,
    facebook: footerFacebookUrl,
  };

  return (
    <footer className="mt-12 border-t border-border bg-white">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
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

          <div>
            <h3 className="mb-3 font-semibold text-foreground">تواصل معنا</h3>
            <div className="mb-4">
              <SocialLinks urls={socialUrls} titlePrefix={storeName} showAll />
            </div>
            <ul className="space-y-3">
              {footerWhatsappUrl && (
                <li>
                  <a
                    href={footerWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"
                  >
                    <WhatsAppIcon className="h-4 w-4 flex-shrink-0 text-[#25D366]" />
                    واتساب
                  </a>
                </li>
              )}
              {footerFacebookUrl && (
                <li>
                  <a
                    href={footerFacebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"
                  >
                    <FacebookIcon className="h-4 w-4 flex-shrink-0 text-[#1877F2]" />
                    صفحة الفيسبوك
                  </a>
                </li>
              )}
              {footerEmail && (
                <li>
                  <a href={`mailto:${footerEmail}`} className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary">
                    <Mail className="h-4 w-4 flex-shrink-0 text-[#EA4335]" />
                    {footerEmail}
                  </a>
                </li>
              )}
              {footerAddress && (
                <li className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  {footerAddress}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} OnlyOne — جميع القطع موثقة بأصالة 1/1.
        </div>
      </div>
    </footer>
  );
}
