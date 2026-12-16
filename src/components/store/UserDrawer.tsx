import { useNavigate } from "react-router-dom";
import { ArrowLeft, LayoutDashboard, LogIn, Minus, Package, Plus, ShoppingCart, User, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";

interface UserDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function UserDrawer({ open, onClose }: UserDrawerProps) {
  const { user, profile } = useAuth();
  const { items, removeItem, updateQuantity, totalPrice, totalItems } = useCart();
  const navigate = useNavigate();

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || "Z";

  const goTo = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:w-[380px]">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="text-right">حسابي وسلتي</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="border-b border-border px-5 py-4">
            {user ? (
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={profile?.avatar_url || ""} />
                  <AvatarFallback style={{ background: "var(--gradient-accent)", color: "white" }} className="text-sm font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{profile?.full_name || "مرحبا"}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => goTo("/account")} className="text-xs text-primary">
                  حسابي
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <User className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">أهلا بيك</p>
                  <p className="text-xs text-muted-foreground">سجل دخولك لمتابعة طلباتك</p>
                </div>
                <Button size="sm" onClick={() => goTo("/auth")} className="gap-1 text-xs" style={{ background: "var(--gradient-accent)" }}>
                  <LogIn className="h-3 w-3" />
                  دخول
                </Button>
              </div>
            )}
          </div>

          <div className="px-5 py-4">
            <div className="mb-4 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">سلة الشراء</span>
              {totalItems > 0 && (
                <Badge style={{ background: "hsl(var(--accent))", color: "white" }} className="text-xs">
                  {totalItems}
                </Badge>
              )}
            </div>

            {items.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <ShoppingCart className="mx-auto mb-3 h-12 w-12 opacity-20" />
                <p className="text-sm">السلة فارغة</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => goTo("/products")}>
                  تسوق الآن
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.product_id} className="group flex items-start gap-3">
                    <div
                      className="h-14 w-14 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg bg-muted"
                      onClick={() => goTo(`/products/${item.product_id}`)}
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.name_ar} className="h-full w-full object-cover" />
                      ) : (
                        <Package className="h-full w-full p-3 text-muted-foreground opacity-30" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className="line-clamp-2 cursor-pointer text-sm font-medium transition-colors hover:text-primary"
                        onClick={() => goTo(`/products/${item.product_id}`)}
                      >
                        {item.name_ar}
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-primary">{item.price.toLocaleString("ar-EG")} ج.م</p>

                      <div className="mt-1.5 flex items-center gap-1.5">
                        <button
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                          className="flex h-5 w-5 items-center justify-center rounded border border-border transition-colors hover:bg-muted"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="flex h-5 w-5 items-center justify-center rounded border border-border transition-colors hover:bg-muted disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <span className="mr-auto text-xs text-muted-foreground">= {(item.price * item.quantity).toLocaleString("ar-EG")} ج.م</span>
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(item.product_id)}
                      className="mt-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-border px-5 py-4">
            <div className="flex items-center justify-between font-bold">
              <span>المجموع الكلي</span>
              <span className="text-lg text-primary">{totalPrice.toLocaleString("ar-EG")} ج.م</span>
            </div>
            <Button className="w-full gap-2" size="lg" onClick={() => goTo("/checkout")} style={{ background: "var(--gradient-accent)" }}>
              <ArrowLeft className="h-4 w-4" />
              إتمام الطلب
            </Button>
            <Button variant="outline" className="w-full" size="sm" onClick={() => goTo("/products")}>
              متابعة التسوق
            </Button>
          </div>
        )}

        <div className="border-t border-border px-5 py-3">
          <button
            onClick={() => goTo(profile?.is_admin ? "/admin" : "/admin/login")}
            className="flex w-full items-center gap-2 py-1 text-xs text-muted-foreground transition-colors hover:text-primary"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>لوحة التحكم</span>
            {profile?.is_admin && <span className="mr-auto rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">أدمن</span>}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
