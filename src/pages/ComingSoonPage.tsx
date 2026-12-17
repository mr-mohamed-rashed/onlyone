import { useNavigate } from "react-router-dom";
import { ArrowRight, Bell, Globe, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

function GooglePlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.527.23-.998.61-1.335zm11.24 11.243l2.63 2.63-10.338 5.907a1.73 1.73 0 0 1-.614.212l8.322-8.749zm3.68-2.104l2.313 1.322c.876.5.876 1.45 0 1.95l-2.313 1.322-2.927-2.927 2.927-2.667zm-4.737-1.01L5.47 1.194c.21.03.42.099.614.21l10.338 5.908-2.63 2.631z" />
    </svg>
  );
}

export default function ComingSoonPage() {
  const navigate = useNavigate();
  const { storeLogoUrl } = useSiteSettings();

  const highlights = [
    { icon: Bell, title: "إشعارات لحظية", desc: "تنبيه فوري عند كسر سعرك أو قرب انتهاء المزاد" },
    { icon: Zap, title: "مزايدة بضغطة واحدة", desc: "سرعة فائقة في اللحظات الحاسمة للمزاد" },
    { icon: ShieldCheck, title: "حساب موثق وآمن", desc: "متابعة كل مزايداتك وطلباتك من مكان واحد" },
  ];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-rose-50/60 via-white to-amber-50/70 px-4 py-12 text-center">
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-6">
        {/* Brand Logo */}
        <div className="flex flex-col items-center gap-2">
          <img
            src={storeLogoUrl && storeLogoUrl !== "/onlyone-logo.jpg" ? storeLogoUrl : "/onlyone-logo.png"}
            alt="OnlyOne"
            className="h-20 w-20 object-contain drop-shadow-md"
          />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
            <Smartphone className="h-3.5 w-3.5" />
            Coming Soon • قريباً
          </span>
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-2.5">
          <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">
            تطبيق <span className="text-primary">Only</span>
            <span style={{ color: "hsl(var(--warm-500))" }}>One</span> في الطريق إليك
          </h1>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            نعمل حالياً على إطلاق تطبيقنا الرسمي لهواتف <strong>آيفون (iOS)</strong> و<strong>أندرويد (Android)</strong> لتجربة مزادات أسرع وأسهل في كل وقت.
          </p>
        </div>

        {/* Platform Badges: iPhone, Android, Web PWA */}
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-neutral-950 px-5 py-3.5 text-right text-white shadow-sm">
            <AppleIcon className="h-7 w-7 flex-shrink-0 text-white" />
            <div>
              <p className="text-[10px] text-white/65">قريباً على</p>
              <p className="text-sm font-extrabold">App Store (iPhone)</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-neutral-950 px-5 py-3.5 text-right text-white shadow-sm">
            <GooglePlayIcon className="h-6 w-6 flex-shrink-0 text-[#34A853]" />
            <div>
              <p className="text-[10px] text-white/65">قريباً على</p>
              <p className="text-sm font-extrabold">Google Play (Android)</p>
            </div>
          </div>

          <div
            className="flex items-center justify-center gap-3 rounded-2xl border px-5 py-3.5 text-right shadow-sm"
            style={{ background: "hsl(var(--warm-50))", borderColor: "hsl(var(--warm-100))" }}
          >
            <Globe className="h-6 w-6 flex-shrink-0 text-primary" />
            <div>
              <p className="text-[10px] text-muted-foreground">متاح الآن</p>
              <p className="text-sm font-extrabold text-foreground">نسخة الويب السريعة</p>
            </div>
          </div>
        </div>

        {/* App Feature Highlights */}
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          {highlights.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-border bg-white/90 p-4 text-right shadow-2xs">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-extrabold text-foreground">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>

        {/* Back to Auctions */}
        <Button
          size="lg"
          className="mt-2 gap-2 rounded-full bg-primary px-7 font-bold text-white shadow-sm hover:bg-primary/90"
          onClick={() => navigate("/")}
        >
          <ArrowRight className="h-4 w-4" />
          العودة للمزادات المباشرة
        </Button>
      </div>
    </div>
  );
}
