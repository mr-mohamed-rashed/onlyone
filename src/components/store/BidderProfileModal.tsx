import { useEffect, useRef, useState } from "react";
import { Camera, Check, Trash2, User } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { updateVerifiedBidderProfile, VerifiedBidder } from "@/services/bidderService";

interface BidderProfileModalProps {
  open: boolean;
  bidder: VerifiedBidder | null;
  onClose: () => void;
  onUpdated: (bidder: VerifiedBidder) => void;
}

function resizeAvatarToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("تعذر قراءة الصورة"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("ملف الصورة غير صالح"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function BidderProfileModal({ open, bidder, onClose, onUpdated }: BidderProfileModalProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && bidder) {
      setFullName(bidder.fullName);
      setAvatarUrl(bidder.avatarUrl || null);
    }
  }, [open, bidder]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "تعذر تحميل الصورة",
        variant: "destructive",
      });
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast({ title: "أدخل الاسم أولاً", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      const updated = updateVerifiedBidderProfile({
        fullName: fullName.trim(),
        avatarUrl,
      });

      if (isSupabaseConfigured) {
        const { data: sessionData } = await supabase.auth.getSession();
        const userId = sessionData.session?.user?.id;
        if (userId) {
          await supabase
            .from("profiles")
            .update({
              full_name: fullName.trim(),
              avatar_url: avatarUrl,
            })
            .eq("id", userId);
        }
      }

      if (updated) {
        onUpdated(updated);
      }
      toast({ title: "تم حفظ بيانات البروفايل بنجاح" });
      onClose();
    } catch {
      toast({ title: "حدث خطأ أثناء الحفظ", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => (!nextOpen ? onClose() : undefined)}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right text-lg font-extrabold">تعديل الملف الشخصي</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-5 pt-2">
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-primary/30 bg-muted shadow-sm transition hover:border-primary"
                title="تغيير صورة البروفايل"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt={fullName || "Profile"} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-10 w-10 text-muted-foreground" />
                )}
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-black/55 py-1 text-white opacity-90 transition group-hover:bg-black/70">
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 rounded-full text-xs"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="h-3.5 w-3.5" />
                <span>{avatarUrl ? "تغيير الصورة" : "رفع صورة بروفايل"}</span>
              </Button>
              {avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1 rounded-full text-xs text-destructive hover:text-destructive"
                  onClick={() => setAvatarUrl(null)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف</span>
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bidder-profile-name">الاسم الظاهر</Label>
            <Input
              id="bidder-profile-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="اكتب اسمك"
              required
            />
          </div>

          {bidder?.whatsappPhone && (
            <div className="rounded-xl bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
              رقم الواتساب الموثّق: <span dir="ltr" className="font-mono font-semibold text-foreground">+{bidder.whatsappPhone}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" disabled={saving} className="gap-1.5">
              <Check className="h-4 w-4" />
              <span>{saving ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
