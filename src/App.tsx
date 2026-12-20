import { useEffect, useMemo, useRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { SiteSettingsProvider } from "@/contexts/SiteSettingsContext";
import { StoreDocumentHead } from "@/components/store/StoreDocumentHead";
import { trackUniqueSessionVisit } from "@/services/telegramNotifyService";
import { routers } from "./router";

const queryClient = new QueryClient();

const App = () => {
  const router = useMemo(() => createBrowserRouter(routers), []);
  const lastPathRef = useRef(router.state.location.pathname);

  useEffect(() => {
    trackUniqueSessionVisit(window.location.pathname);

    const unsubscribe = router.subscribe((state) => {
      if (state.location.pathname !== lastPathRef.current) {
        lastPathRef.current = state.location.pathname;
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
    });
    return () => unsubscribe();
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      <SiteSettingsProvider>
        <StoreDocumentHead />
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <RouterProvider router={router} />
              </TooltipProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </SiteSettingsProvider>
    </QueryClientProvider>
  );
};

export default App;
