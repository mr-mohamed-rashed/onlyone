import { useNavigate } from "react-router-dom";
import { ArrowRight, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

export default function ComingSoonPage() {
  const navigate = useNavigate();
  const { storeName, storeLogoUrl } = useSiteSettings();

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center"
      style={{ background: "var(--gradient-hero)" }}
    >
      <div className="pointer-events-none absolute inset-0 select-none overflow-hidden">
        {["♥", "♥", "♥", "♥", "♥", "♥", "♥", "♥"].map((heart, i) => (
          <span
            key={i}
            className="absolute font-bold text-white/10"
            style={{
              fontSize: `${20 + ((i * 11) % 40)}px`,
              top: `${5 + ((i * 13) % 88)}%`,
              left: `${3 + ((i * 17) % 92)}%`,
              transform: `rotate(${i * 47}deg)`,
            }}
          >
            {heart}
          </span>
        ))}
      </div>

      {storeLogoUrl && (
        <img
          src={storeLogoUrl}
          alt=""
          aria-hidden
          className="pointer-events-none absolute bottom-8 left-8 h-40 w-40 select-none rounded-full object-cover opacity-20"
        />
      )}

      <div className="relative z-10 flex max-w-md flex-col items-center gap-6">
        <div
          className="flex h-24 w-24 items-center justify-center rounded-3xl shadow-2xl"
          style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(12px)", border: "1.5px solid rgba(255,255,255,0.35)" }}
        >
          <Smartphone className="h-12 w-12 text-white" />
        </div>

        <div>
          <p className="mb-1 text-base font-medium uppercase tracking-widest text-white/70">Coming Soon</p>
          <h1 className="mb-3 text-5xl font-extrabold text-white">قريبا</h1>
          <p className="text-lg leading-relaxed text-white/80">
            تطبيق {storeName} قيد التطوير
            <br />
            هيكون في إيدك قريبا
          </p>
        </div>

        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-full bg-white/60"
              style={{ animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite` }}
            />
          ))}
        </div>

        <Button variant="ghost" className="mt-2 gap-2 text-white hover:bg-white/15" onClick={() => navigate("/")}>
          <ArrowRight className="h-4 w-4" />
          العودة للمتجر
        </Button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.15); }
        }
      `}</style>
    </div>
  );
}
