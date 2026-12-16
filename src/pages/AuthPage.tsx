import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Package, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { loginWithPassword, loginWithProvider, sendPasswordResetEmail, signupWithPassword, updatePassword } from "@/services/authService";

type AuthMode = "login" | "signup" | "forgot" | "reset";

const modeDescriptions: Record<AuthMode, string> = {
  login: "سجل دخولك لمتابعة طلباتك",
  signup: "إنشاء حساب جديد",
  forgot: "استعادة كلمة السر",
  reset: "اكتب كلمة سر جديدة",
};

function getAuthErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) return "الإيميل أو كلمة السر غير صحيحة، أو الحساب لم يتم إنشاؤه.";
  if (lower.includes("email not confirmed")) return "الإيميل لم يتم تأكيده. افتح رسالة التأكيد في Gmail الأول.";
  if (lower.includes("user already registered")) return "الحساب موجود بالفعل. سجل دخول أو استخدم نسيت كلمة السر.";
  if (lower.includes("signup disabled")) return "إنشاء الحسابات مقفول من إعدادات Supabase.";
  if (message) return message;
  return "حاول مرة أخرى.";
}

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    newPassword: "",
  });

  const { toast } = useToast();
  const navigate = useNavigate();
  const { storeName, storeLogoUrl } = useSiteSettings();

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    if (hash.get("type") === "recovery" || query.get("type") === "recovery") setMode("reset");
  }, []);

  const update = (key: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const run = async (work: () => Promise<void>) => {
    setLoading(true);
    try {
      await work();
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    run(async () => {
      try {
        await loginWithPassword(form.email, form.password);
        toast({ title: "أهلا بيك" });
        navigate("/");
      } catch (error) {
        toast({ title: "خطأ في تسجيل الدخول", description: getAuthErrorMessage(error), variant: "destructive" });
      }
    });
  };

  const handleSignup = (event: React.FormEvent) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast({ title: "كلمة السر غير متطابقة", variant: "destructive" });
      return;
    }
    if (form.password.length < 6) {
      toast({ title: "كلمة السر لازم تكون 6 أحرف على الأقل", variant: "destructive" });
      return;
    }

    run(async () => {
      try {
        const result = await signupWithPassword({
          email: form.email,
          password: form.password,
          fullName: form.fullName,
          redirectTo: `${window.location.origin}/auth`,
        });

        if (result.needsEmailConfirmation) {
          toast({ title: "تم إنشاء الحساب", description: "افتح Gmail واضغط على رابط تأكيد الإيميل، وبعدها سجل دخول." });
          setMode("login");
          return;
        }

        toast({ title: "تم إنشاء الحساب", description: `أهلا بيك في ${storeName}` });
        navigate("/");
      } catch (error) {
        toast({ title: "خطأ في إنشاء الحساب", description: getAuthErrorMessage(error), variant: "destructive" });
      }
    });
  };

  const handleForgot = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.email.trim()) {
      toast({ title: "اكتب الإيميل الأول", variant: "destructive" });
      return;
    }

    run(async () => {
      try {
        await sendPasswordResetEmail(form.email, `${window.location.origin}/auth`);
        toast({ title: "تم إرسال لينك إعادة التعيين", description: "افتح Gmail واضغط على الرابط لتغيير كلمة السر." });
        setMode("login");
      } catch (error) {
        toast({ title: "خطأ", description: getAuthErrorMessage(error), variant: "destructive" });
      }
    });
  };

  const handleResetPassword = (event: React.FormEvent) => {
    event.preventDefault();
    if (form.newPassword.length < 6) {
      toast({ title: "كلمة السر لازم تكون 6 أحرف على الأقل", variant: "destructive" });
      return;
    }

    run(async () => {
      try {
        await updatePassword(form.newPassword);
        toast({ title: "تم تغيير كلمة السر" });
        navigate("/");
      } catch (error) {
        toast({ title: "خطأ", description: getAuthErrorMessage(error), variant: "destructive" });
      }
    });
  };

  const handleProviderLogin = (provider: "google" | "facebook") => {
    loginWithProvider(provider, `${window.location.origin}/auth`);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl" style={{ background: "var(--gradient-accent)" }}>
            {storeLogoUrl ? <img src={storeLogoUrl} alt={storeName} className="h-full w-full object-cover" /> : <Package className="h-7 w-7 text-white" />}
          </div>
          <h1 className="text-2xl font-bold">{storeName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{modeDescriptions[mode]}</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <EmailField value={form.email} onChange={(value) => update("email", value)} />
              <PasswordField label="كلمة السر" value={form.password} show={showPassword} onToggle={() => setShowPassword((value) => !value)} onChange={(value) => update("password", value)} />
              <button type="button" onClick={() => setMode("forgot")} className="text-xs text-primary hover:underline">
                نسيت كلمة السر؟
              </button>
              <Button type="submit" className="w-full" disabled={loading} style={{ background: "var(--gradient-accent)" }}>
                {loading ? "جاري الدخول..." : "دخول"}
              </Button>
              <SocialLogin onProvider={handleProviderLogin} mode="login" />
              <p className="text-center text-sm text-muted-foreground">
                ليس لديك حساب؟{" "}
                <button type="button" onClick={() => setMode("signup")} className="font-medium text-primary hover:underline">
                  سجل الآن
                </button>
              </p>
            </form>
          )}

          {mode === "signup" && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label>الاسم</Label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="اسمك الكامل" value={form.fullName} onChange={(event) => update("fullName", event.target.value)} className="pr-9" required />
                </div>
              </div>
              <EmailField value={form.email} onChange={(value) => update("email", value)} />
              <PasswordField label="كلمة السر" value={form.password} show={showPassword} onToggle={() => setShowPassword((value) => !value)} onChange={(value) => update("password", value)} />
              <div className="space-y-2">
                <Label>تأكيد كلمة السر</Label>
                <Input type="password" placeholder="••••••••" value={form.confirmPassword} onChange={(event) => update("confirmPassword", event.target.value)} required />
              </div>
              <Button type="submit" className="w-full" disabled={loading} style={{ background: "var(--gradient-accent)" }}>
                {loading ? "جاري الإنشاء..." : "إنشاء الحساب"}
              </Button>
              <SocialLogin onProvider={handleProviderLogin} mode="signup" />
              <p className="text-center text-sm text-muted-foreground">
                لديك حساب؟{" "}
                <button type="button" onClick={() => setMode("login")} className="font-medium text-primary hover:underline">
                  سجل دخول
                </button>
              </p>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgot} className="space-y-4">
              <p className="text-sm text-muted-foreground">سنرسل لك لينك على Gmail لتغيير كلمة السر.</p>
              <EmailField value={form.email} onChange={(value) => update("email", value)} />
              <Button type="submit" className="w-full" disabled={loading} style={{ background: "var(--gradient-accent)" }}>
                {loading ? "جاري الإرسال..." : "إرسال لينك التغيير"}
              </Button>
              <BackButton onClick={() => setMode("login")} />
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <PasswordField label="كلمة السر الجديدة" value={form.newPassword} show={showPassword} onToggle={() => setShowPassword((value) => !value)} onChange={(value) => update("newPassword", value)} />
              <Button type="submit" className="w-full" disabled={loading} style={{ background: "var(--gradient-accent)" }}>
                {loading ? "جاري الحفظ..." : "حفظ كلمة السر"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function EmailField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="space-y-2">
      <Label>الإيميل</Label>
      <div className="relative">
        <Mail className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="email" placeholder="example@gmail.com" value={value} onChange={(event) => onChange(event.target.value)} className="pr-9" required />
      </div>
    </div>
  );
}

function PasswordField({ label, value, show, onToggle, onChange }: { label: string; value: string; show: boolean; onToggle: () => void; onChange: (value: string) => void }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="relative">
        <Lock className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input type={show ? "text" : "password"} placeholder="••••••••" value={value} onChange={(event) => onChange(event.target.value)} className="pr-9 pl-9" required />
        <button type="button" onClick={onToggle} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label={show ? "إخفاء كلمة السر" : "إظهار كلمة السر"}>
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function SocialLogin({ onProvider, mode }: { onProvider: (provider: "google" | "facebook") => void; mode: "login" | "signup" }) {
  const googleLabel = mode === "signup" ? "إنشاء حساب بجوجل" : "الدخول بجوجل";
  const facebookLabel = mode === "signup" ? "إنشاء حساب بفيسبوك" : "الدخول بفيسبوك";

  return (
    <>
      <div className="relative">
        <Separator />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">أو</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={() => onProvider("google")} className="gap-2 text-xs">
          {googleLabel}
        </Button>
        <Button type="button" variant="outline" onClick={() => onProvider("facebook")} className="gap-2 text-xs">
          {facebookLabel}
        </Button>
      </div>
    </>
  );
}

function BackButton({ onClick, label = "رجوع" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
      <ArrowRight className="h-4 w-4" />
      {label}
    </button>
  );
}
