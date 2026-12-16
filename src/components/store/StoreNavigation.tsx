import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { clearVerifiedBidder, getVerifiedBidder, VerifiedBidder } from "@/services/bidderService";
import { BidderAuthModal } from "./BidderAuthModal";
import { UserDrawer } from "./UserDrawer";

interface StoreNavigationProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function StoreNavigation({ searchQuery, onSearchChange }: StoreNavigationProps) {
  const { user } = useAuth();
  const { storeName, storeLogoUrl } = useSiteSettings();
  const [localSearch, setLocalSearch] = useState(searchQuery ?? "");
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [bidderModalOpen, setBidderModalOpen] = useState(false);
  const [verifiedBidder, setVerifiedBidder] = useState<VerifiedBidder | null>(() => getVerifiedBidder());
  const navigate = useNavigate();

  useEffect(() => {
    const syncBidder = () => setVerifiedBidder(getVerifiedBidder());
    window.addEventListener("onlyone-bidder-changed", syncBidder);
    return () => window.removeEventListener("onlyone-bidder-changed", syncBidder);
  }, []);

  const currentSearch = searchQuery !== undefined ? searchQuery : localSearch;

  const handleSearchInput = (value: string) => {
    if (onSearchChange) {
      onSearchChange(value);
    } else {
      setLocalSearch(value);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSearchChange) {
      const q = currentSearch.trim();
      navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container mx-auto px-4">
          {/* Top bar */}
          <div className="flex h-20 items-center justify-between gap-4">
            {/* Brand / Logo */}
            <Link to="/" className="flex flex-shrink-0 items-center gap-3">
              <img
                src={storeLogoUrl && storeLogoUrl !== "/onlyone-logo.jpg" ? storeLogoUrl : "/onlyone-logo.png"}
                alt={storeName || "OnlyOne"}
                className="h-12 w-12 object-contain sm:h-14 sm:w-14"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  <span className="text-primary">Only</span>
                  <span style={{ color: "hsl(var(--warm-500))" }}>One</span>
                </span>
                <span className="text-[11px] font-bold text-muted-foreground sm:text-xs">أونلي ون • قطعة واحدة 1/1</span>
              </div>
            </Link>

            {/* Desktop Search */}
            <form onSubmit={handleSearchSubmit} className="hidden max-w-xl flex-1 md:block">
              <div className="relative">
                <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={currentSearch}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder="ابحث عن ساعة، جاكيت، أو قطعة أصلية بنسخة واحدة..."
                  className="h-10 w-full rounded-full border border-border bg-muted/60 pr-10 pl-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {user ? (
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
              ) : verifiedBidder ? (
                <div className="flex items-center gap-1.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/70 px-3.5 py-1.5 text-xs font-bold text-emerald-900">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="max-w-[110px] truncate">{verifiedBidder.fullName}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                    title="تسجيل الخروج"
                    onClick={() => clearVerifiedBidder()}
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-full border-border bg-white px-4 font-semibold text-foreground hover:border-primary/40 hover:bg-primary/5"
                  onClick={() => {
                    if (!isSupabaseConfigured) {
                      setBidderModalOpen(true);
                    } else {
                      navigate("/auth");
                    }
                  }}
                >
                  <User className="h-4 w-4 text-primary" />
                  <span>تسجيل الدخول</span>
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="pb-3 md:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={currentSearch}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="ابحث عن ساعة، جاكيت، أو أنتيكات..."
                className="h-9 w-full rounded-full border border-border bg-muted/60 pr-9 pl-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
              />
            </div>
          </form>
        </div>
      </header>

      <UserDrawer open={userDrawerOpen} onClose={() => setUserDrawerOpen(false)} />
      <BidderAuthModal
        open={bidderModalOpen}
        onClose={() => setBidderModalOpen(false)}
        onVerified={(bidder) => setVerifiedBidder(bidder)}
      />
    </>
  );
}
