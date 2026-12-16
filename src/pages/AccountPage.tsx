import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, LogOut, MapPin, Minus, Package, Phone, Plus, ShoppingCart, Trash2, User } from "lucide-react";
import { StoreNavigation } from "@/components/store/StoreNavigation";
import { StoreFooter } from "@/components/store/StoreFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useToast } from "@/hooks/use-toast";
import { fetchUserOrders, fetchWishlistProducts, updateProfile } from "@/services/accountService";

type Tab = "orders" | "cart" | "wishlist" | "profile";

interface Order {
  id: string;
  total: number;
  status: string;
  customer_name: string;
  created_at: string;
  order_items: { quantity: number; product_name: string }[];
}

interface WishlistProduct {
  id: string;
  name_ar: string;
  price: number;
  original_price: number | null;
  images: string[];
  stock: number;
}

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: "في الانتظار", className: "bg-yellow-100 text-yellow-800" },
  confirmed: { label: "مؤكد", className: "bg-blue-100 text-blue-800" },
  shipped: { label: "في الطريق", className: "bg-purple-100 text-purple-800" },
  delivered: { label: "تم التسليم", className: "bg-green-100 text-green-800" },
  cancelled: { label: "ملغي", className: "bg-red-100 text-red-800" },
};

export default function AccountPage() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { items, updateQuantity, removeItem, totalPrice } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [wishlistProducts, setWishlistProducts] = useState<WishlistProduct[]>([]);
  const [tab, setTab] = useState<Tab>("orders");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", address: "" });

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    if (profile) {
      setForm({ full_name: profile.full_name || "", phone: profile.phone || "", address: profile.address || "" });
    }

    fetchUserOrders(user.id)
      .then((data) => setOrders((data as Order[]) || []))
      .finally(() => setLoadingOrders(false));
  }, [user, profile, navigate]);

  useEffect(() => {
    if (tab !== "wishlist" || wishlist.length === 0) {
      setWishlistProducts([]);
      return;
    }

    fetchWishlistProducts(wishlist).then((data) => setWishlistProducts((data as WishlistProduct[]) || []));
  }, [tab, wishlist]);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      await updateProfile(user.id, form);
      toast({ title: "تم الحفظ" });
      refreshProfile();
    } catch {
      toast({ title: "خطأ في الحفظ", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const tabs: { key: Tab; label: string; icon: React.ElementType; count?: number }[] = [
    { key: "orders", label: "طلباتي", icon: Package },
    { key: "cart", label: "السلة", icon: ShoppingCart, count: items.length },
    { key: "wishlist", label: "المفضلة", icon: Heart, count: wishlist.length },
    { key: "profile", label: "بياناتي", icon: User },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <StoreNavigation />
      <main className="container mx-auto max-w-3xl flex-1 px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: "var(--gradient-accent)" }}>
              {profile?.full_name?.[0] || user.email?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <p className="font-bold">{profile?.full_name || "مستخدم"}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="gap-2 text-muted-foreground">
            <LogOut className="h-4 w-4" />
            خروج
          </Button>
        </div>

        <div className="mb-6 flex gap-1 overflow-x-auto border-b border-border">
          {tabs.map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 pb-3 text-sm font-medium transition-colors ${
                tab === key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {!!count && <span className="rounded-full px-1.5 py-0.5 text-xs font-bold text-white" style={{ background: "hsl(var(--accent))" }}>{count}</span>}
            </button>
          ))}
        </div>

        {tab === "orders" && (
          <div className="space-y-4">
            {loadingOrders ? (
              Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-24 rounded-xl" />)
            ) : orders.length === 0 ? (
              <EmptyState icon={Package} text="مفيش طلبات لحد دلوقتي" action="تسوق الآن" onAction={() => navigate("/products")} />
            ) : (
              orders.map((order) => {
                const status = statusMap[order.status] || statusMap.pending;
                return (
                  <div key={order.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="mb-3 flex items-start justify-between">
                      <div>
                        <p className="font-mono text-xs text-muted-foreground">#{order.id.slice(0, 8)}</p>
                        <p className="text-sm text-muted-foreground">{new Date(order.created_at).toLocaleDateString("ar-EG")}</p>
                      </div>
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${status.className}`}>{status.label}</span>
                    </div>
                    <div className="mb-2 text-sm text-muted-foreground">
                      {order.order_items?.slice(0, 2).map((item, index) => (
                        <span key={index}>
                          {item.product_name} ({item.quantity}){index < Math.min(order.order_items.length, 2) - 1 ? "، " : ""}
                        </span>
                      ))}
                      {order.order_items?.length > 2 && <span> وأكثر...</span>}
                    </div>
                    <p className="font-bold text-primary">{order.total.toLocaleString("ar-EG")} ج.م</p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "cart" && (
          <div>
            {items.length === 0 ? (
              <EmptyState icon={ShoppingCart} text="السلة فاضية" action="تسوق الآن" onAction={() => navigate("/products")} />
            ) : (
              <>
                <div className="mb-6 space-y-3">
                  {items.map((item) => (
                    <div key={item.product_id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                        {item.image ? <img src={item.image} alt={item.name_ar} className="h-full w-full object-cover" /> : <Package className="h-full w-full p-4 opacity-20" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 cursor-pointer text-sm font-medium" onClick={() => navigate(`/products/${item.product_id}`)}>
                          {item.name_ar}
                        </p>
                        <p className="text-sm font-bold text-primary">{item.price.toLocaleString("ar-EG")} ج.م</p>
                      </div>
                      <div className="flex flex-shrink-0 items-center gap-2">
                        <IconButton onClick={() => updateQuantity(item.product_id, item.quantity - 1)} icon={Minus} />
                        <span className="w-5 text-center text-sm font-bold">{item.quantity}</span>
                        <IconButton onClick={() => updateQuantity(item.product_id, item.quantity + 1)} icon={Plus} disabled={item.quantity >= item.stock} />
                        <IconButton onClick={() => removeItem(item.product_id)} icon={Trash2} danger />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-medium">الإجمالي</span>
                    <span className="text-xl font-extrabold text-primary">{totalPrice.toLocaleString("ar-EG")} ج.م</span>
                  </div>
                  <Button className="w-full" size="lg" style={{ background: "var(--gradient-accent)" }} onClick={() => navigate("/checkout")}>
                    إتمام الطلب
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {tab === "wishlist" && (
          <div>
            {wishlist.length === 0 ? (
              <EmptyState icon={Heart} text="المفضلة فاضية" action="استعرض المنتجات" onAction={() => navigate("/products")} />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {wishlistProducts.map((product) => (
                  <div key={product.id} className="overflow-hidden rounded-xl border border-border bg-card">
                    <div className="aspect-square cursor-pointer overflow-hidden bg-muted" onClick={() => navigate(`/products/${product.id}`)}>
                      {product.images?.[0] ? <img src={product.images[0]} alt={product.name_ar} className="h-full w-full object-cover transition-transform hover:scale-105" /> : <Package className="h-full w-full p-10 opacity-20" />}
                    </div>
                    <div className="p-3">
                      <p className="mb-1 line-clamp-2 text-sm font-medium">{product.name_ar}</p>
                      <p className="mb-2 text-sm font-bold text-primary">{product.price.toLocaleString("ar-EG")} ج.م</p>
                      <button onClick={() => toggleWishlist(product.id)} className="flex items-center gap-1.5 text-xs text-red-500 transition-colors hover:text-red-700">
                        <Heart className="h-3.5 w-3.5 fill-current" />
                        إزالة من المفضلة
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "profile" && (
          <form onSubmit={saveProfile} className="max-w-md space-y-5">
            <ProfileInput label="الاسم" icon={User} value={form.full_name} onChange={(value) => setForm((prev) => ({ ...prev, full_name: value }))} placeholder="اسمك" />
            <ProfileInput label="التليفون" icon={Phone} value={form.phone} onChange={(value) => setForm((prev) => ({ ...prev, phone: value }))} placeholder="01000000000" />
            <ProfileInput label="العنوان" icon={MapPin} value={form.address} onChange={(value) => setForm((prev) => ({ ...prev, address: value }))} placeholder="عنوانك" />
            <Button type="submit" disabled={saving} style={{ background: "var(--gradient-accent)" }}>
              {saving ? "جاري الحفظ..." : "حفظ البيانات"}
            </Button>
          </form>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}

function EmptyState({ icon: Icon, text, action, onAction }: { icon: React.ElementType; text: string; action: string; onAction: () => void }) {
  return (
    <div className="py-16 text-center text-muted-foreground">
      <Icon className="mx-auto mb-4 h-14 w-14 opacity-20" />
      <p>{text}</p>
      <Button className="mt-4" onClick={onAction}>
        {action}
      </Button>
    </div>
  );
}

function IconButton({ icon: Icon, onClick, disabled, danger }: { icon: React.ElementType; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-7 w-7 items-center justify-center rounded-full border border-border transition-colors disabled:opacity-40 ${
        danger ? "text-destructive hover:bg-destructive/10" : "hover:bg-muted"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

function ProfileInput({ label, icon: Icon, value, onChange, placeholder }: { label: string; icon: React.ElementType; value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="relative">
        <Icon className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="pr-9" />
      </div>
    </div>
  );
}
