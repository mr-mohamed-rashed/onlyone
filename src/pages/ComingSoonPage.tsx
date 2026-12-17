import { useNavigate } from "react-router-dom";
import { ArrowRight, Bell, Globe, ShieldCheck, Smartphone, TabletSmartphone, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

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
            نعمل حالياً على إطلاق تطبيقنا المخصص للهواتف الذكية لتجربة مزادات أسرع وأسهل في كل وقت.
          </p>
        </div>

        {/* Generic Platform Cards (no third-party trademarks) */}
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-neutral-950 px-5 py-3.5 text-right text-white shadow-sm">
            <Smartphone className="h-6 w-6 flex-shrink-0 text-amber-300" />
            <div>
              <p className="text-[10px] text-white/65">قريباً لهواتف</p>
              <p className="text-sm font-extrabold">آيفون (iOS)</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-neutral-950 px-5 py-3.5 text-right text-white shadow-sm">
            <TabletSmartphone className="h-6 w-6 flex-shrink-0 text-emerald-400" />
            <div>
              <p className="text-[10px] text-white/65">قريباً لهواتف</p>
              <p className="text-sm font-extrabold">أندرويد (Android)</p>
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
