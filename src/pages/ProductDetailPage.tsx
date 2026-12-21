import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Bell, ChevronDown, Gavel, Heart, Package, Share2, Users } from "lucide-react";
import { StoreNavigation } from "@/components/store/StoreNavigation";
import { StoreFooter } from "@/components/store/StoreFooter";
import { BidderAuthModal } from "@/components/store/BidderAuthModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useToast } from "@/hooks/use-toast";
import { useAuctionCountdown } from "@/hooks/useAuctionCountdown";
import { fetchProductById, fetchSimilarProducts } from "@/services/catalogService";
import { AuctionMeta, BidRecord, fetchAuctionMeta, fetchProductBids, placeBid, saveAuctionMeta } from "@/services/auctionService";
import {
  getVerifiedBidder,
  recordBidderInterest,
  setBidderNotificationsEnabled,
  VerifiedBidder,
} from "@/services/bidderService";
import {
  getNotificationPermission,
  registerNotificationServiceWorker,
  requestAuctionNotificationPermission,
  sendAuctionNotification,
} from "@/services/notificationService";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { notifyTelegram } from "@/services/telegramNotifyService";
import { AuctionProduct, ProductCard, shareAuctionProduct, SoldStampOverlay } from "@/components/store/ProductCard";

interface ProductDetail extends AuctionProduct {
  category_id: string | null;
  categories?: { name_ar: string } | null;
}

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return "الآن";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `منذ ${mins} دقيقة`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `منذ ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `منذ ${days} يوم`;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { toast } = useToast();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [similar, setSimilar] = useState<AuctionProduct[]>([]);
  const [auctionMeta, setAuctionMeta] = useState<AuctionMeta>({ endAt: null, minBidStep: 50 });
  const [bids, setBids] = useState<BidRecord[]>([]);
  const [bidAmount, setBidAmount] = useState<string>("");
  const [verifiedBidder, setVerifiedBidder] = useState<VerifiedBidder | null>(() => getVerifiedBidder());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [notifPermission, setNotifPermission] = useState(() => getNotificationPermission());
  const [selectedImage, setSelectedImage] = useState(0);
  const [descOpen, setDescOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const countdown = useAuctionCountdown(auctionMeta.endAt);

  useEffect(() => {
    if (!id) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    setLoading(true);
    setSelectedImage(0);

    Promise.all([fetchProductById(id), fetchAuctionMeta(id), fetchProductBids(id)])
      .then(async ([prodData, meta, bidList]) => {
        const typedProd = prodData as ProductDetail | null;
        setProduct(typedProd);
        setAuctionMeta(meta);
        setBids(bidList);

        if (typedProd) {
          const highest = bidList.length > 0 ? Math.max(...bidList.map((b) => b.amount), typedProd.price) : typedProd.price;
          const step = meta.minBidStep || 50;
          setBidAmount(String(highest + step));

          if (typedProd.category_id) {
            const sim = await fetchSimilarProducts(typedProd.category_id, typedProd.id, 3);
            setSimilar(sim as AuctionProduct[]);
          }
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    registerNotificationServiceWorker();
  }, []);

  useEffect(() => {
    if (!id || !isSupabaseConfigured) return;

    const channel = supabase
      .channel(`realtime-bids-${id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "bids",
          filter: `product_id=eq.${id}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            product_id: string;
            user_id?: string | null;
            bidder_name: string;
            amount: number;
            created_at: string;
          };
          const incoming: BidRecord = {
            id: row.id,
            productId: row.product_id,
            bidderName: row.bidder_name,
            amount: Number(row.amount),
            createdAt: row.created_at,
          };

          setBids((prev) => {
            if (prev.some((b) => b.id === incoming.id)) return prev;
            const next = [incoming, ...prev].sort((a, b) => b.amount - a.amount);
            const highest = Math.max(...next.map((b) => b.amount));
            setBidAmount(String(highest + (auctionMeta.minBidStep || 50)));
            return next;
          });

          // Sync auction meta in case anti-sniping extended the end time
          fetchAuctionMeta(id).then(setAuctionMeta);

          const myId = user?.id || getVerifiedBidder()?.id;
          if (row.user_id !== myId && getNotificationPermission() === "granted") {
            sendAuctionNotification({
              title: `مزايدة جديدة على ${product?.name_ar || "القطعة"}`,
              body: `وصل السعر الآن إلى ${Number(row.amount).toLocaleString("en-US")} ج.م — زايد الآن!`,
              url: `/products/${id}`,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, user?.id, product?.name_ar, auctionMeta.minBidStep]);

  const currentHighest = useMemo(() => {
    if (!product) return 0;
    if (bids.length === 0) return product.price;
    return Math.max(product.price, ...bids.map((b) => b.amount));
  }, [product, bids]);

  const minStep = auctionMeta.minBidStep || 50;
  const minNextBid = bids.length > 0 ? currentHighest + minStep : currentHighest;
  const quickIncrements = [minStep, minStep * 2, minStep * 5];
  const isSold = Boolean(auctionMeta.isSold) || (product ? product.stock === 0 : false) || (countdown.isExpired && bids.length > 0);
  const isAuctionClosed = isSold || countdown.isExpired;

  const handleQuickIncrement = (inc: number) => {
    setBidAmount(String(currentHighest + inc));
  };

  const submitBidWithIdentity = async (activeBidder: VerifiedBidder | null) => {
    if (!product || isAuctionClosed) return;

    const numericBid = Number(bidAmount);
    if (!Number.isFinite(numericBid) || numericBid < minNextBid) {
      toast({
        title: "قيمة المزايدة غير صالحة",
        description: `الحد الأدنى للمزايدة التالية هو ${minNextBid.toLocaleString("en-US")} ج.م`,
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const displayName =
        activeBidder?.fullName || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "مزايد";
      const created = await placeBid({
        productId: product.id,
        userId: user?.id || activeBidder?.id,
        bidderName: displayName,
        amount: numericBid,
      });

      if (activeBidder) {
        recordBidderInterest({
          bidderId: activeBidder.id,
          fullName: activeBidder.fullName,
          whatsappPhone: activeBidder.whatsappPhone,
          productId: product.id,
          productName: product.name_ar,
          categoryName: product.categories?.name_ar,
          amount: numericBid,
          createdAt: created.createdAt,
        });
      }

      void notifyTelegram({
        type: "bid",
        fullName: displayName,
        whatsappPhone: activeBidder?.whatsappPhone,
        productId: product.id,
        productName: product.name_ar,
        productUrl: `${window.location.origin}/products/${product.id}`,
        amount: numericBid,
      });

      const updatedBids = [created, ...bids].sort((a, b) => b.amount - a.amount);
      setBids(updatedBids);
      setBidAmount(String(numericBid + minStep));

      // Anti-sniping rule: if bid placed in the last 60 seconds, extend auction by 5 minutes
      let extendedFiveMinutes = false;
      if (auctionMeta.endAt) {
        const remainingMs = new Date(auctionMeta.endAt).getTime() - Date.now();
        if (remainingMs > 0 && remainingMs <= 60 * 1000) {
          const extendedEndAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
          const updatedMeta: AuctionMeta = { ...auctionMeta, endAt: extendedEndAt };
          await saveAuctionMeta(product.id, updatedMeta);
          setAuctionMeta(updatedMeta);
          extendedFiveMinutes = true;
        }
      }

      toast({
        title: extendedFiveMinutes ? "تم تسجيل المزايدة وتمديد الوقت 5 دقائق!" : "تم تسجيل مزايدتك بنجاح!",
        description: extendedFiveMinutes
          ? `أعلى مزايدة الآن ${numericBid.toLocaleString("en-US")} ج.م — تم تمديد المزاد 5 دقائق إضافية للعدالة.`
          : `أنت الآن صاحب أعلى مزايدة بقيمة ${numericBid.toLocaleString("en-US")} ج.م`,
      });

      if (notifPermission === "granted") {
        sendAuctionNotification({
          title: `مزايدة جديدة على ${product.name_ar}`,
          body: `تم تسجيل مزايدة بقيمة ${numericBid.toLocaleString("en-US")} ج.م — تابع المزاد الآن.`,
          url: `/products/${product.id}`,
        });
      }
    } catch {
      toast({
        title: "تعذر تسجيل المزايدة",
        description: "حدث خطأ أثناء إرسال المزايدة، حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || isAuctionClosed) return;

    const currentBidder = getVerifiedBidder();
    if (!currentBidder && !user) {
      setAuthModalOpen(true);
      return;
    }

    await submitBidWithIdentity(currentBidder);
  };

  const handleEnableNotifications = async () => {
    const granted = await requestAuctionNotificationPermission();
    setNotifPermission(getNotificationPermission());
    setBidderNotificationsEnabled(granted);
    toast({
      title: granted ? "تم تفعيل إشعارات المزايدة!" : "لم يتم السماح بالإشعارات",
      description: granted
        ? "سيصلك تنبيه فوري مجاناً إذا زايد شخص آخر بسعر أعلى."
        : "يمكنك السماح بالإشعارات من إعدادات المتصفح.",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <StoreNavigation />
        <div className="container mx-auto flex-1 px-4 py-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Skeleton className="aspect-[4/3] rounded-2xl lg:col-span-7" />
            <Skeleton className="h-96 rounded-2xl lg:col-span-5" />
          </div>
        </div>
        <StoreFooter />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <StoreNavigation />
        <div className="flex flex-1 flex-col items-center justify-center py-24 text-center">
          <Package className="mb-4 h-16 w-16 opacity-20" />
          <h2 className="mb-2 text-xl font-bold">القطعة غير موجودة</h2>
          <Button onClick={() => navigate("/")} className="bg-primary text-white">
            العودة للمزادات
          </Button>
        </div>
        <StoreFooter />
      </div>
    );
  }

  const images = product.images?.length ? product.images : [];
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <StoreNavigation />

      <main className="container mx-auto flex-1 px-4 py-6 pb-14">
        {/* Top Breadcrumb + Wishlist */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-1 font-bold text-foreground hover:text-primary"
            >
              <ArrowRight className="h-4 w-4" />
              العودة إلى المزادات
            </button>
            {product.categories?.name_ar && (
              <>
                <span>/</span>
                <span>{product.categories.name_ar}</span>
              </>
            )}
            <span>/</span>
            <span className="line-clamp-1 text-foreground/80">{product.name_ar}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void shareAuctionProduct(product, () =>
                  toast({ title: "تم نسخ رابط القطعة للمشاركة!" })
                )
              }
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              title="مشاركة القطعة"
              aria-label="مشاركة القطعة"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (!user) {
                  toast({ title: "سجل دخولك أولاً", description: "سجل دخولك لحفظ القطعة في المفضلة" });
                  return;
                }
                toggleWishlist(product.id);
              }}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                wishlisted
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-white text-muted-foreground hover:border-primary hover:text-primary"
              }`}
              title="المفضلة"
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Right Column: Gallery + Description */}
          <div className="space-y-5 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-border bg-white p-3 shadow-xs">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                {images[selectedImage] ? (
                  <img
                    src={images[selectedImage]}
                    alt={product.name_ar}
                    className={`h-full w-full object-cover ${isSold ? "grayscale-[25%]" : ""}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <Package className="h-16 w-16 opacity-25" />
                  </div>
                )}

                {isSold && <SoldStampOverlay size="lg" />}

                {/* Live Countdown or SOLD Badge */}
                <div
                  className={`absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${
                    isSold
                      ? "border border-amber-400/70 bg-neutral-950/90 text-amber-300"
                      : countdown.isExpired
                        ? "bg-neutral-700/90 text-white"
                        : "bg-primary text-white"
                  }`}
                >
                  {isSold ? (
                    <>
                      <Gavel className="h-3.5 w-3.5 text-amber-400" />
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

                {/* 1/1 Badge */}
                <div className="absolute left-3 top-3 z-20 rounded-full bg-neutral-900/90 px-3 py-1 text-xs font-bold text-white shadow-sm">
                  قطعة واحدة 1/1
                </div>
              </div>

              {images.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedImage(i)}
                      className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                        selectedImage === i ? "border-primary shadow-xs" : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Collapsible Piece Description Card */}
            <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
              <button
                type="button"
                onClick={() => setDescOpen((prev) => !prev)}
                className="flex w-full items-center justify-between gap-2 p-5 text-right transition-colors hover:bg-muted/30"
              >
                <h2 className="text-lg font-extrabold text-foreground">وصف القطعة</h2>
                <ChevronDown
                  className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${
                    descOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>
              {descOpen && (
                <div className="border-t border-border px-5 pb-5 pt-4">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {product.description_ar || "لا يوجد وصف إضافي لهذه القطعة."}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Left Column: Bidding Panel & Live Bid History */}
          <div className="space-y-5 lg:col-span-5">
            {/* Bidding Box */}
            <form onSubmit={handlePlaceBid} className="rounded-2xl border border-border bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-primary">
                  {auctionMeta.durationLabel || "مزاد مباشر 1/1"}
                </span>
                <span className="font-mono text-muted-foreground">
                  رقم القطعة #{product.id.slice(0, 6).toUpperCase()}
                </span>
              </div>

              <h1 className="mt-2 text-xl font-extrabold leading-snug text-foreground sm:text-2xl">
                {product.name_ar}
              </h1>

              {/* Current Highest Bid Box */}
              <div
                className="mt-4 flex items-center justify-between gap-3 rounded-xl border p-4"
                style={{
                  background: "hsl(var(--warm-50))",
                  borderColor: "hsl(var(--warm-100))",
                }}
              >
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {isSold ? "سعر البيع النهائي:" : bids.length > 0 ? "أعلى مزايدة حالياً:" : "السعر المبدئي (الافتتاحي):"}
                  </p>
                  <p className="mt-0.5 text-2xl font-extrabold text-foreground tabular-nums">
                    {currentHighest.toLocaleString("en-US")} ج.م
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-bold text-foreground shadow-2xs">
                  <Users className="h-3.5 w-3.5 text-primary" />
                  <span>{bids.length} مزايد</span>
                </div>
              </div>

              {/* Quick Bid Increments */}
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-muted-foreground">اختر قيمة المزايدة السريعة:</p>
                <div className="grid grid-cols-3 gap-2">
                  {quickIncrements.map((inc) => {
                    const target = currentHighest + inc;
                    const isSelected = Number(bidAmount) === target;
                    return (
                      <button
                        key={inc}
                        type="button"
                        disabled={isAuctionClosed}
                        onClick={() => handleQuickIncrement(inc)}
                        className={`rounded-xl border px-2 py-2 text-xs font-bold transition-all ${
                          isSelected
                            ? "border-amber-400 bg-amber-50 text-amber-900 shadow-2xs"
                            : "border-border bg-white text-foreground hover:border-primary/40"
                        }`}
                      >
                        + {inc.toLocaleString("en-US")} ج.م
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Bid Input */}
              <div className="mt-3 space-y-2.5">
                {verifiedBidder ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
                    <span className="font-bold text-emerald-800">
                      موثق: {verifiedBidder.fullName}
                    </span>
                    <span className="font-mono text-[11px] text-emerald-700" dir="ltr">
                      +{verifiedBidder.whatsappPhone}
                    </span>
                  </div>
                ) : !user ? (
                  <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs">
                    <span className="font-semibold text-amber-900">مطلوب توثيق الواتساب قبل المزايدة</span>
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      className="font-bold text-primary underline"
                    >
                      توثيق الآن
                    </button>
                  </div>
                ) : null}

                <div className="relative">
                  <Input
                    type="number"
                    min={minNextBid}
                    step={1}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="h-11 rounded-xl pl-14 text-base font-extrabold tabular-nums"
                    disabled={isAuctionClosed}
                  />
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                    ج.م
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isAuctionClosed || submitting}
                className={`mt-3.5 h-11 w-full gap-2 rounded-xl text-sm font-bold shadow-sm disabled:opacity-80 ${
                  isSold
                    ? "border border-amber-400/70 bg-neutral-950 text-amber-300"
                    : "bg-primary text-white hover:bg-primary/90"
                }`}
              >
                <Gavel className={`h-4 w-4 ${isSold ? "text-amber-400" : ""}`} />
                {isSold
                  ? "تم البيع بالمزاد (SOLD)"
                  : countdown.isExpired
                    ? "انتهى وقت المزاد"
                    : submitting
                      ? "جاري تسجيل المزايدة..."
                      : `تأكيد المزايدة — ${Number(bidAmount || 0).toLocaleString("en-US")} ج.م`}
              </Button>

              <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
                الحد الأدنى للمزايدة التالية {minNextBid.toLocaleString("en-US")} ج.م • المزايدة في الدقيقة الأخيرة تمدد الوقت 5 دقائق
              </p>

              {notifPermission !== "granted" && notifPermission !== "unsupported" && !isAuctionClosed && (
                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <Bell className="h-3.5 w-3.5 text-primary" />
                  تفعيل إشعارات المتصفح المجانية عند كسر سعرك
                </button>
              )}
            </form>

            {/* Live Bid History Card */}
            <div className="rounded-2xl border border-border bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-foreground">سجل المزايدات المباشر</h2>
                <span className="text-xs font-bold text-primary">تحديث فوري</span>
              </div>

              {bids.length === 0 ? (
                <p className="rounded-xl bg-muted/50 py-6 text-center text-xs text-muted-foreground">
                  لا توجد مزايدات بعد — كن أول من يزايد بالسعر الافتتاحي!
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {bids.slice(0, 8).map((bid, idx) => (
                    <div key={bid.id} className="flex items-center justify-between py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                            idx === 0 ? "bg-amber-100 text-amber-900" : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {bid.bidderName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-foreground">{bid.bidderName}</p>
                          <p className="text-[11px] text-muted-foreground">{formatRelativeTime(bid.createdAt)}</p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-foreground tabular-nums">
                        {bid.amount.toLocaleString("en-US")} ج.م
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Similar Auctions */}
        {similar.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-xl font-extrabold text-foreground">مزادات مشابهة</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <StoreFooter />

      <BidderAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onVerified={(bidder) => {
          setVerifiedBidder(bidder);
          setNotifPermission(getNotificationPermission());
          submitBidWithIdentity(bidder);
        }}
      />
    </div>
  );
}
