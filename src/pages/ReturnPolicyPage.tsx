import { ArrowRight, RefreshCw, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StoreNavigation } from "@/components/store/StoreNavigation";
import { StoreFooter } from "@/components/store/StoreFooter";

export default function ReturnPolicyPage() {
  const navigate = useNavigate();

  const clauses = [
    "الإستبدال والإسترجاع حق مضمون لكل عملائنا وهو يشمل جميع المنتجات التي نعرضها على متجرنا.",
    "جميع المنتجات المعروضة على متجرنا قابلة لسياسة الإستبدال والإسترجاع وفق الشروط والأحكام المنصوص عليها في هذه الصفحة.",
    "يمكن الإرجاع أو الإستبدال إذا كان المنتج بنفس حالته الأصلية عند الشراء ومغلفاً بالغلاف الأصلي.",
    "يتم الموافقة على طلب الاستبدال أو الاسترجاع خلال 3 أيام عمل.",
    "في حالة الموافقة على طلب الاسترجاع والاستبدال يصل المندوب للعميل خلال 3-5 أيام عمل.",
    "يرجى إرسال رسالة عبر تطبيق الـ WhatsApp للرقم الموضح في بوليصة الشحن من أجل طلب الإسترجاع أو الإستبدال، أو التواصل معنا عبر صفحة اتصل بنا.",
    "يرجى تصوير المنتج وإرساله مع تحديد المدينة والعنوان ورقم الطلب ليتم إستبداله بمنتج آخر في حالة كان المنتج فاسداً أو به عيب معين، أو لا يعمل وفق المتفق عليه.",
    "يتم إسترجاع المبلغ للعميل كاملاً في حالة كان المنتج الذي توصل به مختلفاً تماماً عن وصف المنتج في صفحة المنتج بموقعنا.",
    "لسنا مسؤولين عن أي توقعات لإستعمال المنتجات من طرف العميل لم نذكرها بصفحة المنتج بموقعنا.",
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
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-foreground">سياسة الاستبدال والاسترجاع</h1>
              <p className="text-xs text-muted-foreground">منصة OnlyOne • ضمان حقوق العملاء</p>
            </div>
          </div>

          <ul className="space-y-4">
            {clauses.map((clause, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
                <span>{clause}</span>
              </li>
            ))}
          </ul>

          <div
            className="mt-8 flex items-center gap-2 rounded-xl border p-4 text-xs font-semibold"
            style={{
              background: "hsl(var(--warm-50))",
              borderColor: "hsl(var(--warm-100))",
              color: "hsl(var(--warm-600))",
            }}
          >
            <ShieldCheck className="h-4 w-4 flex-shrink-0" />
            <span>يرجى الاحتفاظ ببوليصة الشحن والغلاف الأصلي للمنتج عند طلب الاستبدال أو الاسترجاع.</span>
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
