import React from 'react';
import {
  ArrowLeft,
  ClipboardList,
  LogIn,
  MessageCircle,
  Share2,
  Sparkles,
  ShieldCheck,
  Target,
  Layers,
} from 'lucide-react';
import { COMPANY_CONTACT } from '../data/contactInfo';
import { TabId } from '../types/visiomark';

interface LandingWelcomeProps {
  isGuest: boolean;
  onNavigate: (tab: TabId) => void;
  onOpenAdAudit: () => void;
}

export const LandingWelcome: React.FC<LandingWelcomeProps> = ({
  isGuest,
  onNavigate,
  onOpenAdAudit,
}) => {
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:py-14">
      {/* Main Welcome Hero Card */}
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="mb-3 text-xs font-bold text-emerald-400">
              أهلاً بك في VisioMark · منظومة التصميم الإبداعي والتسويق القائم على النتائج
            </p>

            <h1 className="headline-balance mb-4 text-3xl font-black leading-[1.32] text-white sm:text-4xl lg:text-[2.75rem]">
              مرحباً بك في مكان يحوّل فكرتك
              <span className="mt-1 block bg-gradient-to-l from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
                إلى تصميم يبني ثقة ويحقق مبيعات حقيقية.
              </span>
            </h1>

            <p className="mb-7 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              سواء كنت تبدأ مشروعك الأول أو تطوّر علامة تجارية قائمة، نرحب بك في VisioMark. نجمع لك بين الهوية البصرية الثابتة (Brand DNA)، ومذكرة التفكير التسويقي لكل تصميم (Strategy Note)، ووضوح التعاقد والتواصل المباشر مع فريق الإدارة خطوة بخطوة.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('order')}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <span>ابدأ طلب تصميمك الآن</span>
                <ArrowLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenAdAudit}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-300 transition-colors hover:bg-emerald-500/20"
              >
                <Sparkles className="h-4 w-4" />
                <span>فحص إعلانك في 30 ثانية</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('survey')}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-5 py-3 text-sm font-bold text-indigo-200 transition-colors hover:bg-indigo-500/20"
              >
                <ClipboardList className="h-4 w-4" />
                <span>استبيان العميل</span>
              </button>

              {isGuest && (
                <button
                  type="button"
                  onClick={() => onNavigate('auth')}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 bg-[#090d16] px-5 py-3 text-sm font-bold text-slate-200 transition-colors hover:bg-slate-800"
                >
                  <LogIn className="h-4 w-4" />
                  <span>تسجيل الدخول / حساب عميل</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#090d16] p-5 text-center lg:col-span-4">
            <div className="mb-4 aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-700/80 shadow-xl">
              <img
                src="/assets/aistudio/Gemini_Generated_Image_atorobatorobator_7d94c2b9.jpg"
                alt="إدارة شركة VisioMark — محمود ومهند"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="text-lg font-black text-white">VisioMark</div>
            <div className="mt-1 text-xs font-bold text-emerald-400">
              إدارة: محمود & مهند
            </div>
            <div className="mt-3 w-full border-t border-slate-800 pt-3 text-xs text-slate-300">
              جاهزون لاستقبال استفسارك وتجهيز خطة التصميم المناسبة لمشروعك.
            </div>
          </div>
        </div>
      </div>

      {/* 3 Welcoming Pillars */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="mb-1.5 text-base font-extrabold text-white">
            01. تصميم مبني على هدف واضح
          </h2>
          <p className="text-xs leading-relaxed text-slate-400">
            كل تصميم يصدر مع بطاقة Strategy Note تشرح لماذا تم اختيار الألوان والعناصر والـ Hook البيعي لجمهورك.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Layers className="h-5 w-5" />
          </div>
          <h2 className="mb-1.5 text-base font-extrabold text-white">
            02. هوية ثابتة لبراندك (Brand DNA)
          </h2>
          <p className="text-xs leading-relaxed text-slate-400">
            نحفظ ألوان علامتك التجارية وخطوطها ونبرة كلامها لتظهر جميع حملاتك بشكل احترافي مترابط في السوق.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="mb-1.5 text-base font-extrabold text-white">
            03. عقد واضح وخيارات دفع مرنة
          </h2>
          <p className="text-xs leading-relaxed text-slate-400">
            ابدأ طلبك في 4 خطوات بسيطة: تفاصيل الطلب، توقيع العقد، اختيار الدفع كاش أو ائتمان، والتواصل لتأكيد السعر.
          </p>
        </div>
      </div>

      {/* Direct Visitor Contact Strip */}
      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-extrabold text-white">
            تحتاج استشارة سريعة قبل بدء الطلب؟
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            تواصل معنا مباشرة عبر واتساب الشركة أو صفحة فيسبوك الرسمية أو البريد الإلكتروني للإدارة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {COMPANY_CONTACT.whatsappNumbers.map((num) => (
            <a
              key={num.display}
              href={num.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span dir="ltr" className="font-mono-tabular">{num.display}</span>
            </a>
          ))}
          <a
            href={COMPANY_CONTACT.whatsappChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>قناة الواتساب</span>
          </a>
          <a
            href={COMPANY_CONTACT.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-xs font-bold text-sky-300 transition-colors hover:bg-sky-500/20"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>فيسبوك</span>
          </a>
        </div>
      </div>
    </section>
  );
};
