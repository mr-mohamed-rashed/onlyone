import { ArrowRight, Gavel, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StoreNavigation } from "@/components/store/StoreNavigation";
import { StoreFooter } from "@/components/store/StoreFooter";

export default function TermsPage() {
  const navigate = useNavigate();

  const sections = [
    {
      title: "1. طبيعة القطع المعروضة (1/1)",
      body: "جميع القطع المعروضة في منصة OnlyOne هي قطع أصلية ومختارة بنسخة واحدة فقط (1/1). عند إتمام المزاد وبيع القطعة (SOLD)، لا تتوفر نسخة أخرى مطابقة منها.",
    },
    {
      title: "2. شروط المشاركة والمزايدة",
      body: "يشترط للمشاركة في أي مزاد توثيق الحساب بالاسم الكامل ورقم الواتساب الفعّال لمنع المزايدات الوهمية والتلاعب. كل مزايدة تُعد التزاماً جاداً بالشراء في حال رسو المزاد على المزايد.",
    },
    {
      title: "3. آلية احتساب الوقت والحد الأدنى للزيادة (منع القنص)",
      body: "يبدأ المزاد بالسعر الافتتاحي المحدد لكل قطعة، ويلتزم المزايد بالحد الأدنى للزيادة الموضح في صفحة القطعة. ولضمان العدالة ومنع القنص في الثواني الأخيرة، إذا تم وضع أي مزايدة خلال الدقيقة الأخيرة قبل انتهاء الوقت يتمدد المزاد تلقائياً 5 دقائق إضافية.",
    },
    {
      title: "4. إتمام البيع والشحن",
      body: "بعد انتهاء المزاد وفوز أعلى مزايد، يتم التواصل معه عبر رقم الواتساب الموثق لتأكيد عنوان التوصيل وإتمام الدفع والشحن المؤمّن. في حال عدم استجابة الفائز خلال 24 ساعة يحق للمنصة إلغاء الترسية أو التواصل مع المزايد التالي.",
    },
    {
      title: "5. منع التلاعب وإيقاف الحسابات",
      body: "تحتفظ إدارة OnlyOne بحق استبعاد أي مزايدة مشبوهة أو إيقاف أي حساب يثبت تقديمه بيانات غير صحيحة أو عدم التزامه بإتمام الشراء بعد الفوز بالمزاد.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <StoreNavigation />
      <main className="container mx-auto flex-1 px-4 py-8 pb-14">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-bold text-foreground hover:text-primary"
        >
          <ArrowRight className="h-4 w-4" />
          رجوع
        </button>

        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-white p-6 shadow-xs sm:p-8">
          <div className="mb-6 flex items-center gap-3 border-b border-border pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Gavel className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-foreground">شروط الاستخدام والمزايدة</h1>
              <p className="text-xs text-muted-foreground">منصة OnlyOne • قطعة واحدة 1/1</p>
            </div>
          </div>

          <div className="space-y-6">
            {sections.map((section) => (
              <div key={section.title} className="space-y-1.5">
                <h2 className="text-base font-extrabold text-foreground">{section.title}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{section.body}</p>
              </div>
            ))}
          </div>

          <div
            className="mt-8 flex items-center gap-2 rounded-xl border p-4 text-xs font-semibold"
            style={{
              background: "hsl(var(--warm-50))",
              borderColor: "hsl(var(--warm-100))",
              color: "hsl(var(--warm-600))",
            }}
          >
            <ShieldCheck className="h-4 w-4 flex-shrink-0" />
            <span>باستخدامك للمنصة ومشاركتك في أي مزاد، فإنك توافق على الالتزام بهذه الشروط.</span>
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
