import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StoreNavigation } from "@/components/store/StoreNavigation";
import { StoreFooter } from "@/components/store/StoreFooter";

export default function ShippingPolicyPage() {
  const navigate = useNavigate();

  const shippingMethods = [
    {
      title: "أمانة إكسبريس",
      description:
        "خدمة تضمن لكم تسليم الإرساليات إلى العنوان المطلوب في مدة تتراوح بين 3 أيام و7 أيام نحو الاتجاهات الرئيسية.",
    },
    {
      title: "مسؤول الشحن",
      description:
        "متجرنا يتعاقد مع مجموعة من مسؤولي الشحن بمجموعة من المدن يقومون بإيصال المنتجات في مدة تتراوح بين يوم و3 أيام.",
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
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-foreground">سياسة الشحن</h1>
              <p className="text-xs text-muted-foreground">منصة OnlyOne • الشحن والتوصيل</p>
            </div>
          </div>

          <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
            بعد تأكيد عملية الشراء، نقوم بشحن وإرسال المنتج عبر الطريقة التي قمتم باختيارها، إما عبر مسؤول الشحن الخاص بنا أو عبر خدمة أمانة إكسبريس.
          </p>

          <h2 className="mb-4 text-lg font-extrabold text-foreground">طرق الشحن:</h2>

          <div className="space-y-4">
            {shippingMethods.map((method) => (
              <div key={method.title} className="rounded-xl border border-border bg-muted/30 p-4">
                <h3 className="text-base font-extrabold text-foreground">{method.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{method.description}</p>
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
            <span>سيتم تأكيد تفاصيل العنوان وموعد التسليم عبر الواتساب فور ترسية المزاد.</span>
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
