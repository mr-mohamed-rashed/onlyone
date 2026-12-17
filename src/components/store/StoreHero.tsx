import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, Gavel, Search, ShieldCheck, Sparkles, Truck, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { fetchActiveProducts, fetchProductStripImages } from "@/services/catalogService";
import { fetchAllAuctionMeta, fetchBidSummaries } from "@/services/auctionService";
import { AuctionProduct } from "@/components/store/ProductCard";
import { FeaturedAuctionSlider, SliderAuctionItem } from "@/components/store/FeaturedAuctionSlider";

const PLACEHOLDER_COLORS = [
  "hsl(var(--primary-100))",
  "hsl(var(--primary-300))",
  "hsl(var(--primary-50))",
  "hsl(var(--primary-100))",
  "hsl(var(--primary-300))",
  "hsl(var(--primary-50))",
  "hsl(var(--primary-100))",
  "hsl(var(--primary-300))",
];

function repeatToFill<T>(items: T[], minItems = 36) {
  if (items.length === 0) return items;
  const repeated: T[] = [];
  while (repeated.length < minItems) repeated.push(...items);
  return repeated.slice(0, minItems);
}

export type DurationFilter = "all" | "4h" | "24h";

interface StoreHeroProps {
  onExploreClick?: () => void;
  durationFilter?: DurationFilter;
  onDurationFilter?: (filter: DurationFilter) => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function StoreHero({
  onExploreClick,
  durationFilter = "all",
  onDurationFilter,
  searchQuery = "",
  onSearchChange,
}: StoreHeroProps) {
  const navigate = useNavigate();
  const { heroTitle, heroSubtitle } = useSiteSettings();
  const [productImages, setProductImages] = useState<{ src: string; name: string; id: string; price: number }[] | null>(null);
  const [bidSummaryMap, setBidSummaryMap] = useState<Record<string, { highestBid: number | null; bidCount: number }>>({});
  const [sliderItems, setSliderItems] = useState<SliderAuctionItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      const t = window.setTimeout(() => searchInputRef.current?.focus(), 100);
      return () => window.clearTimeout(t);
    }
  }, [searchOpen]);

  useEffect(() => {
    Promise.all([fetchProductStripImages(20), fetchActiveProducts(), fetchAllAuctionMeta()]).then(
      async ([images, activeProds, metaMap]) => {
        setProductImages(images);

        const typedProds = activeProds as AuctionProduct[];
        const allIds = Array.from(new Set([...images.map((i) => i.id), ...typedProds.map((p) => p.id)]));
        const summaries = allIds.length > 0 ? await fetchBidSummaries(allIds) : {};
        setBidSummaryMap(summaries);

        const activeAuctions = typedProds
          .filter((p) => {
            const meta = metaMap[p.id];
            const isSold = Boolean(meta?.isSold) || p.stock === 0;
            return !isSold;
          })
          .sort((a, b) => Number(b.is_featured) - Number(a.is_featured))
          .slice(0, 3)
          .map((p) => {
            const meta = metaMap[p.id];
            const highest = summaries[p.id]?.highestBid;
            return {
              product: p,
              endAt: meta?.endAt || null,
              currentPrice: highest && highest > p.price ? highest : p.price,
            };
          });

        setSliderItems(activeAuctions);
      }
    );
  }, []);

  const stripItems = productImages && productImages.length > 0 ? repeatToFill(productImages) : null;
  const placeholderItems = repeatToFill(PLACEHOLDER_COLORS, 36);

  const features = [
    { icon: ShieldCheck, label: "بدون هامش ربح" },
    { icon: Sparkles, label: "السعر بقرارك" },
    { icon: Truck, label: "توصيل مؤمّن" },
    { icon: Gavel, label: "مزايدة شفافة" },
  ];

  const handleStartBidding = () => {
    if (onExploreClick) {
      onExploreClick();
    } else {
      navigate("/products");
    }
  };

  const handleDurationClick = (target: "4h" | "24h") => {
    if (onDurationFilter) {
      onDurationFilter(durationFilter === target ? "all" : target);
      onExploreClick?.();
    } else {
      navigate("/products");
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-l from-amber-50/40 via-white to-rose-50/30">
      {/* Floating Search Trigger outside App Bar (takes zero vertical space) */}
      {onSearchChange && (
        <div className="container relative mx-auto px-4">
          {!searchOpen ? (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث"
              className="absolute left-4 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-primary/40 hover:text-primary"
            >
              <Search className="h-4 w-4" />
            </button>
          ) : (
            <div className="absolute left-4 top-3 z-30 flex w-[calc(100%-2rem)] max-w-sm items-center">
              <div className="relative flex w-full items-center">
                <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setSearchOpen(false);
                      onSearchChange("");
                    }
                  }}
                  placeholder="ابحث عن قطعة أصلية..."
                  className="h-9 w-full rounded-full border border-primary/40 bg-white pr-9 pl-9 text-xs text-foreground shadow-md placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    onSearchChange("");
                  }}
                  aria-label="إغلاق البحث"
                  className="absolute left-2.5 rounded-full p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="container relative z-10 mx-auto px-4 py-5 md:py-7">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Right: Title & Auction Intro */}
          <div className="text-right lg:col-span-7">
            <h1 className="pl-11 text-2xl font-extrabold tracking-tight text-foreground sm:pl-0 sm:text-3xl md:text-4xl">
              {heroTitle || "قطعة واحدة فقط.. فرصة واحدة"}
            </h1>

            <p className="mt-3 max-w-xl whitespace-pre-line text-sm leading-loose text-muted-foreground sm:text-base">
              {heroSubtitle ||
                "قطع مختارة بنسخة واحدة — المزايدة متاحة لفترة محدودة.\nمقتنيات استثنائية — زايد الآن قبل انتهاء الوقت."}
            </p>

            {/* Updated CTAs & Auction Trust Badges */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Button
                size="sm"
                className="h-10 gap-1.5 rounded-full bg-primary px-5 text-sm font-bold text-white shadow-sm hover:bg-primary/90"
                onClick={handleStartBidding}
              >
                ابدأ المزايدة الآن
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-10 rounded-full border-border bg-white px-5 text-sm font-semibold text-foreground hover:bg-muted"
                onClick={() => navigate("/products")}
              >
                عرض المزادات
              </Button>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {features.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-[11px] font-semibold text-foreground/80"
                >
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Left: Featured Auction Hero Slider + Quick Duration Filter Buttons */}
          <div className="w-full lg:col-span-5">
            <FeaturedAuctionSlider items={sliderItems} />

            {/* 2 Quick Filter Cards neatly aligned below the slider */}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleDurationClick("4h")}
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-right shadow-xs transition-all ${
                  durationFilter === "4h"
                    ? "border-amber-500 ring-2 ring-amber-400/30"
                    : "hover:border-amber-300"
                }`}
                style={{
                  background: "hsl(var(--warm-50))",
                  borderColor: durationFilter === "4h" ? undefined : "hsl(var(--warm-100))",
                }}
              >
                <div
                  className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
                  style={{ background: "hsl(var(--warm-100))", color: "hsl(var(--warm-600))" }}
                >
                  <Zap className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-foreground">مزادات 4 ساعات</p>
                  <p className="truncate text-[11px] text-muted-foreground">إغلاق سريع اليوم</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDurationClick("24h")}
                className={`flex items-center gap-2.5 rounded-xl border bg-white px-3.5 py-2.5 text-right shadow-xs transition-all ${
                  durationFilter === "24h"
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-foreground">مزادات 24 ساعة</p>
                  <p className="truncate text-[11px] text-muted-foreground">مقتنيات مختارة</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Strip Row */}
      <div className="hero-strip-wrapper w-full overflow-hidden border-t border-border/70 bg-muted/30 py-3.5">
        <div className="animate-hero-strip gap-3.5 px-3">
          {stripItems
            ? stripItems.map((item, idx) => {
                const highest = bidSummaryMap[item.id]?.highestBid;
                const currentPrice = highest && highest > item.price ? highest : item.price;
                return (
                  <button
                    key={`${item.id}-${idx}`}
                    type="button"
                    onClick={() => navigate(`/products/${item.id}`)}
                    title={item.name}
                    className="group relative h-[100px] w-[100px] flex-shrink-0 overflow-hidden rounded-xl border border-border bg-white shadow-xs transition-transform duration-200 hover:scale-105 sm:h-[120px] sm:w-[120px]"
                  >
                    <img src={item.src} alt={item.name} className="h-full w-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-black/60 px-2 py-1 backdrop-blur-[2px]">
                      <span
                        dir="rtl"
                        className="inline-flex items-center justify-center gap-1.5 truncate text-xs font-extrabold text-white sm:text-[13px]"
                      >
                        <span className="tabular-nums">{currentPrice.toLocaleString("en-US")}</span>
                        <span>ج.م</span>
                      </span>
                    </div>
                  </button>
                );
              })
            : placeholderItems.map((color, idx) => (
                <div
                  key={idx}
                  className="h-[100px] w-[100px] flex-shrink-0 rounded-xl border border-border/40 sm:h-[120px] sm:w-[120px]"
                  style={{ background: color }}
                />
              ))}
        </div>
      </div>
    </section>
  );
}
