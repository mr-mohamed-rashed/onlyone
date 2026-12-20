import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Bell, CheckCircle2, Download, Share, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function AppleLogoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

function AndroidLogoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.523 15.341a.792.792 0 1 1 0-1.584.792.792 0 0 1 0 1.584m-11.046 0a.792.792 0 1 1 0-1.584.792.792 0 0 1 0 1.584m11.405-6.02 1.997-3.46a.416.416 0 0 0-.152-.567.416.416 0 0 0-.568.152l-2.022 3.503C15.63 8.273 13.88 7.89 12 7.89s-3.63.383-5.137 1.059L4.841 5.446a.416.416 0 0 0-.568-.152.416.416 0 0 0-.152.567l1.997 3.46C2.688 11.185.343 14.658 0 18.76h24c-.343-4.102-2.688-7.575-6.118-9.439" />
    </svg>
  );
}

export default function ComingSoonPage() {
  const navigate = useNavigate();
  const { storeLogoUrl } = useSiteSettings();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [selectedGuide, setSelectedGuide] = useState<"ios" | "android" | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleAndroidInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setSelectedGuide((prev) => (prev === "android" ? null : "android"));
  };

  const handleIosInstall = () => {
    setSelectedGuide((prev) => (prev === "ios" ? null : "ios"));
  };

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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs font-bold text-primary">
            <Smartphone className="h-3.5 w-3.5" />
            تطبيق الويب السريع (PWA)
          </span>
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-2.5">
          <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">
            ثبّت تطبيق <span className="text-primary">Only</span>
            <span style={{ color: "hsl(var(--warm-500))" }}>One</span> على هاتفك الآن
          </h1>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            يعمل مباشرة كتطبيق ويب متكامل على هواتف <strong>آيفون</strong> و<strong>أندرويد</strong> بدون مساحة تخزين كبيرة وبدون انتظار.
          </p>
        </div>

        {installed && (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            تم تثبيت تطبيق OnlyOne على جهازك بنجاح!
          </div>
        )}

        {/* iOS & Android PWA Install Buttons */}
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleIosInstall}
            className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-neutral-950 px-5 py-4 text-right text-white shadow-sm transition-transform hover:scale-[1.01]"
          >
            <AppleLogoIcon className="h-7 w-7 flex-shrink-0 text-white" />
            <div className="flex-1">
              <p className="text-[11px] text-white/65">تثبيت على هواتف</p>
              <p className="text-sm font-extrabold">آيفون (Apple iOS)</p>
            </div>
            <Share className="h-4 w-4 text-amber-300" />
          </button>

          <button
            type="button"
            onClick={handleAndroidInstall}
            className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-neutral-950 px-5 py-4 text-right text-white shadow-sm transition-transform hover:scale-[1.01]"
          >
            <AndroidLogoIcon className="h-7 w-7 flex-shrink-0 text-[#3DDC84]" />
            <div className="flex-1">
              <p className="text-[11px] text-white/65">تثبيت مباشر على</p>
              <p className="text-sm font-extrabold">أندرويد (Android)</p>
            </div>
            <Download className="h-4 w-4 text-[#3DDC84]" />
          </button>
        </div>

        {/* Step-by-step Install Guide */}
        {selectedGuide === "ios" && (
          <div className="w-full rounded-2xl border border-border bg-white p-4 text-right shadow-xs">
            <h3 className="mb-2 text-sm font-extrabold text-foreground">طريقة التثبيت على آيفون (Safari):</h3>
            <ol className="space-y-1.5 text-xs text-muted-foreground">
              <li>1. افتح الموقع من متصفح <strong>Safari</strong>.</li>
              <li>2. اضغط على زر المشاركة (<strong>Share</strong>) في أسفل الشاشة.</li>
              <li>3. اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> ثم اضغط إضافة.</li>
            </ol>
          </div>
        )}

        {selectedGuide === "android" && (
          <div className="w-full rounded-2xl border border-border bg-white p-4 text-right shadow-xs">
            <h3 className="mb-2 text-sm font-extrabold text-foreground">طريقة التثبيت على أندرويد (Chrome):</h3>
            <ol className="space-y-1.5 text-xs text-muted-foreground">
              <li>1. افتح الموقع من متصفح <strong>Chrome</strong>.</li>
              <li>2. اضغط على القائمة (<strong>⋮</strong>) في أعلى المتصفح.</li>
              <li>3. اختر <strong>تثبيت التطبيق (Install app)</strong> أو <strong>الإضافة إلى الشاشة الرئيسية</strong>.</li>
            </ol>
          </div>
        )}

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

        {/* QR Code Card */}
        <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-border bg-white p-5 shadow-xs sm:flex-row sm:gap-5 sm:text-right">
          <img
            src="/onlyone-qr.png"
            alt="QR Code لفتح OnlyOne"
            className="h-28 w-28 rounded-xl border border-border bg-neutral-950 p-1.5 object-contain shadow-xs"
          />
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-foreground">افتح المنصة مباشرة من موبايلك</h3>
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              وجّه كاميرا الهاتف نحو الـ QR Code لفتح تطبيق الويب السريع OnlyOne فوراً بدون كتابة الرابط.
            </p>
          </div>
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
