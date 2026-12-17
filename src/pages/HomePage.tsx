import { useEffect, useMemo, useRef, useState } from "react";
import { Gavel } from "lucide-react";
import { StoreNavigation } from "@/components/store/StoreNavigation";
import { DurationFilter, StoreHero } from "@/components/store/StoreHero";
import { AuctionProduct, ProductCard } from "@/components/store/ProductCard";
import { StoreFooter } from "@/components/store/StoreFooter";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchActiveCategories, fetchActiveProducts } from "@/services/catalogService";
import { AuctionMeta, fetchAllAuctionMeta, fetchBidSummaries } from "@/services/auctionService";

interface Category {
  id: string;
  name_ar: string;
  slug: string;
}

export default function HomePage() {
  const [products, setProducts] = useState<AuctionProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [durationFilter, setDurationFilter] = useState<DurationFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [auctionMetaMap, setAuctionMetaMap] = useState<Record<string, AuctionMeta>>({});
  const [bidSummaryMap, setBidSummaryMap] = useState<Record<string, { highestBid: number | null; bidCount: number }>>({});
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([fetchActiveProducts(), fetchActiveCategories(), fetchAllAuctionMeta()])
      .then(async ([prods, cats, metaMap]) => {
        const typedProducts = prods as AuctionProduct[];
        setProducts(typedProducts);
        setCategories(cats as Category[]);
        setAuctionMetaMap(metaMap);

        const ids = typedProducts.map((p) => p.id);
        const summaries = await fetchBidSummaries(ids);
        setBidSummaryMap(summaries);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = selectedCategoryId === "all" || product.category_id === selectedCategoryId;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name_ar.toLowerCase().includes(q) ||
        (product.description_ar || "").toLowerCase().includes(q);

      let matchesDuration = true;
      if (durationFilter !== "all") {
        const meta = auctionMetaMap[product.id];
        if (!meta?.endAt) {
          matchesDuration = false;
        } else {
          const remainingHours = (new Date(meta.endAt).getTime() - Date.now()) / 3600000;
          if (durationFilter === "4h") {
            matchesDuration = remainingHours > 0 && remainingHours <= 6;
          } else if (durationFilter === "24h") {
            matchesDuration = remainingHours > 6 && remainingHours <= 30;
          }
        }
      }

      return matchesCategory && matchesSearch && matchesDuration;
    });
  }, [products, selectedCategoryId, searchQuery, durationFilter, auctionMetaMap]);

  const scrollToAuctions = () => {
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-background">
      <StoreNavigation />

      <main className="w-full flex-1">
        <StoreHero
          onExploreClick={scrollToAuctions}
          durationFilter={durationFilter}
          onDurationFilter={setDurationFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Category Pills + Live Auctions Grid */}
        <section ref={gridRef} className="container mx-auto px-4 py-6 pb-14">
          {/* Category Filter Pills */}
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                selectedCategoryId === "all"
                  ? "bg-primary text-white shadow-xs"
                  : "border border-border bg-white text-foreground/80 hover:border-primary/40 hover:text-primary"
              }`}
            >
              الكل
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                  selectedCategoryId === cat.id
                    ? "bg-primary text-white shadow-xs"
                    : "border border-border bg-white text-foreground/80 hover:border-primary/40 hover:text-primary"
                }`}
              >
                {cat.name_ar}
              </button>
            ))}
          </div>

          {/* Auctions Grid: 1 col mobile, 2 cols tablet, 3 cols laptop/desktop */}
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3 rounded-2xl border border-border bg-white p-4">
                  <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-14 w-full rounded-xl" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white py-16 text-center">
              <Gavel className="mb-3 h-12 w-12 text-muted-foreground/40" />
              <p className="text-base font-bold text-foreground">لا توجد مزادات نشطة حالياً</p>
              <p className="mt-1 text-sm text-muted-foreground">
                يمكنك إضافة قطع المزاد وتحديد وقت الانتهاء والسعر الافتتاحي من لوحة التحكم.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const meta = auctionMetaMap[product.id];
                const bidSummary = bidSummaryMap[product.id];
                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    auctionEndAt={meta?.endAt}
                    highestBid={bidSummary?.highestBid}
                    bidCount={bidSummary?.bidCount ?? 0}
                    isSold={meta?.isSold}
                  />
                );
              })}
            </div>
          )}
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}
