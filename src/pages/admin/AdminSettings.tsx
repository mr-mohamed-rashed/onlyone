import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Image, LayoutDashboard, Palette, Store, Type, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { COLOR_THEMES } from "@/lib/siteThemes";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function AdminSettings() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const settings = useSiteSettings();

  const [brandNameInput, setBrandNameInput] = useState(settings.storeName);
  const [savingBrand, setSavingBrand] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [titleInput, setTitleInput] = useState(settings.heroTitle);
  const [subtitleInput, setSubtitleInput] = useState(settings.heroSubtitle);
  const [savingText, setSavingText] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [heroPreview, setHeroPreview] = useState<string | null>(null);
  const [uploadingProductsBanner, setUploadingProductsBanner] = useState(false);
  const [productsBannerPreview, setProductsBannerPreview] = useState<string | null>(null);

  const [savingFooter, setSavingFooter] = useState(false);
  const [footerInput, setFooterInput] = useState({
    description: settings.footerDescription,
    whatsappUrl: settings.footerWhatsappUrl,
    facebookUrl: settings.footerFacebookUrl,
    instagramUrl: settings.footerInstagramUrl,
    tiktokUrl: settings.footerTiktokUrl,
    youtubeUrl: settings.footerYoutubeUrl,
    telegramUrl: settings.footerTelegramUrl,
    email: settings.footerEmail,
    address: settings.footerAddress,
  });

  const logoFileRef = useRef<HTMLInputElement>(null);
  const heroFileRef = useRef<HTMLInputElement>(null);
  const productsBannerFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setBrandNameInput(settings.storeName);
  }, [settings.storeName]);

  useEffect(() => {
    setTitleInput(settings.heroTitle);
    setSubtitleInput(settings.heroSubtitle);
  }, [settings.heroTitle, settings.heroSubtitle]);

  useEffect(() => {
    setFooterInput({
      description: settings.footerDescription,
      whatsappUrl: settings.footerWhatsappUrl,
      facebookUrl: settings.footerFacebookUrl,
      instagramUrl: settings.footerInstagramUrl,
      tiktokUrl: settings.footerTiktokUrl,
      youtubeUrl: settings.footerYoutubeUrl,
      telegramUrl: settings.footerTelegramUrl,
      email: settings.footerEmail,
      address: settings.footerAddress,
    });
  }, [
    settings.footerDescription,
    settings.footerWhatsappUrl,
    settings.footerFacebookUrl,
    settings.footerInstagramUrl,
    settings.footerTiktokUrl,
    settings.footerYoutubeUrl,
    settings.footerTelegramUrl,
    settings.footerEmail,
    settings.footerAddress,
  ]);

  const previewFile = (file: File, setter: (value: string) => void) => {
    const reader = new FileReader();
    reader.onload = (ev) => setter(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    previewFile(file, setLogoPreview);
    setUploadingLogo(true);
    const url = await settings.uploadStoreLogo(file);
    setUploadingLogo(false);
    if (url) {
      setLogoPreview(null);
      toast({ title: "تم رفع لوجو المتجر" });
    } else {
      toast({ title: "فشل رفع لوجو المتجر", variant: "destructive" });
    }
    if (logoFileRef.current) logoFileRef.current.value = "";
  };

  const handleSaveBrand = async () => {
    setSavingBrand(true);
    await settings.updateBranding(brandNameInput);
    setSavingBrand(false);
    toast({ title: "تم حفظ اسم المتجر" });
  };

  const handleRemoveLogo = async () => {
    await settings.removeStoreLogo();
    setLogoPreview(null);
    toast({ title: "تم حذف لوجو المتجر" });
  };

  const handleSaveHeroText = async () => {
    setSavingText(true);
    await settings.updateHeroText(titleInput, subtitleInput);
    setSavingText(false);
    toast({ title: "تم حفظ نص الهيرو" });
  };

  const handleHeroChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    previewFile(file, setHeroPreview);
    setUploadingHero(true);
    const url = await settings.uploadHeroImage(file);
    setUploadingHero(false);
    if (url) {
      setHeroPreview(null);
      toast({ title: "تم رفع صورة الهيرو" });
    } else {
      toast({ title: "فشل رفع صورة الهيرو", variant: "destructive" });
    }
    if (heroFileRef.current) heroFileRef.current.value = "";
  };

  const handleRemoveHero = async () => {
    await settings.removeHeroImage();
    setHeroPreview(null);
    toast({ title: "تم حذف صورة الهيرو" });
  };

  const handleProductsBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    previewFile(file, setProductsBannerPreview);
    setUploadingProductsBanner(true);
    const url = await settings.uploadProductsBanner(file);
    setUploadingProductsBanner(false);
    if (url) {
      setProductsBannerPreview(null);
      toast({ title: "تم رفع صورة صفحة المنتجات" });
    } else {
      toast({ title: "فشل رفع صورة صفحة المنتجات", variant: "destructive" });
    }
    if (productsBannerFileRef.current) productsBannerFileRef.current.value = "";
  };

  const handleRemoveProductsBanner = async () => {
    await settings.removeProductsBanner();
    setProductsBannerPreview(null);
    toast({ title: "تم حذف صورة صفحة المنتجات" });
  };

  const handleSaveFooter = async () => {
    setSavingFooter(true);
    await settings.updateFooterContent(footerInput);
    setSavingFooter(false);
    toast({ title: "تم حفظ محتوى الفوتر" });
  };

  return (
    <ProtectedRoute adminOnly>
      <div className="min-h-screen bg-background">
        <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/admin")} className="text-muted-foreground hover:text-foreground">
              <LayoutDashboard className="w-5 h-5" />
            </button>
            <h1 className="font-bold text-lg">إعدادات الموقع</h1>
          </div>
          <button onClick={() => navigate("/")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <Store className="w-4 h-4" />
            الذهاب للمتجر
          </button>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-2xl space-y-8">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Image className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-base">هوية المتجر</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">اسم المتجر</label>
                <Input value={brandNameInput} onChange={(e) => setBrandNameInput(e.target.value)} placeholder="اسم المتجر" dir="rtl" />
                <p className="mt-1 text-xs text-muted-foreground">بيغير الاسم في الاب بار، الفوتر، والنص الصغير فوق الهيرو.</p>
              </div>

              {(settings.storeLogoUrl || logoPreview) && (
                <div className="relative flex items-center gap-3 rounded-lg border border-border p-3">
                  <img src={logoPreview || settings.storeLogoUrl!} alt="لوجو المتجر" className="w-14 h-14 rounded-full object-cover border border-border" />
                  <div className="min-w-0">
                    <p className="font-medium truncate">{brandNameInput || settings.storeName}</p>
                    <p className="text-xs text-muted-foreground">يظهر في الاب بار والفوتر</p>
                  </div>
                  <button onClick={handleRemoveLogo} className="mr-auto w-7 h-7 rounded-full bg-destructive text-white flex items-center justify-center hover:opacity-90">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {!settings.storeLogoUrl && !logoPreview && (
                <div
                  className="rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary transition-colors"
                  style={{ height: 120 }}
                  onClick={() => logoFileRef.current?.click()}
                >
                  <Upload className="w-8 h-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">اضغط لرفع لوجو المتجر</p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, WEBP</p>
                </div>
              )}

              <input ref={logoFileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleSaveBrand} disabled={savingBrand}>{savingBrand ? "جاري الحفظ..." : "حفظ الاسم"}</Button>
                <Button onClick={() => logoFileRef.current?.click()} disabled={uploadingLogo} variant="outline" className="gap-2">
                  <Upload className="w-4 h-4" />
                  {uploadingLogo ? "جاري الرفع..." : settings.storeLogoUrl ? "تغيير اللوجو" : "رفع لوجو"}
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Type className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-base">نص الهيرو</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">العنوان الرئيسي</label>
                <Input value={titleInput} onChange={(e) => setTitleInput(e.target.value)} placeholder="اكتب عنوان الهيرو" dir="rtl" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">الوصف</label>
                <Textarea value={subtitleInput} onChange={(e) => setSubtitleInput(e.target.value)} placeholder="اكتب وصف الهيرو" className="min-h-[100px]" dir="rtl" />
              </div>
              <Button onClick={handleSaveHeroText} disabled={savingText}>{savingText ? "جاري الحفظ..." : "حفظ النص"}</Button>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Type className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-base">محتوى الفوتر</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">وصف الفوتر</label>
                <Textarea
                  value={footerInput.description}
                  onChange={(e) => setFooterInput((p) => ({ ...p, description: e.target.value }))}
                  className="min-h-[90px]"
                  dir="rtl"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2">واتساب URL</label>
                  <Input value={footerInput.whatsappUrl} onChange={(e) => setFooterInput((p) => ({ ...p, whatsappUrl: e.target.value }))} dir="ltr" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">فيسبوك URL</label>
                  <Input value={footerInput.facebookUrl} onChange={(e) => setFooterInput((p) => ({ ...p, facebookUrl: e.target.value }))} dir="ltr" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">إنستجرام URL</label>
                  <Input value={footerInput.instagramUrl} onChange={(e) => setFooterInput((p) => ({ ...p, instagramUrl: e.target.value }))} dir="ltr" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">تيك توك URL</label>
                  <Input value={footerInput.tiktokUrl} onChange={(e) => setFooterInput((p) => ({ ...p, tiktokUrl: e.target.value }))} dir="ltr" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">يوتيوب URL</label>
                  <Input value={footerInput.youtubeUrl} onChange={(e) => setFooterInput((p) => ({ ...p, youtubeUrl: e.target.value }))} dir="ltr" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">تليجرام URL</label>
                  <Input value={footerInput.telegramUrl} onChange={(e) => setFooterInput((p) => ({ ...p, telegramUrl: e.target.value }))} dir="ltr" placeholder="https://t.me/your_channel" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">الإيميل</label>
                  <Input value={footerInput.email} onChange={(e) => setFooterInput((p) => ({ ...p, email: e.target.value }))} dir="ltr" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">العنوان</label>
                  <Input value={footerInput.address} onChange={(e) => setFooterInput((p) => ({ ...p, address: e.target.value }))} dir="rtl" />
                </div>
              </div>
              <Button onClick={handleSaveFooter} disabled={savingFooter}>{savingFooter ? "جاري الحفظ..." : "حفظ الفوتر"}</Button>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Upload className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-base">صورة الهيرو</h2>
            </div>
            {(settings.heroImageUrl || heroPreview) && (
              <div className="relative mb-4 rounded-lg overflow-hidden border border-border" style={{ height: 160 }}>
                <img src={heroPreview || settings.heroImageUrl!} alt="hero" className="w-full h-full object-cover object-center" />
                <button onClick={handleRemoveHero} className="absolute top-2 left-2 w-7 h-7 rounded-full bg-destructive text-white flex items-center justify-center hover:opacity-90">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            {!settings.heroImageUrl && !heroPreview && (
              <div className="mb-4 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary transition-colors" style={{ height: 120 }} onClick={() => heroFileRef.current?.click()}>
                <Upload className="w-8 h-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">اضغط لرفع صورة</p>
              </div>
            )}
            <input ref={heroFileRef} type="file" accept="image/*" className="hidden" onChange={handleHeroChange} />
            <Button onClick={() => heroFileRef.current?.click()} disabled={uploadingHero} variant="outline" className="gap-2">
              <Upload className="w-4 h-4" />
              {uploadingHero ? "جاري الرفع..." : settings.heroImageUrl ? "تغيير الصورة" : "رفع صورة"}
            </Button>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Upload className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-base">صورة صفحة المنتجات</h2>
            </div>
            {(settings.productsBannerUrl || productsBannerPreview) && (
              <div className="relative mb-4 rounded-lg overflow-hidden border border-border" style={{ height: 120 }}>
                <img src={productsBannerPreview || settings.productsBannerUrl!} alt="products banner" className="w-full h-full object-cover object-center" />
                <button onClick={handleRemoveProductsBanner} className="absolute top-2 left-2 w-7 h-7 rounded-full bg-destructive text-white flex items-center justify-center hover:opacity-90">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            {!settings.productsBannerUrl && !productsBannerPreview && (
              <div className="mb-4 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary transition-colors" style={{ height: 120 }} onClick={() => productsBannerFileRef.current?.click()}>
                <Upload className="w-8 h-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">اضغط لرفع صورة صفحة المنتجات</p>
              </div>
            )}
            <input ref={productsBannerFileRef} type="file" accept="image/*" className="hidden" onChange={handleProductsBannerChange} />
            <Button onClick={() => productsBannerFileRef.current?.click()} disabled={uploadingProductsBanner} variant="outline" className="gap-2">
              <Upload className="w-4 h-4" />
              {uploadingProductsBanner ? "جاري الرفع..." : settings.productsBannerUrl ? "تغيير الصورة" : "رفع صورة"}
            </Button>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Palette className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-base">ثيم الألوان</h2>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {COLOR_THEMES.map((theme) => (
                <button
                  key={theme.key}
                  onClick={() => settings.updateTheme(theme.key)}
                  className="relative flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all hover:scale-105"
                  style={{
                    borderColor: settings.themeKey === theme.key ? theme.preview : "hsl(var(--border))",
                    background: settings.themeKey === theme.key ? `${theme.preview}18` : "transparent",
                  }}
                >
                  <div className="w-10 h-10 rounded-full shadow-md" style={{ background: theme.preview }} />
                  <span className="text-xs font-medium">{theme.name}</span>
                  {settings.themeKey === theme.key && (
                    <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: theme.preview }}>
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
