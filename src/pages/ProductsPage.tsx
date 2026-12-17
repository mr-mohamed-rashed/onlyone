import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Package, Search } from "lucide-react";
import { StoreNavigation } from "@/components/store/StoreNavigation";
import { ProductsPromoCarousel } from "@/components/store/ProductsPromoCarousel";
import { AuctionProduct, ProductCard } from "@/components/store/ProductCard";
import { StoreFooter } from "@/components/store/StoreFooter";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { fetchActiveCategories, fetchActiveProducts } from "@/services/catalogService";
import { AuctionMeta, fetchAllAuctionMeta, fetchBidSummaries } from "@/services/auctionService";

interface Product {
  id: string;
  name_ar: string;
  description_ar: string | null;
  price: number;
  original_price: number | null;
  images: string[];
  stock: number;
  is_featured: boolean;
}

interface Category {
  id: string;
  name_ar: string;
  slug: string;
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<AuctionProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [auctionMetaMap, setAuctionMetaMap] = useState<Record<string, AuctionMeta>>({});
  const [bidSummaryMap, setBidSummaryMap] = useState<Record<string, { highestBid: number | null; bidCount: number }>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const gridSectionRef = useRef<HTMLElement>(null);

  const activeCategory = searchParams.get("category") || "all";
  const activeCategoryId = activeCategory === "all" ? undefined : categories.find((cat) => cat.slug === activeCategory)?.id;

  useEffect(() => {
    Promise.all([fetchActiveCategories(), fetchAllAuctionMeta()]).then(([cats, meta]) => {
      setCategories(cats as Category[]);
      setAuctionMetaMap(meta);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchActiveProducts({ categoryId: activeCategoryId, search })
      .then(async (data) => {
        const typed = data as AuctionProduct[];
        setProducts(typed);
        const summaries = await fetchBidSummaries(typed.map((p) => p.id));
        setBidSummaryMap(summaries);
      })
      .finally(() => setLoading(false));
  }, [activeCategoryId, search]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <StoreNavigation />

      <ProductsPromoCarousel
        onBannerClick={() => gridSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
      />

      <main ref={gridSectionRef} className="container mx-auto flex-1 px-4 py-8">
        <div className="relative mb-6">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="ابحث عن منتج..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-9" />
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => setSearchParams({})}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
              activeCategory === "all" ? "text-white shadow-sm" : "border border-border bg-card hover:border-primary hover:text-primary"
            }`}
            style={activeCategory === "all" ? { background: "var(--gradient-accent)" } : {}}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSearchParams({ category: cat.slug })}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                activeCategory === cat.slug ? "text-white shadow-sm" : "border border-border bg-card hover:border-primary hover:text-primary"
              }`}
              style={activeCategory === cat.slug ? { background: "var(--gradient-accent)" } : {}}
            >
              {cat.name_ar}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">
            <Package className="mx-auto mb-4 h-16 w-16 opacity-20" />
            <p className="font-medium">لا توجد منتجات حاليا</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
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
      </main>
      <StoreFooter />
    </div>
  );
}
