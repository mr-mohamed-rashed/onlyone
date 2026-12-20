import { useNavigate } from "react-router-dom";
import { Gavel, Package, Share2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuctionCountdown } from "@/hooks/useAuctionCountdown";

export async function shareAuctionProduct(product: { id: string; name_ar: string }, onCopied?: () => void) {
  const url = `${window.location.origin}/products/${product.id}`;
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({
        title: `OnlyOne | ${product.name_ar}`,
        text: `شاهد هذه القطعة على منصة OnlyOne وشارك في المزاد:`,
        url,
      });
      return;
    } catch {
      // User cancelled or share failed; fall back to clipboard copy if not aborted
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    onCopied?.();
  } catch {
    // Ignore clipboard restriction
  }
}

export interface AuctionProduct {
  id: string;
  name_ar: string;
  description_ar: string | null;
  price: number;
  original_price: number | null;
  images: string[];
  stock: number;
  is_featured: boolean;
  category_id?: string | null;
}

function GoldenGavelSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="goldHead" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="35%" stopColor="#F59E0B" />
          <stop offset="70%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <linearGradient id="goldHandle" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="45%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id="goldBase" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="35%" stopColor="#FBBF24" />
          <stop offset="65%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Sound Block / Base on Bottom-Left */}
      <ellipse cx="44" cy="102" rx="34" ry="10" fill="#78350F" />
      <rect x="10" y="92" width="68" height="10" rx="5" fill="url(#goldBase)" />
      <ellipse cx="44" cy="92" rx="34" ry="9" fill="url(#goldHead)" stroke="#FEF9C3" strokeWidth="1" />
      <ellipse cx="44" cy="91" rx="24" ry="5.5" fill="#B45309" opacity="0.45" />

      {/* Handle extending from head (left) to right + SOLD locked above the handle */}
      <g transform="rotate(11 55 56)">
        <text
          x="112"
          y="42"
          textAnchor="middle"
          fill="#FDE047"
          stroke="#78350F"
          strokeWidth="1.2"
          paintOrder="stroke"
          fontSize="24"
          fontWeight="900"
          letterSpacing="4"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          SOLD
        </text>
        <path
          d="M54 50 L158 53 C165 53 168 56 168 59 C168 62 165 65 158 65 L54 62 Z"
          fill="url(#goldHandle)"
          stroke="#FEF08A"
          strokeWidth="0.9"
        />
        <ellipse cx="164" cy="59" rx="6" ry="7.5" fill="url(#goldHead)" stroke="#FEF9C3" strokeWidth="0.8" />
        <rect x="68" y="50" width="5" height="12.5" rx="2" fill="#FEF08A" opacity="0.7" />
      </g>

      {/* Gavel Head on Left, tilted to strike down-left */}
      <g transform="rotate(20 44 52)">
        {/* Top cap */}
        <ellipse cx="44" cy="22" rx="18" ry="6.5" fill="url(#goldHead)" stroke="#FEF9C3" strokeWidth="1" />
        {/* Main barrel */}
        <rect x="26" y="22" width="36" height="54" rx="4" fill="url(#goldHead)" stroke="#FEF08A" strokeWidth="0.8" />
        {/* Center decorative rings */}
        <rect x="23" y="34" width="42" height="5" rx="2.5" fill="#FEF08A" />
        <rect x="23" y="59" width="42" height="5" rx="2.5" fill="#FEF08A" />
        {/* Bottom striking face */}
        <ellipse cx="44" cy="76" rx="18" ry="6.5" fill="#B45309" stroke="#FDE047" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function SoldStampOverlay({ size = "md" }: { size?: "md" | "lg" }) {
  const isLg = size === "lg";
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/45 backdrop-blur-[1.5px]">
      <div className="relative overflow-visible">
        {/* Balanced Golden Gavel + SOLD breaking out of the box */}
        <div
          className={`pointer-events-none absolute z-20 ${
            isLg ? "-top-14 -left-8" : "-top-10 -left-5"
          }`}
        >
          <GoldenGavelSvg
            className={`drop-shadow-[0_6px_18px_rgba(251,191,36,0.8)] ${
              isLg ? "h-32 w-48" : "h-24 w-36"
            }`}
          />
        </div>

        {/* Horizontal Stamp Box */}
        <div
          className={`relative z-10 flex flex-col items-center justify-end rounded-2xl border-2 border-amber-400/90 bg-neutral-950/90 shadow-[0_8px_30px_rgba(245,158,11,0.35)] ${
            isLg ? "min-w-[240px] px-8 pb-3.5 pt-14" : "min-w-[185px] px-6 pb-2.5 pt-10"
          }`}
        >
          {/* Arabic text aligned straight with the bottom box line */}
          <span className={`relative z-30 w-full text-center font-bold text-amber-100 ${isLg ? "text-sm" : "text-xs"}`}>
            تم البيع بالمزاد
          </span>
        </div>
      </div>
    </div>
  );
}

interface ProductCardProps {
  product: AuctionProduct;
  auctionEndAt?: string | null;
  highestBid?: number | null;
  bidCount?: number;
  isSold?: boolean;
}

export function ProductCard({ product, auctionEndAt, highestBid, bidCount = 0, isSold: isSoldFlag = false }: ProductCardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const countdown = useAuctionCountdown(auctionEndAt);

  const image = product.images?.[0] || "";
  const displayPrice = highestBid && highestBid > product.price ? highestBid : product.price;
  const isSold = isSoldFlag || product.stock === 0 || (countdown.isExpired && bidCount > 0);

  return (
    <div
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
      onClick={() => navigate(`/products/${product.id}`)}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image ? (
          <img
            src={image}
            alt={product.name_ar}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              isSold ? "grayscale-[25%]" : ""
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <Package className="h-12 w-12 opacity-30" />
          </div>
        )}

        {isSold && <SoldStampOverlay size="md" />}

        {/* Top-right: Live countdown or SOLD badge */}
        <div
          className={`absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${
            isSold
              ? "border border-amber-400/70 bg-neutral-950/90 text-amber-300"
              : countdown.isExpired
                ? "bg-neutral-700/90 text-white"
                : "bg-primary text-white"
          }`}
        >
          {isSold ? (
            <>
              <Gavel className="h-3 w-3 text-amber-400" />
              <span>تم البيع • SOLD</span>
            </>
          ) : (
            <>
              {!countdown.isExpired && <span className="h-2 w-2 animate-pulse rounded-full bg-white" />}
              <span className="tabular-nums">
                {countdown.hasTimer
                  ? countdown.isExpired
                    ? "انتهى المزاد"
                    : `مباشر • ينتهي خلال ${countdown.formatted}`
                  : "مباشر • مزاد مفتوح"}
              </span>
            </>
          )}
        </div>

        {/* Top-left: 1/1 Unique piece badge */}
        <div className="absolute left-2.5 top-2.5 z-20 rounded-full bg-neutral-900/90 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
          قطعة واحدة 1/1
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 min-h-[2.75rem] text-right text-sm font-extrabold leading-snug text-foreground sm:text-base">
          {product.name_ar}
        </h3>

        {/* Cream / Gold Bid Info Box */}
        <div
          className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5"
          style={{
            background: "hsl(var(--warm-50))",
            borderColor: "hsl(var(--warm-100))",
          }}
        >
          <div className="text-right">
            <p className="text-[11px] font-medium text-muted-foreground">
              {isSold ? "سعر البيع النهائي:" : bidCount > 0 ? "أعلى مزايدة حالياً:" : "السعر الافتتاحي:"}
            </p>
            <p className="text-lg font-extrabold text-foreground tabular-nums">
              {displayPrice.toLocaleString("en-US")} ج.م
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-white px-2.5 py-1 text-[11px] font-semibold text-foreground/80 shadow-2xs">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{bidCount} مزايد</span>
          </div>
        </div>

        <div className="mt-auto flex items-center gap-2">
          <Button
            size="sm"
            variant={isSold ? "outline" : "default"}
            className={`h-10 flex-1 gap-1.5 rounded-xl text-sm font-bold shadow-xs ${
              isSold
                ? "border-amber-400/60 bg-neutral-950 text-amber-300 hover:bg-neutral-900"
                : "bg-primary text-white hover:bg-primary/90"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${product.id}`);
            }}
          >
            {isSold ? (
              <>
                <Gavel className="h-4 w-4 text-amber-400" />
                <span>تم البيع • عرض التفاصيل</span>
              </>
            ) : countdown.isExpired ? (
              "عرض النتيجة"
            ) : (
              "زايد الآن"
            )}
          </Button>

          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="مشاركة القطعة"
            title="مشاركة القطعة"
            className="h-10 w-10 flex-shrink-0 rounded-xl border-border bg-white text-foreground hover:border-primary/40 hover:text-primary"
            onClick={(e) => {
              e.stopPropagation();
              void shareAuctionProduct(product, () =>
                toast({ title: "تم نسخ رابط القطعة للمشاركة!" })
              );
            }}
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
