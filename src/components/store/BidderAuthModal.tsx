import { useState } from "react";
import { Bell, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useToast } from "@/hooks/use-toast";
import {
  buildWhatsappVerificationUrl,
  extractEgyptianMobileDigits,
  generateVerificationCode,
  isValidWhatsappPhone,
  saveVerifiedBidder,
  VerifiedBidder,
} from "@/services/bidderService";
import { requestAuctionNotificationPermission } from "@/services/notificationService";

interface BidderAuthModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: (bidder: VerifiedBidder) => void;
}

export function BidderAuthModal({ open, onClose, onVerified }: BidderAuthModalProps) {
  const { footerWhatsappUrl } = useSiteSettings();
  const { toast } = useToast();

  const [step, setStep] = useState<"details" | "verify">("details");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [openedWhatsapp, setOpenedWhatsapp] = useState(false);

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast({ title: "اكتب اسمك الكامل", variant: "destructive" });
      return;
    }
    const fullWhatsapp = `20${phone}`;
    if (!isValidWhatsappPhone(fullWhatsapp)) {
      toast({
        title: "رقم الواتساب غير صحيح",
        description: "أدخل 10 أرقام بعد +20 (مثال: 10xxxxxxxx)",
        variant: "destructive",
      });
      return;
    }

    setOtpCode(generateVerificationCode());
    setOpenedWhatsapp(false);
    setStep("verify");
  };

  const handleOpenWhatsapp = () => {
    const url = buildWhatsappVerificationUrl(footerWhatsappUrl, otpCode, fullName.trim());
    window.open(url, "_blank", "noopener,noreferrer");
    setOpenedWhatsapp(true);
  };

  const handleConfirmVerification = async () => {
    const notificationsGranted = await requestAuctionNotificationPermission();
    const bidder = saveVerifiedBidder({
      fullName: fullName.trim(),
      whatsappPhone: `20${phone}`,
      notificationsEnabled: notificationsGranted,
    });

    toast({
      title: "تم توثيق حسابك بنجاح!",
      description: notificationsGranted
        ? "يمكنك الآن المزايدة وستصلك إشعارات فورية مجاناً عند أي مزايدة جديدة."
        : "يمكنك الآن المزايدة على جميع القطع.",
    });

    setStep("details");
    onVerified(bidder);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-right text-lg font-extrabold">
            <ShieldCheck className="h-5 w-5 text-primary" />
            توثيق المزايد عبر الواتساب
          </DialogTitle>
        </DialogHeader>

        {step === "details" ? (
          <form onSubmit={handleDetailsSubmit} className="space-y-4">
            <p className="text-xs leading-relaxed text-muted-foreground">
              لمنع التلاعب والمزايدات الوهمية، يجب تسجيل اسمك ورقم الواتساب وتأكيده لمرة واحدة قبل وضع أي مزايدة.
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="bidder-name">الاسم الكامل</Label>
              <Input
                id="bidder-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثال: أحمد محمود"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bidder-phone">رقم الواتساب</Label>
              <div
                dir="ltr"
                className="flex h-10 w-full items-center overflow-hidden rounded-xl border border-input bg-background ring-offset-background focus-within:ring-2 focus-within:ring-primary/40"
              >
                <span className="flex h-full select-none items-center border-r border-input bg-muted/60 px-3 font-mono text-sm font-bold text-foreground">
                  +20
                </span>
                <input
                  id="bidder-phone"
                  type="tel"
                  inputMode="numeric"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(extractEgyptianMobileDigits(e.target.value))}
                  placeholder="10xxxxxxxx"
                  maxLength={10}
                  className="h-full flex-1 bg-transparent px-3 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  required
                />
              </div>
            </div>

            <Button type="submit" className="h-11 w-full rounded-xl bg-primary font-bold text-white hover:bg-primary/90">
              متابعة لتأكيد الواتساب
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <div
              className="rounded-xl border p-4 text-center"
              style={{ background: "hsl(var(--warm-50))", borderColor: "hsl(var(--warm-100))" }}
            >
              <p className="text-xs font-medium text-muted-foreground">كود التفعيل الخاص بك</p>
              <p className="mt-1 font-mono text-2xl font-black tracking-[0.25em] text-foreground">{otpCode}</p>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                أرسل هذا الكود لواتساب المتجر لتأكيد رقمك مجاناً بدون أي رسوم
              </p>
            </div>

            <Button
              type="button"
              onClick={handleOpenWhatsapp}
              className="h-11 w-full gap-2 rounded-xl bg-[#25D366] font-bold text-white hover:bg-[#20bd5a]"
            >
              <MessageCircle className="h-5 w-5" />
              إرسال كود التفعيل عبر واتساب
            </Button>

            <Button
              type="button"
              variant={openedWhatsapp ? "default" : "outline"}
              onClick={handleConfirmVerification}
              className={`h-11 w-full gap-2 rounded-xl font-bold ${
                openedWhatsapp ? "bg-primary text-white hover:bg-primary/90" : ""
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              تأكيد التفعيل والدخول للمزايدة
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Bell className="h-3.5 w-3.5 text-primary" />
              <span>سيتم تفعيل إشعارات المتصفح المجانية لتنبيهك عند كسر سعرك</span>
            </div>

            <button
              type="button"
              onClick={() => setStep("details")}
              className="w-full text-center text-xs text-muted-foreground underline hover:text-foreground"
            >
              تعديل الاسم أو رقم الواتساب
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
