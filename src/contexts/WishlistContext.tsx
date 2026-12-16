import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface WishlistContextType {
  wishlist: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlist: [],
  toggleWishlist: async () => {},
  isWishlisted: () => false,
  loading: false,
});

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Load wishlist when user changes
  useEffect(() => {
    if (!user) { setWishlist([]); return; }
    setLoading(true);
    supabase
      .from("wishlists")
      .select("product_id")
      .eq("user_id", user.id)
      .then(({ data }) => {
        setWishlist((data || []).map((r: { product_id: string }) => r.product_id));
        setLoading(false);
      });
  }, [user]);

  const toggleWishlist = async (productId: string) => {
    if (!user) return;
    const isIn = wishlist.includes(productId);
    if (isIn) {
      setWishlist(prev => prev.filter(id => id !== productId));
      await supabase.from("wishlists").delete()
        .eq("user_id", user.id).eq("product_id", productId);
    } else {
      setWishlist(prev => [...prev, productId]);
      await supabase.from("wishlists").insert({ user_id: user.id, product_id: productId });
    }
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isWishlisted, loading }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
