import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PROMO_BANNERS = [
  {
    src: "/banner-1.jpg",
    alt: "شاهد القطعة، زايد بقرارك، امتلك النسخة الوحيدة",
  },
  {
    src: "/banner-2.jpg",
    alt: "السعر بقرارك.. والقطعة من نصيبك!",
  },
  {
    src: "/banner-3.jpg",
    alt: "الفائز واحد.. والقطعة واحدة!",
  },
];

interface ProductsPromoCarouselProps {
  onBannerClick?: () => void;
}

export function ProductsPromoCarousel({ onBannerClick }: ProductsPromoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROMO_BANNERS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + PROMO_BANNERS.length) % PROMO_BANNERS.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % PROMO_BANNERS.length);

  return (
    <div className="container mx-auto px-4 pt-5">
      <div
        className="group relative overflow-hidden rounded-2xl border border-amber-400/30 bg-red-950 shadow-[0_12px_34px_rgba(127,29,29,0.22)]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Aspect-ratio container so all 3 banners fit crisply on mobile & desktop */}
        <div
          className="relative aspect-[16/6] min-h-[150px] w-full cursor-pointer overflow-hidden sm:aspect-[21/6] sm:min-h-[210px] lg:min-h-[240px]"
          onClick={onBannerClick}
        >
          {PROMO_BANNERS.map((banner, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={banner.src}
                className={`absolute inset-0 transition-all duration-700 ease-out ${
                  isActive
                    ? "z-10 scale-100 opacity-100"
                    : "pointer-events-none z-0 scale-105 opacity-0"
                }`}
              >
                <img
                  src={banner.src}
                  alt={banner.alt}
                  className={`h-full w-full object-cover object-center transition-transform duration-[4500ms] ease-linear ${
                    isActive ? "scale-[1.03]" : "scale-100"
                  }`}
                />
              </div>
            );
          })}

          {/* Golden Promo Light Sweep */}
          <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
            <div className="animate-banner-shimmer h-full w-1/3 bg-gradient-to-r from-transparent via-amber-200/15 to-transparent" />
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          aria-label="العرض السابق"
          className="absolute right-3 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-black/70 group-hover:opacity-100 sm:h-9 sm:w-9"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          aria-label="العرض التالي"
          className="absolute left-3 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-black/70 group-hover:opacity-100 sm:h-9 sm:w-9"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        {/* Bottom Progress Indicator Dots */}
        <div className="absolute bottom-2.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 backdrop-blur-sm">
          {PROMO_BANNERS.map((banner, idx) => (
            <button
              key={banner.src}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(idx);
              }}
              aria-label={`عرض ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex ? "w-6 bg-amber-400" : "w-1.5 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
