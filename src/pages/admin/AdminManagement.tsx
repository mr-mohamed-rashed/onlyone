import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import { Eye, EyeOff, LayoutDashboard, RefreshCw, Shield, Trash2, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { RUNTIME_CONFIG } from "@/config/runtime";

const PRIMARY_ADMIN_EMAIL = RUNTIME_CONFIG.primaryAdminEmail;

interface AdminUser {
  id: string;
  email: string;
  created_at: string | null;
  is_admin: boolean;
}

export default function AdminManagement() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    if (user && PRIMARY_ADMIN_EMAIL && user.email !== PRIMARY_ADMIN_EMAIL) navigate("/admin");
  }, [user, navigate]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, created_at, is_admin")
      .eq("is_admin", true)
      .order("created_at", { ascending: true });

    setLoadingUsers(false);

    if (error) {
      toast({ title: "خطأ في تحميل الأدمنز", variant: "destructive" });
      return;
    }

    setUsers(
      (data || []).map((profile) => ({
        id: profile.id,
        email: profile.full_name || profile.id,
        created_at: profile.created_at,
        is_admin: Boolean(profile.is_admin),
      }))
    );
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (event: React.FormEvent) => {
    event.preventDefault();
    const email = createEmail.trim();
    const password = createPassword.trim();

    if (!email || password.length < 6) {
      toast({ title: "تأكد من الإيميل وكلمة السر", description: "كلمة السر لازم تكون 6 أحرف على الأقل", variant: "destructive" });
      return;
    }

    setCreatingUser(true);

    const creator = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    try {
      const { data, error } = await creator.auth.signUp({
        email,
        password,
        options: { data: { full_name: email } },
      });

      if (error) throw error;
      if (!data.user?.id) throw new Error("لم يتم إنشاء الحساب");

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({ id: data.user.id, full_name: email, is_admin: true }, { onConflict: "id" });

      if (profileError) throw profileError;

      toast({ title: "تم إنشاء حساب الأدمن", description: email });
      setCreateEmail("");
      setCreatePassword("");
      fetchUsers();
    } catch (error) {
      toast({
        title: "خطأ في إنشاء الحساب",
        description: error instanceof Error ? error.message : "حاول مرة أخرى",
        variant: "destructive",
      });
    } finally {
      setCreatingUser(false);
    }
  };

  const handleRemoveAdmin = async (admin: AdminUser) => {
    if (admin.email === PRIMARY_ADMIN_EMAIL) return;
    if (users.length <= 1) {
      toast({ title: "لا يمكن إزالة الأدمن الوحيد", variant: "destructive" });
      return;
    }
    if (!confirm(`هل أنت متأكد من إلغاء صلاحية الأدمن للحساب "${admin.email}"؟`)) return;

    const { error } = await supabase.from("profiles").update({ is_admin: false }).eq("id", admin.id);
    if (error) {
      toast({ title: "خطأ في التعديل", variant: "destructive" });
      return;
    }

    toast({ title: "تم إلغاء صلاحية الأدمن" });
    setUsers((prev) => prev.filter((item) => item.id !== admin.id));
  };

  if (user && PRIMARY_ADMIN_EMAIL && user.email !== PRIMARY_ADMIN_EMAIL) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-bold">إدارة الأدمن</h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
          <LayoutDashboard className="ml-1 h-4 w-4" />
          الداشبورد
        </Button>
      </header>

      <div className="container mx-auto max-w-2xl space-y-8 px-4 py-6">
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold">إنشاء أدمن جديد</h2>
          </div>

          <form onSubmit={handleCreateUser} className="space-y-3">
            <Input type="email" value={createEmail} onChange={(event) => setCreateEmail(event.target.value)} placeholder="الإيميل" required />
            <div className="relative">
              <Input
                type={showCreatePassword ? "text" : "password"}
                value={createPassword}
                onChange={(event) => setCreatePassword(event.target.value)}
                placeholder="كلمة السر"
                required
                className="pl-9"
              />
              <button
                type="button"
                onClick={() => setShowCreatePassword(!showCreatePassword)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                aria-label={showCreatePassword ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
              >
                {showCreatePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Button type="submit" className="w-full gap-2" disabled={creatingUser || !createEmail.trim() || !createPassword.trim()} style={{ background: "var(--gradient-accent)" }}>
              <UserPlus className="h-4 w-4" />
              {creatingUser ? "جاري الإنشاء..." : "إنشاء حساب أدمن"}
            </Button>
          </form>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-base font-bold">الأدمنز</h2>
            </div>
            <button onClick={fetchUsers} className="text-muted-foreground transition-colors hover:text-primary" title="تحديث">
              <RefreshCw className={`h-4 w-4 ${loadingUsers ? "animate-spin" : ""}`} />
            </button>
          </div>

          {loadingUsers ? (
            <div className="flex justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : users.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">مفيش أدمنز</p>
          ) : (
            <div className="space-y-2">
              {users.map((admin) => {
                const isPrimary = admin.email === PRIMARY_ADMIN_EMAIL;
                return (
                  <div key={admin.id} className="flex items-center gap-3 border-b border-border py-2 last:border-0">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">{admin.email}</p>
                        {isPrimary && <span className="shrink-0 rounded bg-yellow-100 px-1.5 py-0.5 text-[10px] font-medium text-yellow-700">أساسي</span>}
                      </div>
                      <p className="text-xs text-muted-foreground">{admin.created_at ? new Date(admin.created_at).toLocaleDateString("ar-EG") : "حساب أدمن"}</p>
                    </div>
                    <span className="shrink-0 rounded bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">أدمن</span>
                    {!isPrimary ? (
                      <button onClick={() => handleRemoveAdmin(admin)} className="p-1 text-muted-foreground transition-colors hover:text-destructive" title="إلغاء الأدمن">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : (
                      <div className="h-6 w-6" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
