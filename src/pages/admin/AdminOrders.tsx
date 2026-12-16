import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { RUNTIME_CONFIG } from "@/config/runtime";
import { deleteOrder, fetchAdminOrders, updateOrderStatus } from "@/services/orderService";

interface Order {
  id: string;
  total: number;
  status: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes: string | null;
  created_at: string;
  order_items: { quantity: number; product_name: string; price: number }[];
}

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: "في الانتظار", className: "bg-yellow-100 text-yellow-800" },
  confirmed: { label: "مؤكد", className: "bg-blue-100 text-blue-800" },
  shipped: { label: "في الطريق", className: "bg-purple-100 text-purple-800" },
  delivered: { label: "تم التسليم", className: "bg-green-100 text-green-800" },
  cancelled: { label: "ملغي", className: "bg-red-100 text-red-800" },
};

const statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function AdminOrders() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const isSuperAdmin = Boolean(RUNTIME_CONFIG.primaryAdminEmail && user?.email === RUNTIME_CONFIG.primaryAdminEmail);

  const loadOrders = () => {
    setLoading(true);
    fetchAdminOrders(filterStatus)
      .then((data) => setOrders((data as Order[]) || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const updateStatus = async (orderId: string, status: string) => {
    try {
      await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
      toast({ title: "تم تحديث الحالة" });
    } catch {
      toast({ title: "خطأ في التحديث", variant: "destructive" });
    }
  };

  const removeOrder = async (order: Order) => {
    if (!isSuperAdmin) return;
    const ok = confirm(`حذف الطلب #${order.id.slice(0, 8)} نهائيًا من لوحة الطلبات؟`);
    if (!ok) return;

    setDeletingId(order.id);
    try {
      await deleteOrder(order.id);
      setOrders((prev) => prev.filter((item) => item.id !== order.id));
      toast({ title: "تم حذف الطلب" });
    } catch {
      toast({ title: "خطأ في حذف الطلب", variant: "destructive" });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <ProtectedRoute adminOnly>
      <div className="min-h-screen bg-background">
        <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-bold">إدارة الطلبات</h1>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
            <LayoutDashboard className="ml-1 h-4 w-4" />
            الداشبورد
          </Button>
        </header>

        <div className="container mx-auto px-4 py-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="text-sm font-medium">فلتر:</span>
            <div className="flex flex-wrap gap-2">
              <FilterButton active={filterStatus === "all"} label="الكل" onClick={() => setFilterStatus("all")} />
              {statuses.map((status) => (
                <FilterButton key={status} active={filterStatus === status} label={statusMap[status].label} onClick={() => setFilterStatus(status)} />
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : orders.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              <ShoppingBag className="mx-auto mb-4 h-16 w-16 opacity-20" />
              <p>مفيش طلبات</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusMap[order.status] || statusMap.pending;
                return (
                  <div key={order.id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                      <div className="flex-1">
                        <div className="mb-3 flex flex-wrap items-center gap-3">
                          <span className="font-mono text-xs text-muted-foreground">#{order.id.slice(0, 8)}</span>
                          <span className={`rounded-full px-2 py-1 text-xs font-medium ${status.className}`}>{status.label}</span>
                          <span className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString("ar-EG")}</span>
                        </div>

                        <div className="mb-3 grid gap-3 md:grid-cols-2">
                          <div>
                            <p className="font-semibold">{order.customer_name}</p>
                            <p className="text-sm text-muted-foreground">{order.customer_phone}</p>
                            <p className="text-sm text-muted-foreground">{order.customer_address}</p>
                            {order.notes && <p className="mt-1 text-xs text-muted-foreground">ملاحظة: {order.notes}</p>}
                          </div>
                          <div>
                            <p className="mb-1 text-sm font-medium">المنتجات:</p>
                            {order.order_items?.map((item, index) => (
                              <p key={index} className="text-sm text-muted-foreground">
                                {item.product_name} x {item.quantity} - {(item.price * item.quantity).toLocaleString("ar-EG")} ج.م
                              </p>
                            ))}
                          </div>
                        </div>

                        <p className="text-lg font-bold text-primary">المجموع: {order.total.toLocaleString("ar-EG")} ج.م</p>
                      </div>

                      <div className="flex flex-shrink-0 items-center gap-2">
                        <Select value={order.status} onValueChange={(value) => updateStatus(order.id, value)}>
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {statuses.map((item) => (
                              <SelectItem key={item} value={item}>
                                {statusMap[item].label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        {isSuperAdmin && (
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={deletingId === order.id}
                            onClick={() => removeOrder(order)}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            title="حذف الطلب نهائيًا"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

function FilterButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${active ? "text-white" : "border border-border bg-card hover:border-primary"}`}
      style={active ? { background: "var(--gradient-accent)" } : {}}
    >
      {label}
    </button>
  );
}
