import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, MapPin, Package, Phone, ShoppingCart, Truck, User } from "lucide-react";
import { StoreNavigation } from "@/components/store/StoreNavigation";
import { StoreFooter } from "@/components/store/StoreFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { createOrder } from "@/services/orderService";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [form, setForm] = useState({
    name: profile?.full_name || "",
    phone: profile?.phone || "",
    address: profile?.address || "",
    notes: "",
  });

  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    if (items.length === 0) return;

    setLoading(true);
    try {
      const order = await createOrder({
        userId: user?.id || null,
        total: totalPrice,
        customer: {
          customer_name: form.name,
          customer_phone: form.phone,
          customer_address: form.address,
          notes: form.notes || null,
        },
        items: items.map((item) => ({
          product_id: item.product_id,
          product_name: item.name_ar,
          product_image: item.image,
          quantity: item.quantity,
          price: item.price,
        })),
      });

      setOrderId(order.id);
      clearCart();
      setSuccess(true);
    } catch {
      toast({ title: "حدث خطأ", description: "حاول مرة أخرى", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen flex-col">
        <StoreNavigation />
        <main className="flex flex-1 items-center justify-center p-4">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full" style={{ background: "var(--gradient-accent)" }}>
              <CheckCircle className="h-10 w-10 text-white" />
            </div>
            <h2 className="mb-2 text-2xl font-bold">تم الطلب بنجاح</h2>
            <p className="mb-2 text-muted-foreground">
              رقم الطلب: <span className="font-mono text-xs">{orderId.slice(0, 8)}...</span>
            </p>
            <p className="mb-6 text-muted-foreground">سنتواصل معك قريبا لتأكيد الطلب والتوصيل.</p>
            <div className="mb-8 flex items-center justify-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Truck className="h-4 w-4 text-primary" />
                الدفع عند الاستلام
              </div>
            </div>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={() => navigate("/account")} variant="outline">
                طلباتي
              </Button>
              <Button onClick={() => navigate("/")} style={{ background: "var(--gradient-accent)" }}>
                رجوع للمتجر
              </Button>
            </div>
          </div>
        </main>
        <StoreFooter />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col">
        <StoreNavigation />
        <main className="flex flex-1 items-center justify-center p-4">
          <div className="text-center">
            <ShoppingCart className="mx-auto mb-4 h-16 w-16 text-muted-foreground opacity-30" />
            <p className="mb-4 text-lg font-medium">السلة فارغة</p>
            <Button onClick={() => navigate("/products")}>تسوق الآن</Button>
          </div>
        </main>
        <StoreFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <StoreNavigation />
      <main className="container mx-auto max-w-4xl flex-1 px-4 py-8">
        <h1 className="mb-8 text-2xl font-bold">إتمام الطلب</h1>

        <div className="grid gap-8 md:grid-cols-5">
          <div className="md:col-span-3">
            <form onSubmit={handleOrder} className="space-y-5">
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="mb-4 flex items-center gap-2 font-semibold">
                  <User className="h-4 w-4 text-primary" />
                  بيانات التوصيل
                </h2>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>الاسم</Label>
                    <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="اسمك الكامل" required />
                  </div>
                  <div className="space-y-2">
                    <Label>رقم التليفون</Label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="01000000000" className="pr-9" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>العنوان</Label>
                    <div className="relative">
                      <MapPin className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Textarea value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="العنوان بالتفصيل" className="min-h-[80px] pr-9" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>ملاحظات (اختياري)</Label>
                    <Textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder="أي تعليمات للتوصيل..." className="min-h-[60px]" />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="mb-3 flex items-center gap-2 font-semibold">
                  <Truck className="h-4 w-4 text-primary" />
                  طريقة الدفع
                </h2>
                <div className="flex items-center gap-3 rounded-lg border-2 border-primary bg-primary/5 p-3">
                  <div className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-primary">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                  </div>
                  <span className="text-sm font-medium">كاش عند الاستلام</span>
                </div>
              </div>

              {!user && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  لازم تسجل دخول الأول عشان تكمل الطلب.{" "}
                  <button type="button" onClick={() => navigate("/auth")} className="font-bold underline">
                    سجل دخول
                  </button>
                </div>
              )}

              <Button type="submit" size="lg" className="w-full gap-2" disabled={loading} style={{ background: "var(--gradient-accent)" }}>
                <Package className="h-5 w-5" />
                {loading ? "جاري تأكيد الطلب..." : "تأكيد الطلب"}
              </Button>
            </form>
          </div>

          <div className="md:col-span-2">
            <div className="sticky top-20 rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 font-semibold">ملخص الطلب</h2>
              <div className="mb-4 space-y-3">
                {items.map((item) => (
                  <div key={item.product_id} className="flex items-center gap-3">
                    <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                      {item.image ? (
                        <img src={item.image} alt={item.name_ar} className="h-full w-full object-cover" />
                      ) : (
                        <Package className="h-full w-full p-2 text-muted-foreground opacity-30" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium">{item.name_ar}</p>
                      <p className="text-xs text-muted-foreground">x {item.quantity}</p>
                    </div>
                    <span className="text-sm font-bold text-primary">{(item.price * item.quantity).toLocaleString("ar-EG")} ج.م</span>
                  </div>
                ))}
              </div>
              <Separator className="my-3" />
              <div className="flex justify-between text-lg font-bold">
                <span>المجموع</span>
                <span className="text-primary">{totalPrice.toLocaleString("ar-EG")} ج.م</span>
              </div>
              <p className="mt-2 text-center text-xs text-muted-foreground">رسوم التوصيل تحدد عند الاتصال</p>
            </div>
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
