import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Gavel } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuctionCountdown } from "@/hooks/useAuctionCountdown";
import { AuctionProduct } from "@/components/store/ProductCard";

export interface SliderAuctionItem {
  product: AuctionProduct;
  endAt: string | null;
  currentPrice: number;
}

function SlideCountdownBadge({ endAt }: { endAt: string | null }) {
  const countdown = useAuctionCountdown(endAt);

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-white shadow-md backdrop-blur-md ${
        countdown.isExpired ? "bg-neutral-800/80" : "bg-primary/90"
      }`}
    >
      {!countdown.isExpired && <span className="h-2 w-2 animate-pulse rounded-full bg-white" />}
      <span>مباشر الآن</span>
      {countdown.hasTimer && !countdown.isExpired && (
        <span className="border-r border-white/30 pr-1.5 font-mono tabular-nums">
          {countdown.formatted}
        </span>
      )}
    </div>
  );
}

const MAGNETIC_SHARDS = Array.from({ length: 14 }, (_, i) => {
  const row = i % 5;
  const col = Math.floor(i / 5);
  const top = 18 + row * 15 + ((i * 7) % 6);
  const left = 45 + col * 12 + ((i * 5) % 8);
  const tx = 110 + ((i * 23) % 100);
  const sy = (i % 2 === 0 ? 1 : -1) * (8 + ((i * 11) % 26));
  const size = 3 + (i % 4);
  const delay = 0.16 + (i % 5) * 0.035;
  const dur = 0.44 + (i % 3) * 0.07;
  const colors = ["#B91C1C", "#F59E0B", "#17113A", "#EA580C", "#FDE047"];
  return { top, left, tx, sy, size, delay, dur, color: colors[i % colors.length] };
});

function MagneticShardsOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-visible">
      {MAGNETIC_SHARDS.map((shard, idx) => (
        <span
          key={idx}
          className="animate-magnetic-shard absolute rounded-[1px]"
          style={
            {
              top: `${shard.top}%`,
              left: `${shard.left}%`,
              width: `${shard.size}px`,
              height: `${Math.max(2, shard.size - 1)}px`,
              backgroundColor: shard.color,
              "--tx": `${shard.tx}px`,
              "--sy": `${shard.sy}px`,
              "--delay": `${shard.delay}s`,
              "--dur": `${shard.dur}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

const HORIZONTAL_SLICES = Array.from({ length: 6 }, (_, i) => {
  const step = 100 / 6;
  const top = i * step;
  const bottom = 100 - (i + 1) * step;
  const order = [0, 2, 4, 1, 3, 5][i];
  const delay = order * 0.025;
  const dur = 0.56 + (i % 2) * 0.05;
  const tx = 165 + ((i * 27) % 65);
  const ty = (i % 2 === 0 ? -1 : 1) * (5 + (i % 3) * 4);
  const pull = -(12 + (i % 2) * 5);
  return { top, bottom, delay, dur, tx, ty, pull };
});

function SlicedDisintegrateImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center px-4 py-3">
      {HORIZONTAL_SLICES.map((slice, idx) => (
        <div
          key={idx}
          className="animate-slice-exit pointer-events-none absolute inset-0 flex items-center justify-center px-4 py-3"
          style={
            {
              clipPath: `inset(${slice.top}% 0 ${slice.bottom}% 0)`,
              "--tx": `${slice.tx}px`,
              "--ty": `${slice.ty}px`,
              "--pull": `${slice.pull}px`,
              "--delay": `${slice.delay}s`,
              "--dur": `${slice.dur}s`,
            } as React.CSSProperties
          }
        >
          <img src={src} alt={idx === 0 ? alt : ""} className="max-h-full max-w-full object-contain" />
        </div>
      ))}
      <MagneticShardsOverlay />
    </div>
  );
}

interface FeaturedAuctionSliderProps {
  items: SliderAuctionItem[];
}

export function FeaturedAuctionSlider({ items }: FeaturedAuctionSliderProps) {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const slides: SliderAuctionItem[] =
    items.length > 0
      ? items.slice(0, 3)
      : [
          {
            product: {
              id: "",
              name_ar: "قطعة أصلية 1/1 — قريباً",
              description_ar: null,
              price: 1500,
              original_price: null,
              images: ["/onlyone-logo.png"],
              stock: 1,
              is_featured: true,
            },
            endAt: null,
            currentPrice: 1500,
          },
        ];

  const safeIndex = activeIndex >= slides.length ? 0 : activeIndex;

  const transitionTo = (nextIdx: number) => {
    if (nextIdx === safeIndex || slides.length <= 1) return;
    setExitingIndex(safeIndex);
    setActiveIndex(nextIdx);
    window.setTimeout(() => {
      setExitingIndex((prev) => (prev === safeIndex ? null : prev));
    }, 800);
  };

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      transitionTo((safeIndex + 1) % slides.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused, safeIndex]);

  const current = slides[safeIndex];
  const isPlaceholder = !current.product.id;

  return (
    <div
      className="relative flex flex-col items-center py-1"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Floating Frameless Product Showcase (overflow-visible + soft edge fade, no hard box cut) */}
      <div className="relative h-56 w-full overflow-visible sm:h-64">
        {/* Top-right floating glassmorphic live + countdown pill */}
        <div className="absolute right-1 top-1 z-30">
          <SlideCountdownBadge endAt={current.endAt} />
        </div>

        {/* Top-left floating glassmorphic 1/1 pill */}
        <div className="absolute left-1 top-1 z-30 rounded-full bg-neutral-900/75 px-3 py-1 text-[11px] font-bold text-white shadow-md backdrop-blur-md">
          قطعة واحدة 1/1
        </div>

        {/* Deck of cards: exiting card sits ON TOP (z-20) and dissolves into magnetic shards toward the right */}
        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          const isExiting = idx === exitingIndex;
          if (!isActive && !isExiting) return null;

          const imgSrc = slide.product.images?.[0] || "/onlyone-logo.png";
          const slideIsPlaceholder = !slide.product.id;

          return (
            <div
              key={`${slide.product.id || idx}-${isActive ? "active" : "exit"}`}
              onClick={() => {
                if (!slideIsPlaceholder && isActive) {
                  navigate(`/products/${slide.product.id}`);
                }
              }}
              className={`absolute inset-0 flex items-center justify-center ${
                isExiting
                  ? "pointer-events-none z-20"
                  : "pointer-events-auto z-10 animate-auction-enter"
              } ${!slideIsPlaceholder && isActive ? "cursor-pointer" : ""}`}
            >
              {isExiting ? (
                <SlicedDisintegrateImage src={imgSrc} alt={slide.product.name_ar} />
              ) : (
                <div className="animate-hero-float relative flex h-full w-full items-center justify-center px-4 py-3">
                  <img
                    src={imgSrc}
                    alt={slide.product.name_ar}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_18px_26px_rgba(20,14,46,0.22)]"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Floating Glassmorphic Info & Action Pill */}
      <div className="relative z-20 -mt-2 flex w-full items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/75 px-4 py-2.5 shadow-[0_10px_28px_rgba(20,14,46,0.08)] backdrop-blur-md">
        <div className="min-w-0 flex-1 text-right">
          <h3
            className={`line-clamp-1 text-sm font-extrabold text-foreground ${
              !isPlaceholder ? "cursor-pointer hover:text-primary" : ""
            }`}
            onClick={() => {
              if (!isPlaceholder) navigate(`/products/${current.product.id}`);
            }}
          >
            {current.product.name_ar}
          </h3>
          <p dir="rtl" className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary sm:text-base">
            <span className="tabular-nums">{current.currentPrice.toLocaleString("en-US")}</span>
            <span>ج.م</span>
          </p>
        </div>

        <Button
          size="sm"
          disabled={isPlaceholder}
          onClick={() => {
            if (!isPlaceholder) navigate(`/products/${current.product.id}`);
          }}
          className="h-9 flex-shrink-0 gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-white shadow-sm hover:bg-primary/90"
        >
          <Gavel className="h-3.5 w-3.5" />
          زايد الآن
        </Button>
      </div>

      {/* Minimalist Progress Dots */}
      {slides.length > 1 && (
        <div className="mt-2.5 flex items-center justify-center gap-1.5">
          {slides.map((slide, idx) => (
            <button
              key={slide.product.id || idx}
              type="button"
              onClick={() => transitionTo(idx)}
              aria-label={`عرض المزاد ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === safeIndex ? "w-5 bg-primary" : "w-1.5 bg-foreground/20 hover:bg-primary/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
