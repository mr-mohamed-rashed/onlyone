import { useState } from "react";
import { Bell, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import {
  extractEgyptianMobileDigits,
  isValidWhatsappPhone,
  saveVerifiedBidder,
  VerifiedBidder,
} from "@/services/bidderService";
import { requestAuctionNotificationPermission } from "@/services/notificationService";
import { notifyTelegram } from "@/services/telegramNotifyService";

interface BidderAuthModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: (bidder: VerifiedBidder) => void;
}

export function BidderAuthModal({ open, onClose, onVerified }: BidderAuthModalProps) {
  const { toast } = useToast();

  const [step, setStep] = useState<"details" | "verify">("details");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast({ title: "اكتب اسمك الكامل", variant: "destructive" });
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast({ title: "أدخل بريد إلكتروني صحيح", variant: "destructive" });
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

    if (!isSupabaseConfigured) {
      setStep("verify");
      return;
    }

    setSending(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: true,
          emailRedirectTo: window.location.href,
          data: {
            full_name: fullName.trim(),
            phone: `+${fullWhatsapp}`,
          },
        },
      });
      if (error) throw error;

      toast({
        title: "تم إرسال رابط التفعيل على إيميلك!",
        description: `افتح بريدك (${email.trim()}) واضغط على رابط الدخول (Sign in) للتوثيق الفوري.`,
      });
      setOtpToken("");
      setStep("verify");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "تعذر إرسال كود التفعيل";
      toast({
        title: "خطأ في إرسال الكود",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const verifyOtpCode = async (codeToVerify: string) => {
    const fullWhatsapp = `20${phone}`;

    if (isSupabaseConfigured) {
      if (codeToVerify.trim().length < 6) {
        toast({ title: "أدخل كود التفعيل المكون من 6 أرقام", variant: "destructive" });
        return;
      }

      setVerifying(true);
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          email: email.trim(),
          token: codeToVerify.trim(),
          type: "email",
        });
        if (error) throw error;

        if (data.user) {
          await supabase
            .from("profiles")
            .upsert(
              {
                id: data.user.id,
                full_name: fullName.trim(),
                phone: `+${fullWhatsapp}`,
              },
              { onConflict: "id" }
            );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "كود التفعيل غير صحيح أو منتهي الصلاحية";
        toast({
          title: "فشل التحقق من الكود",
          description: msg,
          variant: "destructive",
        });
        setVerifying(false);
        return;
      } finally {
        setVerifying(false);
      }
    }

    const notificationsGranted = await requestAuctionNotificationPermission();
    const bidder = saveVerifiedBidder({
      fullName: fullName.trim(),
      whatsappPhone: fullWhatsapp,
      notificationsEnabled: notificationsGranted,
    });

    void notifyTelegram({
      type: "signup",
      fullName: bidder.fullName,
      email: email.trim(),
      whatsappPhone: bidder.whatsappPhone,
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

  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await verifyOtpCode(otpToken);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-right text-lg font-extrabold">
            <ShieldCheck className="h-5 w-5 text-primary" />
            توثيق المزايد للمشاركة
          </DialogTitle>
        </DialogHeader>

        {step === "details" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <p className="text-xs leading-relaxed text-muted-foreground">
              لمنع التلاعب والمزايدات الوهمية، يتم إرسال كود تفعيل مجاني على بريدك الإلكتروني مع تسجيل رقم الواتساب للتواصل عند الفوز.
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
              <Label htmlFor="bidder-email">البريد الإلكتروني (لإرسال كود التفعيل)</Label>
              <Input
                id="bidder-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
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

            <Button
              type="submit"
              disabled={sending}
              className="h-11 w-full gap-2 rounded-xl bg-primary font-bold text-white hover:bg-primary/90"
            >
              <Mail className="h-4 w-4" />
              {sending ? "جاري الإرسال..." : "إرسال رابط التفعيل على الإيميل"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleConfirmOtp} className="space-y-4">
            <div
              className="rounded-xl border p-4 text-center"
              style={{ background: "hsl(var(--warm-50))", borderColor: "hsl(var(--warm-100))" }}
            >
              <p className="text-xs font-medium text-muted-foreground">تم إرسال رابط التفعيل إلى</p>
              <p dir="ltr" className="mt-1 font-mono text-sm font-extrabold text-foreground">
                {email}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-foreground/80">
                افتح بريدك الإلكتروني واضغط على <span className="font-mono text-primary">Sign in</span> وسيتم توثيق حسابك وإرجاعك للمزاد تلقائياً.
              </p>
            </div>

            {!isSupabaseConfigured && (
              <Button
                type="submit"
                disabled={verifying}
                className="h-11 w-full gap-2 rounded-xl bg-primary font-bold text-white hover:bg-primary/90"
              >
                <CheckCircle2 className="h-4 w-4" />
                تأكيد التفعيل والدخول للمزايدة
              </Button>
            )}

            {isSupabaseConfigured && (
              <div className="space-y-2 border-t border-border pt-3">
                <Label htmlFor="bidder-otp" className="text-xs text-muted-foreground">
                  أو أدخل الكود المكون من 6 أرقام إن وُجد في الرسالة:
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="bidder-otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    dir="ltr"
                    maxLength={8}
                    value={otpToken}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, "");
                      setOtpToken(clean);
                      if (clean.length === 6 && !verifying) {
                        void verifyOtpCode(clean);
                      }
                    }}
                    placeholder="123456"
                    className="h-10 text-center font-mono text-base font-extrabold tracking-[0.25em]"
                  />
                  <Button
                    type="submit"
                    disabled={verifying || otpToken.trim().length < 6}
                    className="h-10 rounded-xl bg-primary px-4 font-bold text-white hover:bg-primary/90"
                  >
                    {verifying ? "..." : "تأكيد"}
                  </Button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Bell className="h-3.5 w-3.5 text-primary" />
              <span>سيتم تفعيل إشعارات المتصفح المجانية لتنبيهك عند كسر سعرك</span>
            </div>

            <button
              type="button"
              onClick={() => setStep("details")}
              className="w-full text-center text-xs text-muted-foreground underline hover:text-foreground"
            >
              تعديل البيانات أو إعادة إرسال الكود
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
