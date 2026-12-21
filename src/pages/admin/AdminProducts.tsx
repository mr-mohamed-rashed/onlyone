import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, Gavel, LayoutDashboard, Package, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import {
  deleteAdminProduct,
  fetchAdminProductsAndCategories,
  saveAdminProduct,
  updateAdminProductActive,
  uploadProductImage,
} from "@/services/adminService";
import { AuctionMeta, fetchAllAuctionMeta, saveAuctionMeta } from "@/services/auctionService";
import { notifyTelegram } from "@/services/telegramNotifyService";

interface Product {
  id: string;
  name_ar: string;
  description_ar: string | null;
  price: number;
  original_price: number | null;
  images: string[];
  stock: number;
  is_active: boolean;
  is_featured: boolean;
  category_id: string | null;
}

interface Category {
  id: string;
  name_ar: string;
}

function toDateTimeLocal(isoString?: string | null): string {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const emptyForm = {
  name_ar: "",
  description_ar: "",
  price: "",
  original_price: "",
  stock: "1",
  category_id: "",
  is_active: true,
  is_featured: false,
  images: [] as string[],
  auction_end_at: "",
  min_bid_step: "50",
  duration_label: "",
  is_sold: false,
};

export default function AdminProducts() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [auctionMetaMap, setAuctionMetaMap] = useState<Record<string, AuctionMeta>>({});
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchProducts = () => {
    setLoading(true);
    Promise.all([fetchAdminProductsAndCategories(), fetchAllAuctionMeta()])
      .then(([{ products: prods, categories: cats }, metaMap]) => {
        setProducts((prods as Product[]) || []);
        setCategories((cats as Category[]) || []);
        setAuctionMetaMap(metaMap);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const visibleProducts = selectedCategory === "all" ? products : products.filter((product) => product.category_id === selectedCategory);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, category_id: selectedCategory === "all" ? "" : selectedCategory });
    setImageUrl("");
    setOpen(true);
  };

  const openEdit = (product: Product) => {
    const meta = auctionMetaMap[product.id];
    setEditing(product);
    setForm({
      name_ar: product.name_ar,
      description_ar: product.description_ar || "",
      price: String(product.price),
      original_price: product.original_price ? String(product.original_price) : "",
      stock: String(product.stock || 1),
      category_id: product.category_id || "",
      is_active: product.is_active,
      is_featured: product.is_featured,
      images: product.images || [],
      auction_end_at: toDateTimeLocal(meta?.endAt),
      min_bid_step: String(meta?.minBidStep || 50),
      duration_label: meta?.durationLabel || "",
      is_sold: Boolean(meta?.isSold) || product.stock === 0,
    });
    setImageUrl("");
    setOpen(true);
  };

  const applyQuickDuration = (hours: number, label: string) => {
    const target = new Date(Date.now() + hours * 3600 * 1000);
    setForm((prev) => ({
      ...prev,
      auction_end_at: toDateTimeLocal(target.toISOString()),
      duration_label: label,
    }));
  };

  const addImageFromUrl = () => {
    if (!imageUrl.trim()) return;
    setForm((prev) => ({ ...prev, images: [imageUrl.trim(), ...prev.images] }));
    setImageUrl("");
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const url = await uploadProductImage(file);
      setForm((prev) => ({ ...prev, images: [url, ...prev.images] }));
    } catch {
      toast({ title: "خطأ في رفع الصورة", variant: "destructive" });
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = (index: number) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const makeCoverImage = (index: number) => {
    setForm((prev) => {
      const image = prev.images[index];
      if (!image) return prev;
      return { ...prev, images: [image, ...prev.images.filter((_, i) => i !== index)] };
    });
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name_ar.trim() || !form.price) {
      toast({ title: "اسم المنتج والسعر مطلوبين", variant: "destructive" });
      return;
    }

    const product = {
      name_ar: form.name_ar.trim(),
      description_ar: form.description_ar.trim() || null,
      price: Number.parseFloat(form.price),
      original_price: form.original_price ? Number.parseFloat(form.original_price) : null,
      stock: Number.parseInt(form.stock, 10) || 0,
      category_id: form.category_id || null,
      is_active: form.is_active,
      is_featured: form.is_featured,
      images: form.images,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);
    try {
      const savedId = await saveAdminProduct(product, editing?.id);
      const endAtIso = form.auction_end_at ? new Date(form.auction_end_at).toISOString() : null;
      await saveAuctionMeta(savedId, {
        endAt: endAtIso,
        minBidStep: Number.parseFloat(form.min_bid_step) || 50,
        durationLabel: form.duration_label.trim() || undefined,
        isSold: form.is_sold,
      });
      if (!editing && form.is_active) {
        void notifyTelegram({
          type: "new_product",
          productId: savedId,
          productName: product.name_ar,
          price: product.price,
          imageUrl: form.images[0],
          description: form.description_ar.trim() || undefined,
          productUrl: `${window.location.origin}/products/${savedId}`,
        });
      }
      toast({ title: editing ? "تم تعديل قطعة المزاد" : "تم إضافة قطعة المزاد" });
      setOpen(false);
      fetchProducts();
    } catch {
      toast({ title: "خطأ في الحفظ", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;

    try {
      await deleteAdminProduct(id);
      toast({ title: "تم الحذف" });
      setProducts((prev) => prev.filter((product) => product.id !== id));
    } catch {
      toast({ title: "خطأ في الحذف", variant: "destructive" });
    }
  };

  const toggleActive = async (product: Product) => {
    try {
      await updateAdminProductActive(product.id, !product.is_active);
      setProducts((prev) => prev.map((item) => (item.id === product.id ? { ...item, is_active: !item.is_active } : item)));
    } catch {
      toast({ title: "خطأ في تحديث حالة المنتج", variant: "destructive" });
    }
  };

  const toggleSold = async (product: Product) => {
    const currentMeta = auctionMetaMap[product.id] || { endAt: null, minBidStep: 50 };
    const nextSold = !(Boolean(currentMeta.isSold) || product.stock === 0);
    const updatedMeta: AuctionMeta = { ...currentMeta, isSold: nextSold };
    try {
      await saveAuctionMeta(product.id, updatedMeta);
      setAuctionMetaMap((prev) => ({ ...prev, [product.id]: updatedMeta }));
      toast({ title: nextSold ? "تم تحديد القطعة كمباعة (SOLD)" : "تم إعادة فتح القطعة للمزاد" });
    } catch {
      toast({ title: "تعذر تحديث حالة البيع", variant: "destructive" });
    }
  };

  const handleSeed12DemoProducts = async () => {
    setSeedingDemo(true);
    try {
      const now = Date.now();
      for (let i = 1; i <= 12; i++) {
        const hours = i % 2 === 0 ? 24 : 4;
        const isSold = i === 3 || i === 8;
        const productPayload = {
          name_ar: `قطعة أصلية #${i}`,
          description_ar: `قطعة حصرية من OnlyOne بنسخة واحدة 1/1 — رقم الإصدار #${i}.`,
          price: 1000 + i * 350,
          original_price: null,
          stock: isSold ? 0 : 1,
          category_id: selectedCategory === "all" ? categories[0]?.id || null : selectedCategory,
          is_active: true,
          is_featured: i <= 4,
          images: ["/demo-product.jpg"],
          updated_at: new Date().toISOString(),
        };
        const savedId = await saveAdminProduct(productPayload);
        await saveAuctionMeta(savedId, {
          endAt: new Date(now + (hours + i * 0.5) * 3600 * 1000).toISOString(),
          minBidStep: 50,
          durationLabel: hours === 4 ? "مزاد فلاش 4 ساعات" : "مزاد 24 ساعة",
          isSold,
        });
      }
      toast({ title: "تم إضافة 12 منتج تجريبي بنجاح!" });
      fetchProducts();
    } catch {
      toast({ title: "تعذر إضافة المنتجات التجريبية", variant: "destructive" });
    } finally {
      setSeedingDemo(false);
    }
  };

  return (
    <ProtectedRoute adminOnly>
      <div className="min-h-screen bg-background">
        <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
          <div className="flex items-center gap-3">
            <Package className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-bold">إدارة المنتجات</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
              <LayoutDashboard className="ml-1 h-4 w-4" />
              الداشبورد
            </Button>
            <Button variant="outline" size="sm" onClick={handleSeed12DemoProducts} disabled={seedingDemo}>
              <Plus className="ml-1 h-4 w-4" />
              {seedingDemo ? "جاري الإضافة..." : "إضافة 12 منتج تجريبي"}
            </Button>
            <Button size="sm" onClick={openAdd} style={{ background: "var(--gradient-accent)" }}>
              <Plus className="ml-1 h-4 w-4" />
              منتج جديد
            </Button>
          </div>
        </header>

        <div className="container mx-auto px-4 py-6">
          <div className="mb-6 flex flex-wrap gap-2">
            <CategoryFilterButton active={selectedCategory === "all"} label="كل المنتجات" onClick={() => setSelectedCategory("all")} />
            {categories.map((category) => (
              <CategoryFilterButton key={category.id} active={selectedCategory === category.id} label={category.name_ar} onClick={() => setSelectedCategory(category.id)} />
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              <Package className="mx-auto mb-4 h-16 w-16 opacity-20" />
              <p className="mb-4">مفيش منتجات في القسم ده</p>
              <Button onClick={openAdd} style={{ background: "var(--gradient-accent)" }}>
                <Plus className="ml-1 h-4 w-4" />
                أضف منتج
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {visibleProducts.map((product) => (
                <div key={product.id} className="overflow-hidden rounded-xl border border-border bg-card">
                  <div className="relative h-32 bg-muted">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt={product.name_ar} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Package className="h-10 w-10 opacity-20" />
                      </div>
                    )}
                    <div className="absolute right-2 top-2 flex gap-1">
                      {(auctionMetaMap[product.id]?.isSold || product.stock === 0) && (
                        <Badge className="gap-1 border border-amber-400/70 bg-neutral-950 text-amber-300">
                          <Gavel className="h-3 w-3 text-amber-400" />
                          SOLD
                        </Badge>
                      )}
                      {product.is_featured && <Badge className="bg-amber-500 text-white">مميز</Badge>}
                      <Badge variant={product.is_active ? "default" : "secondary"}>{product.is_active ? "ظاهر" : "مخفي"}</Badge>
                    </div>
                  </div>

                  <div className="space-y-3 p-4">
                    <div>
                      <h3 className="line-clamp-2 font-bold">{product.name_ar}</h3>
                      <p className="mt-1 text-sm font-bold text-primary">
                        السعر الافتتاحي: {product.price.toLocaleString("ar-EG")} ج.م
                      </p>
                      {auctionMetaMap[product.id]?.endAt ? (
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          ينتهي: {new Date(auctionMetaMap[product.id].endAt!).toLocaleString("ar-EG")}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-amber-600">لم يحدد وقت انتهاء للمزاد بعد</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Button size="sm" variant="outline" className="h-8 gap-1 text-xs" onClick={() => openEdit(product)}>
                        <Pencil className="h-3.5 w-3.5" />
                        تعديل
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className={`h-8 gap-1 text-xs ${
                          auctionMetaMap[product.id]?.isSold || product.stock === 0
                            ? "border-amber-400/70 bg-neutral-950 text-amber-300 hover:bg-neutral-900"
                            : ""
                        }`}
                        onClick={() => toggleSold(product)}
                      >
                        <Gavel className="h-3.5 w-3.5 text-amber-500" />
                        {auctionMetaMap[product.id]?.isSold || product.stock === 0 ? "إلغاء البيع" : "تم البيع"}
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => toggleActive(product)}>
                        {product.is_active ? "إخفاء" : "إظهار"}
                      </Button>
                      <button onClick={() => handleDelete(product.id)} className="rounded-full p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "تعديل المنتج" : "إضافة منتج"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="اسم المنتج">
                  <Input value={form.name_ar} onChange={(event) => setForm((prev) => ({ ...prev, name_ar: event.target.value }))} required />
                </Field>
                <Field label="القسم">
                  <Select value={form.category_id || "none"} onValueChange={(value) => setForm((prev) => ({ ...prev, category_id: value === "none" ? "" : value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر القسم" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">بدون قسم</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name_ar}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="السعر المبدئي (الافتتاحي للمزاد)">
                  <Input type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))} required />
                </Field>
                <Field label="الحد الأدنى للزيادة (ج.م)">
                  <Input type="number" min="1" step="1" value={form.min_bid_step} onChange={(event) => setForm((prev) => ({ ...prev, min_bid_step: event.target.value }))} />
                </Field>
                <Field label="عدد القطع (1/1 افتراضياً)">
                  <Input type="number" min="1" value={form.stock} onChange={(event) => setForm((prev) => ({ ...prev, stock: event.target.value }))} />
                </Field>
              </div>

              {/* Auction Timing Section */}
              <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <Gavel className="h-4 w-4 text-primary" />
                  <span>إعدادات وقت المزاد</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { hours: 4, label: "مزاد فلاش 4 ساعات" },
                    { hours: 12, label: "مزاد 12 ساعة" },
                    { hours: 24, label: "مزاد 24 ساعة" },
                    { hours: 48, label: "مزاد 48 ساعة" },
                    { hours: 168, label: "مزاد أسبوع" },
                  ].map((preset) => (
                    <Button
                      key={preset.hours}
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-full bg-white text-xs"
                      onClick={() => applyQuickDuration(preset.hours, preset.label)}
                    >
                      + {preset.hours >= 24 ? `${preset.hours / 24} يوم` : `${preset.hours} ساعة`}
                    </Button>
                  ))}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="تاريخ ووقت انتهاء المزاد">
                    <Input
                      type="datetime-local"
                      value={form.auction_end_at}
                      onChange={(event) => setForm((prev) => ({ ...prev, auction_end_at: event.target.value }))}
                      dir="ltr"
                    />
                  </Field>
                  <Field label="عنوان نوع المزاد (اختياري)">
                    <Input
                      value={form.duration_label}
                      onChange={(event) => setForm((prev) => ({ ...prev, duration_label: event.target.value }))}
                      placeholder="مثال: مزاد فلاش 4 ساعات"
                    />
                  </Field>
                </div>
              </div>

              <Field label="وصف المنتج">
                <Textarea value={form.description_ar} onChange={(event) => setForm((prev) => ({ ...prev, description_ar: event.target.value }))} className="min-h-[90px]" />
              </Field>

              <div className="grid gap-3 md:grid-cols-3">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.is_active} onChange={(event) => setForm((prev) => ({ ...prev, is_active: event.target.checked }))} />
                  المنتج ظاهر في المتجر
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.is_featured} onChange={(event) => setForm((prev) => ({ ...prev, is_featured: event.target.checked }))} />
                  منتج مميز
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-amber-700">
                  <input type="checkbox" checked={form.is_sold} onChange={(event) => setForm((prev) => ({ ...prev, is_sold: event.target.checked }))} />
                  تم البيع (SOLD)
                </label>
              </div>

              <div className="space-y-3">
                <Label>صور المنتج</Label>
                <div className="flex gap-2">
                  <Input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="رابط صورة" dir="ltr" />
                  <Button type="button" variant="outline" onClick={addImageFromUrl}>
                    إضافة
                  </Button>
                </div>
                <div>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                  <Button type="button" variant="outline" className="gap-2" onClick={() => fileInputRef.current?.click()} disabled={uploadingImage}>
                    <Upload className="h-4 w-4" />
                    {uploadingImage ? "جاري الرفع..." : "رفع صورة"}
                  </Button>
                </div>
                {form.images.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {form.images.map((image, index) => (
                      <div key={`${image}-${index}`} className="relative aspect-square overflow-hidden rounded-lg border border-border">
                        <img src={image} alt="" className="h-full w-full object-cover" />
                        {index === 0 ? (
                          <span className="absolute bottom-1 right-1 rounded-full bg-primary px-2 py-0.5 text-[10px] text-white">غلاف</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => makeCoverImage(index)}
                            className="absolute bottom-1 right-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] text-white"
                          >
                            غلاف
                          </button>
                        )}
                        <button type="button" onClick={() => removeImage(index)} className="absolute left-1 top-1 rounded-full bg-black/70 p-1 text-white">
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={saving} className="flex-1" style={{ background: "var(--gradient-accent)" }}>
                  {saving ? "جاري الحفظ..." : editing ? "حفظ التعديلات" : "إضافة المنتج"}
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

function CategoryFilterButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  const toggleSold = async (product: Product) => {
    const currentMeta = auctionMetaMap[product.id] || { endAt: null, minBidStep: 50 };
    const nextSold = !(Boolean(currentMeta.isSold) || product.stock === 0);
    const updatedMeta: AuctionMeta = { ...currentMeta, isSold: nextSold };
    try {
      await saveAuctionMeta(product.id, updatedMeta);
      setAuctionMetaMap((prev) => ({ ...prev, [product.id]: updatedMeta }));
      toast({ title: nextSold ? "تم تحديد القطعة كمباعة (SOLD)" : "تم إعادة فتح القطعة للمزاد" });
    } catch {
      toast({ title: "تعذر تحديث حالة البيع", variant: "destructive" });
    }
  };

  const handleSeed12DemoProducts = async () => {
    setSeedingDemo(true);
    try {
      const now = Date.now();
      for (let i = 1; i <= 12; i++) {
        const hours = i % 2 === 0 ? 24 : 4;
        const isSold = i === 3 || i === 8;
        const productPayload = {
          name_ar: `قطعة أصلية #${i}`,
          description_ar: `قطعة حصرية من OnlyOne بنسخة واحدة 1/1 — رقم الإصدار #${i}.`,
          price: 1000 + i * 350,
          original_price: null,
          stock: isSold ? 0 : 1,
          category_id: selectedCategory === "all" ? categories[0]?.id || null : selectedCategory,
          is_active: true,
          is_featured: i <= 4,
          images: ["/demo-product.jpg"],
          updated_at: new Date().toISOString(),
        };
        const savedId = await saveAdminProduct(productPayload);
        await saveAuctionMeta(savedId, {
          endAt: new Date(now + (hours + i * 0.5) * 3600 * 1000).toISOString(),
          minBidStep: 50,
          durationLabel: hours === 4 ? "مزاد فلاش 4 ساعات" : "مزاد 24 ساعة",
          isSold,
        });
      }
      toast({ title: "تم إضافة 12 منتج تجريبي بنجاح!" });
      fetchProducts();
    } catch {
      toast({ title: "تعذر إضافة المنتجات التجريبية", variant: "destructive" });
    } finally {
      setSeedingDemo(false);
    }
  };

  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${active ? "text-white shadow-sm" : "border border-border bg-card hover:border-primary hover:text-primary"}`}
      style={active ? { background: "var(--gradient-accent)" } : {}}
    >
      {label}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const toggleSold = async (product: Product) => {
    const currentMeta = auctionMetaMap[product.id] || { endAt: null, minBidStep: 50 };
    const nextSold = !(Boolean(currentMeta.isSold) || product.stock === 0);
    const updatedMeta: AuctionMeta = { ...currentMeta, isSold: nextSold };
    try {
      await saveAuctionMeta(product.id, updatedMeta);
      setAuctionMetaMap((prev) => ({ ...prev, [product.id]: updatedMeta }));
      toast({ title: nextSold ? "تم تحديد القطعة كمباعة (SOLD)" : "تم إعادة فتح القطعة للمزاد" });
    } catch {
      toast({ title: "تعذر تحديث حالة البيع", variant: "destructive" });
    }
  };

  const handleSeed12DemoProducts = async () => {
    setSeedingDemo(true);
    try {
      const now = Date.now();
      for (let i = 1; i <= 12; i++) {
        const hours = i % 2 === 0 ? 24 : 4;
        const isSold = i === 3 || i === 8;
        const productPayload = {
          name_ar: `قطعة أصلية #${i}`,
          description_ar: `قطعة حصرية من OnlyOne بنسخة واحدة 1/1 — رقم الإصدار #${i}.`,
          price: 1000 + i * 350,
          original_price: null,
          stock: isSold ? 0 : 1,
          category_id: selectedCategory === "all" ? categories[0]?.id || null : selectedCategory,
          is_active: true,
          is_featured: i <= 4,
          images: ["/demo-product.jpg"],
          updated_at: new Date().toISOString(),
        };
        const savedId = await saveAdminProduct(productPayload);
        await saveAuctionMeta(savedId, {
          endAt: new Date(now + (hours + i * 0.5) * 3600 * 1000).toISOString(),
          minBidStep: 50,
          durationLabel: hours === 4 ? "مزاد فلاش 4 ساعات" : "مزاد 24 ساعة",
          isSold,
        });
      }
      toast({ title: "تم إضافة 12 منتج تجريبي بنجاح!" });
      fetchProducts();
    } catch {
      toast({ title: "تعذر إضافة المنتجات التجريبية", variant: "destructive" });
    } finally {
      setSeedingDemo(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
