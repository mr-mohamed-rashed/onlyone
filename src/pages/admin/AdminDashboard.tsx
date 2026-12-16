import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, Layers, Store, Shield, TrendingUp, Users, Settings, MessageCircle, Gavel } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { RUNTIME_CONFIG } from "@/config/runtime";
import { fetchAdminStats } from "@/services/adminService";
import { BidderInterestRecord, getBidderInterests } from "@/services/bidderService";

interface Stats {
  products: number;
  orders: number;
  pending: number;
  revenue: number;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  const { storeName } = useSiteSettings();
  const isPrimaryAdmin = Boolean(RUNTIME_CONFIG.primaryAdminEmail && user?.email === RUNTIME_CONFIG.primaryAdminEmail);
  const [stats, setStats] = useState<Stats>({ products: 0, orders: 0, pending: 0, revenue: 0 });
  const [interests, setInterests] = useState<BidderInterestRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setInterests(getBidderInterests());
    fetchAdminStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { icon: Package, label: "المنتجات", value: stats.products, color: "var(--gradient-hero)", action: () => navigate("/admin/products") },
    { icon: ShoppingBag, label: "الطلبات", value: stats.orders, color: "var(--gradient-warm)", action: () => navigate("/admin/orders") },
    { icon: TrendingUp, label: "طلبات معلقة", value: stats.pending, color: "linear-gradient(135deg, hsl(var(--primary-700)), hsl(var(--primary-500)))", action: () => navigate("/admin/orders") },
    { icon: Users, label: "الإيرادات (ج.م)", value: stats.revenue.toLocaleString("ar-EG"), color: "var(--gradient-accent)", action: undefined },
  ];

  return (
    <ProtectedRoute adminOnly>
      <div className="min-h-screen bg-background">
        {/* Admin Header */}
        <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-accent)" }}>
              <LayoutDashboard className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">لوحة التحكم</h1>
              <p className="text-xs text-muted-foreground">{storeName} - أدمن</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Store className="w-4 h-4" />
            الذهاب للمتجر
          </button>
        </header>

        <div className="container mx-auto px-4 py-8">
          <p className="text-muted-foreground mb-8">أهلاً {profile?.full_name || "أدمن"} 👋</p>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {cards.map(({ icon: Icon, label, value, color, action }) => (
              <div
                key={label}
                onClick={action}
                className={`rounded-xl p-5 text-white ${action ? "cursor-pointer hover:opacity-90 transition-opacity" : ""}`}
                style={{ background: color }}
              >
                <Icon className="w-6 h-6 mb-3 opacity-80" />
                <p className="text-2xl font-bold">{loading ? "..." : value}</p>
                <p className="text-sm opacity-80 mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-xl p-6 cursor-pointer hover:border-primary transition-colors" onClick={() => navigate("/admin/products")}>
              <Package className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-bold text-lg mb-1">إدارة المنتجات</h3>
              <p className="text-muted-foreground text-sm">إضافة أو تعديل أو حذف المنتجات</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-6 cursor-pointer hover:border-primary transition-colors" onClick={() => navigate("/admin/orders")}>
              <ShoppingBag className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-bold text-lg mb-1">إدارة الطلبات</h3>
              <p className="text-muted-foreground text-sm">متابعة وتحديث حالة الطلبات</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-6 cursor-pointer hover:border-primary transition-colors" onClick={() => navigate("/admin/categories")}>
              <Layers className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-bold text-lg mb-1">إدارة الأقسام</h3>
              <p className="text-muted-foreground text-sm">إضافة وتعديل وحذف أقسام المتجر</p>
            </div>
            {isPrimaryAdmin && (
            <div className="bg-card border border-border rounded-xl p-6 cursor-pointer hover:border-primary transition-colors" onClick={() => navigate("/admin/management")}>
              <Shield className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-bold text-lg mb-1">إدارة الأدمن</h3>
              <p className="text-muted-foreground text-sm">تغيير الإيميل والباسورد وإدارة الحسابات</p>
            </div>
            )}
            <div className="bg-card border border-border rounded-xl p-6 cursor-pointer hover:border-primary transition-colors" onClick={() => navigate("/admin/settings")}>
              <Settings className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-bold text-lg mb-1">إعدادات الموقع</h3>
              <p className="text-muted-foreground text-sm">تغيير صورة الهيرو وألوان الموقع</p>
            </div>
          </div>

          {/* Bidders & Interests Log (for future AI recommendations) */}
          <div className="mt-8 rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Gavel className="h-5 w-5 text-primary" />
                <div>
                  <h2 className="text-lg font-bold">سجل المزايدين والاهتمامات</h2>
                  <p className="text-xs text-muted-foreground">
                    بيانات المزايدين الموثقين بالواتساب والقطع التي اهتموا بها (جاهزة لتحليلات الذكاء الاصطناعي)
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold">
                {interests.length} مزايدة مسجلة
              </span>
            </div>

            {interests.length === 0 ? (
              <p className="rounded-lg bg-muted/50 py-8 text-center text-sm text-muted-foreground">
                لم يتم تسجيل مزايدات بعد — ستظهر هنا أسماء المزايدين وأرقام الواتساب والقطع التي زايدوا عليها.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="pb-2 font-semibold">المزايد</th>
                      <th className="pb-2 font-semibold">رقم الواتساب</th>
                      <th className="pb-2 font-semibold">القطعة</th>
                      <th className="pb-2 font-semibold">القسم</th>
                      <th className="pb-2 font-semibold">المبلغ</th>
                      <th className="pb-2 font-semibold">تواصل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {interests.slice(0, 20).map((item, idx) => (
                      <tr key={`${item.bidderId}-${item.createdAt}-${idx}`}>
                        <td className="py-2.5 font-bold">{item.fullName}</td>
                        <td className="py-2.5 font-mono text-xs" dir="ltr">+{item.whatsappPhone}</td>
                        <td className="py-2.5">{item.productName}</td>
                        <td className="py-2.5 text-muted-foreground">{item.categoryName || "—"}</td>
                        <td className="py-2.5 font-bold text-primary">{item.amount.toLocaleString("en-US")} ج.م</td>
                        <td className="py-2.5">
                          <a
                            href={`https://wa.me/${item.whatsappPhone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-2.5 py-1 text-xs font-bold text-[#128C7E] hover:bg-[#25D366]/25"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            واتساب
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
