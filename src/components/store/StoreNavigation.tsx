import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Download, LogOut, Pencil, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { clearVerifiedBidder, getVerifiedBidder, VerifiedBidder } from "@/services/bidderService";
import { BidderAuthModal } from "./BidderAuthModal";
import { BidderProfileModal } from "./BidderProfileModal";
import { UserDrawer } from "./UserDrawer";

export function StoreNavigation() {
  const { user, signOut } = useAuth();
  const { storeName, storeLogoUrl } = useSiteSettings();
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [bidderModalOpen, setBidderModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [verifiedBidder, setVerifiedBidder] = useState<VerifiedBidder | null>(() => getVerifiedBidder());
  const navigate = useNavigate();

  useEffect(() => {
    const syncBidder = () => setVerifiedBidder(getVerifiedBidder());
    window.addEventListener("onlyone-bidder-changed", syncBidder);
    return () => window.removeEventListener("onlyone-bidder-changed", syncBidder);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-2 sm:h-20 sm:gap-4">
            {/* Brand / Logo */}
            <Link to="/" className="flex min-w-0 flex-shrink items-center gap-2 sm:gap-3">
              <img
                src={storeLogoUrl && storeLogoUrl !== "/onlyone-logo.jpg" ? storeLogoUrl : "/onlyone-logo.png"}
                alt={storeName || "OnlyOne"}
                className="h-10 w-10 flex-shrink-0 object-contain sm:h-14 sm:w-14"
              />
              <div className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  <span className="text-primary">Only</span>
                  <span style={{ color: "hsl(var(--warm-500))" }}>One</span>
                </span>
                <span className="truncate text-[10px] font-bold text-muted-foreground sm:text-xs">أونلي ون • قطعة واحدة 1/1</span>
              </div>
            </Link>

            {/* Actions */}
            <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 flex-shrink-0 rounded-full border-border bg-white text-foreground hover:border-primary/40 hover:text-primary sm:h-10 sm:w-10"
                title="تحميل التطبيق"
                onClick={() => navigate("/app")}
              >
                <Download className="h-4 w-4" />
              </Button>
              {verifiedBidder ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(true)}
                    title="تعديل الاسم وصورة البروفايل"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 py-1 pl-2.5 pr-1.5 text-xs font-bold text-emerald-900 transition hover:border-emerald-300 hover:bg-emerald-100/80"
                  >
                    {verifiedBidder.avatarUrl ? (
                      <img
                        src={verifiedBidder.avatarUrl}
                        alt={verifiedBidder.fullName}
                        className="h-6 w-6 rounded-full object-cover ring-1 ring-emerald-400"
                      />
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                        <User className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <span className="max-w-[90px] truncate sm:max-w-[130px]">{verifiedBidder.fullName}</span>
                    <Pencil className="h-3 w-3 text-emerald-700/70" />
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                    title="تسجيل الخروج"
                    onClick={() => {
                      clearVerifiedBidder();
                      if (user) void signOut();
                    }}
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              ) : user ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="relative gap-2 rounded-full border-border bg-white px-4 font-semibold text-foreground hover:bg-muted"
                  onClick={() => setUserDrawerOpen(true)}
                >
                  <User className="h-4 w-4 text-primary" />
                  <span className="hidden sm:inline">حسابي</span>
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 flex-shrink-0 gap-1.5 whitespace-nowrap rounded-full border-border bg-white px-3 text-xs font-semibold text-foreground hover:border-primary/40 hover:bg-primary/5 sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
                  onClick={() => setBidderModalOpen(true)}
                >
                  <User className="h-3.5 w-3.5 text-primary sm:h-4 sm:w-4" />
                  <span>تسجيل الدخول</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <UserDrawer open={userDrawerOpen} onClose={() => setUserDrawerOpen(false)} />
      <BidderAuthModal
        open={bidderModalOpen}
        onClose={() => setBidderModalOpen(false)}
        onVerified={(bidder) => setVerifiedBidder(bidder)}
      />
      <BidderProfileModal
        open={profileModalOpen}
        bidder={verifiedBidder}
        onClose={() => setProfileModalOpen(false)}
        onUpdated={(bidder) => setVerifiedBidder(bidder)}
      />
    </>
  );
}
