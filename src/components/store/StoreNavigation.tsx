import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Search, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [bidderModalOpen, setBidderModalOpen] = useState(false);
  const [verifiedBidder, setVerifiedBidder] = useState<VerifiedBidder | null>(() => getVerifiedBidder());
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const syncBidder = () => setVerifiedBidder(getVerifiedBidder());
    window.addEventListener("onlyone-bidder-changed", syncBidder);
    return () => window.removeEventListener("onlyone-bidder-changed", syncBidder);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const t = window.setTimeout(() => searchInputRef.current?.focus(), 120);
      return () => window.clearTimeout(t);
    }
  }, [searchOpen]);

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

  const handleCloseSearch = () => {
    setSearchOpen(false);
    if (!currentSearch.trim()) return;
    handleSearchInput("");
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container mx-auto px-4">
          {/* Top bar */}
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

            {/* Actions + Collapsible Search Drawer Button */}
            <div className="flex flex-shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="بحث"
                onClick={() => setSearchOpen((prev) => !prev)}
                className={`h-9 w-9 rounded-full border-border transition-colors sm:h-10 sm:w-10 ${
                  searchOpen
                    ? "border-primary bg-primary/10 text-primary"
                    : "bg-white text-foreground hover:border-primary/40 hover:text-primary"
                }`}
              >
                {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </Button>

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
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-emerald-900">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="max-w-[90px] truncate sm:max-w-[120px]">{verifiedBidder.fullName}</span>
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
                  className="h-9 flex-shrink-0 gap-1.5 whitespace-nowrap rounded-full border-border bg-white px-3 text-xs font-semibold text-foreground hover:border-primary/40 hover:bg-primary/5 sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
                  onClick={() => setBidderModalOpen(true)}
                >
                  <User className="h-3.5 w-3.5 text-primary sm:h-4 sm:w-4" />
                  <span>تسجيل الدخول</span>
                </Button>
              )}
            </div>
          </div>

          {/* Mini Search Drawer (slides open/closed smoothly) */}
          <div
            className={`grid transition-all duration-300 ease-out ${
              searchOpen ? "grid-rows-[1fr] pb-3 opacity-100" : "grid-rows-[0fr] pb-0 opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <form onSubmit={handleSearchSubmit} className="mx-auto max-w-xl">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-muted-foreground" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={currentSearch}
                    onChange={(e) => handleSearchInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") handleCloseSearch();
                    }}
                    placeholder="ابحث عن ساعة، جاكيت، أو قطعة أصلية..."
                    className="h-10 w-full rounded-full border border-border bg-muted/60 pr-10 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                  {currentSearch && (
                    <button
                      type="button"
                      onClick={() => handleSearchInput("")}
                      aria-label="مسح البحث"
                      className="absolute left-3 rounded-full p-1 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </form>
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
    </>
  );
}
