import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Layers, LayoutDashboard, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { deleteAdminCategory, fetchAdminCategoriesWithCounts, saveAdminCategory } from "@/services/adminService";

interface Category {
  id: string;
  name_ar: string;
  slug: string;
  products_count?: number;
}

function toSlug(name: string) {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF-]/g, "") || "category";

  return `${base}-${Date.now()}`;
}

export default function AdminCategories() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [nameAr, setNameAr] = useState("");
  const [saving, setSaving] = useState(false);
  const [inlineEdit, setInlineEdit] = useState<string | null>(null);
  const [inlineValue, setInlineValue] = useState("");

  const fetchCategories = () => {
    setLoading(true);
    fetchAdminCategoriesWithCounts()
      .then((data) => setCategories((data as Category[]) || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setNameAr("");
    setOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setNameAr(category.name_ar);
    setOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!nameAr.trim()) return;

    setSaving(true);
    try {
      await saveAdminCategory({ name_ar: nameAr.trim(), slug: toSlug(nameAr) }, editing?.id);
      toast({ title: editing ? "تم تعديل القسم" : "تم إضافة القسم" });
      setOpen(false);
      fetchCategories();
    } catch (error) {
      toast({ title: "خطأ في الحفظ", description: error instanceof Error ? error.message : undefined, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: Category) => {
    if (category.products_count && category.products_count > 0) {
      toast({
        title: "لا يمكن حذف القسم",
        description: `القسم يحتوي على ${category.products_count} منتج. انقل أو احذف المنتجات أولا.`,
        variant: "destructive",
      });
      return;
    }

    if (!confirm(`هل أنت متأكد من حذف قسم "${category.name_ar}"؟`)) return;

    try {
      await deleteAdminCategory(category.id);
      toast({ title: "تم الحذف" });
      setCategories((prev) => prev.filter((item) => item.id !== category.id));
    } catch {
      toast({ title: "خطأ في الحذف", variant: "destructive" });
    }
  };

  const startInline = (category: Category) => {
    setInlineEdit(category.id);
    setInlineValue(category.name_ar);
  };

  const saveInline = async (category: Category) => {
    if (!inlineValue.trim() || inlineValue === category.name_ar) {
      setInlineEdit(null);
      return;
    }

    try {
      await saveAdminCategory({ name_ar: inlineValue.trim(), slug: toSlug(inlineValue) }, category.id);
      toast({ title: "تم التعديل" });
      setCategories((prev) => prev.map((item) => (item.id === category.id ? { ...item, name_ar: inlineValue.trim() } : item)));
    } catch {
      toast({ title: "خطأ في التعديل", variant: "destructive" });
    } finally {
      setInlineEdit(null);
    }
  };

  return (
    <ProtectedRoute adminOnly>
      <div className="min-h-screen bg-background">
        <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
          <div className="flex items-center gap-3">
            <Layers className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-bold">إدارة الأقسام</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
              <LayoutDashboard className="ml-1 h-4 w-4" />
              الداشبورد
            </Button>
            <Button size="sm" onClick={openAdd} style={{ background: "var(--gradient-accent)" }}>
              <Plus className="ml-1 h-4 w-4" />
              قسم جديد
            </Button>
          </div>
        </header>

        <div className="container mx-auto max-w-2xl px-4 py-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : categories.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              <Layers className="mx-auto mb-4 h-16 w-16 opacity-20" />
              <p className="mb-4">مفيش أقسام لحد دلوقتي</p>
              <Button onClick={openAdd} style={{ background: "var(--gradient-accent)" }}>
                <Plus className="ml-1 h-4 w-4" />
                أضف أول قسم
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {categories.map((category) => (
                <div key={category.id} className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
                  {inlineEdit === category.id ? (
                    <>
                      <Input
                        value={inlineValue}
                        onChange={(event) => setInlineValue(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") saveInline(category);
                          if (event.key === "Escape") setInlineEdit(null);
                        }}
                        className="h-8 flex-1 text-sm"
                        autoFocus
                      />
                      <button onClick={() => saveInline(category)} className="text-green-600 hover:text-green-700">
                        <Check className="h-4 w-4" />
                      </button>
                      <button onClick={() => setInlineEdit(null)} className="text-muted-foreground hover:text-foreground">
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{category.name_ar}</p>
                        <p className="text-xs text-muted-foreground">{category.products_count || 0} منتج</p>
                      </div>
                      <button onClick={() => startInline(category)} className="p-1 text-muted-foreground transition-colors hover:text-primary" title="تعديل سريع">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => openEdit(category)}>
                        تعديل
                      </Button>
                      <button onClick={() => handleDelete(category)} className="p-1 text-muted-foreground transition-colors hover:text-destructive" title="حذف">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>{editing ? "تعديل القسم" : "قسم جديد"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">اسم القسم</label>
                <Input value={nameAr} onChange={(event) => setNameAr(event.target.value)} placeholder="مثال: أدوات المطبخ" required autoFocus />
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={saving || !nameAr.trim()} className="flex-1" style={{ background: "var(--gradient-accent)" }}>
                  {saving ? "جاري الحفظ..." : editing ? "حفظ التعديل" : "إضافة"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  إلغاء
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedRoute>
  );
}
