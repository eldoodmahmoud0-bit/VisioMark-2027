import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { AuditAnalysis, AuditGoal, TabId } from '../types/visiomark';
import { analyzeAdCopy } from '../utils/adAuditEngine';

interface HomeSectionProps {
  onNavigate: (tab: TabId) => void;
  onAuditRun: () => void;
  onStartOrderFromAudit: (brief: string, service: string) => void;
}

const SAMPLE_AD_BY_GOAL: Record<AuditGoal, string> = {
  sales: 'متوفر لدينا تشكيلة ملابس شتوية جديدة بأسعار مميزة جداً، تواصل معنا الآن للطلب.',
  leads: 'احجز جلسة فحص في عيادتنا الآن بأفضل الأسعار، لمزيد من التفاصيل ابعت رسالة.',
  awareness: 'إحنا براند متخصص في القهوة المختصة والمشروبات الطازجة يومياً في قلب المدينة.',
};

export const HomeSection: React.FC<HomeSectionProps> = ({
  onNavigate,
  onAuditRun,
  onStartOrderFromAudit,
}) => {
  const [goal, setGoal] = useState<AuditGoal>('sales');
  const [adText, setAdText] = useState<string>('');
  const [analysis, setAnalysis] = useState<AuditAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleRunAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adText.trim().length < 10) {
      setErrorMsg('اكتب جملة إعلانك أو فكرته (10 أحرف على الأقل) عشان نقدر نحللها بدقة.');
      return;
    }
    setErrorMsg('');
    const result = analyzeAdCopy(adText, goal);
    setAnalysis(result);
    onAuditRun();
  };

  const handleFillExample = () => {
    setErrorMsg('');
    setAdText(SAMPLE_AD_BY_GOAL[goal]);
  };

  const toneBadgeStyles: Record<AuditAnalysis['verdictTone'], string> = {
    danger: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
    warning: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    success: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  };

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero Split */}
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="mb-3 text-sm font-bold text-indigo-400">
            VisioMark · منظومة التصميم الإبداعي والتسويق القائم على النتائج
          </p>

          <h1 className="headline-balance mb-5 text-3xl font-black leading-[1.3] text-slate-50 sm:text-4xl lg:text-[2.85rem]">
            الـ AI يقدر يطلع لك صورة في ثانية..
            <span className="mt-1 block bg-gradient-to-l from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
              بس الصورة لوحدها مبتقفلش بيعة.
            </span>
          </h1>

          <p className="mb-7 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            إحنا بنجمع بين التصميم الذكي، سيكولوجية التسويق، وأرقام الأداء في مكان واحد — عشان كل تصميم يشتغل لحساب مبيعاتك ويبني براند يفضل عايش في السوق.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('order')}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <span>اطلب تصميمك الآن (عقد + تسعير مباشر)</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('portfolio')}
              className="rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-bold text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
            >
              شوف نتائج العملاء بالأرقام
            </button>
          </div>
        </div>

        {/* 30s Ad Roaster Tool */}
        <div className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827]/95 p-6">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-400">
                <span className="font-bold text-emerald-400">أداة جذب العميل · فحص فوري</span>
                <button
                  type="button"
                  onClick={handleFillExample}
                  className="font-semibold text-indigo-400 underline-offset-4 hover:underline"
                >
                  تجربة مثال جاهز
                </button>
              </div>
              <h2 className="mb-1.5 text-xl font-extrabold text-white">
                فحص إعلانك في 30 ثانية
              </h2>
              <p className="mb-5 text-sm text-slate-400">
                اكتب جملة إعلانك أو فكرته الحالية، واختار هدفك عشان نوضح لك نقاط الضعف وإزاي نحوله لتصميم يبيع.
              </p>

              <form onSubmit={handleRunAudit} className="space-y-4">
                <div>
                  <label
                    htmlFor="auditGoal"
                    className="mb-1.5 block text-sm font-bold text-slate-200"
                  >
                    هدف الإعلان / البوست
                  </label>
                  <select
                    id="auditGoal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as AuditGoal)}
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition-colors focus:border-indigo-500"
                  >
                    <option value="sales">زيادة المبيعات المباشرة</option>
                    <option value="leads">جلب رسائل واستفسارات العملاء</option>
                    <option value="awareness">انتشار البراند وبناء الثقة</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="auditText"
                    className="mb-1.5 block text-sm font-bold text-slate-200"
                  >
                    اكتب نص أو فكرة إعلانك الحالية
                  </label>
                  <textarea
                    id="auditText"
                    rows={3}
                    value={adText}
                    onChange={(e) => setAdText(e.target.value)}
                    placeholder="مثال: متوفر لدينا تشكيلة ملابس جديدة بأسعار مميزة جداً، تواصل معنا الآن..."
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-indigo-500"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-rose-400">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>تحليل الإعلان فوراً</span>
                </button>
              </form>
            </div>

            {analysis && (
              <div className="mt-5 border-t border-slate-800 pt-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${toneBadgeStyles[analysis.verdictTone]}`}
                  >
                    {analysis.verdictTone === 'success' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    <span>{analysis.verdictTitle}</span>
                  </span>
                  <span className="font-mono-tabular text-sm font-bold text-slate-200">
                    {analysis.score} / 100
                  </span>
                </div>

                <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                  {analysis.weaknesses.map((w, idx) => (
                    <li key={idx}>• {w}</li>
                  ))}
                </ul>

                <div className="rounded-xl border border-slate-800 bg-[#090d16] p-3 text-xs space-y-1.5">
                  <p className="font-bold text-indigo-300">
                    Hook مقترح: <span className="font-normal text-slate-200">{analysis.recommendedHook}</span>
                  </p>
                  <p className="font-bold text-emerald-400">
                    توجيه التصميم: <span className="font-normal text-slate-300">{analysis.designDirection}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onStartOrderFromAudit(
                      `نتيجة فحص الإعلان (${analysis.score}/100):\nالنص الأصلي: ${adText}\nالهدف: ${goal}\nالتوجيه المقترح: ${analysis.recommendedHook}`,
                      analysis.suggestedService
                    )
                  }
                  className="w-full rounded-xl border border-indigo-500/40 bg-indigo-600/15 px-4 py-2.5 text-xs font-bold text-indigo-200 transition-colors hover:bg-indigo-600/25"
                >
                  حوّل هذا التحليل إلى طلب تصميم وعقد الآن
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3 Pillars Row */}
      <div className="mt-8 grid grid-cols-1 gap-4 border-y border-slate-800/80 py-6 md:grid-cols-3">
        <div className="px-2">
          <div className="text-xs font-semibold text-slate-400">بطاقة كشف حساب التصميم</div>
          <div className="mt-1 font-mono-tabular text-lg font-extrabold text-indigo-300">
            Strategy Note
          </div>
          <p className="mt-1 text-xs text-emerald-400">كل عنصر ولون في التصميم له سبب تسويقي مكتوب</p>
        </div>
        <div className="border-t border-slate-800/80 pt-4 md:border-r md:border-t-0 md:pr-6 md:pt-0">
          <div className="text-xs font-semibold text-slate-400">اختبار الإعلانات الميداني</div>
          <div className="mt-1 font-mono-tabular text-lg font-extrabold text-emerald-400">
            A/B Testing
          </div>
          <p className="mt-1 text-xs text-slate-300">قرارات بالمؤشرات وتكلفة الرسالة مش بالتخمين</p>
        </div>
        <div className="border-t border-slate-800/80 pt-4 md:border-r md:border-t-0 md:pr-6 md:pt-0">
          <div className="text-xs font-semibold text-slate-400">هوية ثابتة لكل عميل</div>
          <div className="mt-1 font-mono-tabular text-lg font-extrabold text-amber-400">
            Brand DNA
          </div>
          <p className="mt-1 text-xs text-slate-300">ألوان، خطوط، شريحة جمهور، ونبرة كلام موحّدة</p>
        </div>
      </div>

      {/* Why Us vs AI */}
      <div className="mt-12">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-white">
            ليه إحنا مختلفين عن أي حد بيعمل تصميمات عشوائية بالـ AI؟
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            الفرق بين "صورة جميلة" وبين "منظومة تسويق بتجيب زباين وفلوس"
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <h3 className="mb-2 text-base font-extrabold text-white">
              01. سيكولوجية البيع مش شكل وبس
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              بنصمم بحيث عين الزبون تروح على الـ Hook والعرض أولاً، والرسالة تخاطب مشكلة حقيقية عند جمهورك في السوق.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <h3 className="mb-2 text-base font-extrabold text-white">
              02. ربط التصميم بالأرقام (A/B)
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              بنقارن نسختين من التصميم في الإعلانات ونشوف مين جاب رسائل أكتر وتكلفة أقل، فتدفع في الكسبان بس.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <h3 className="mb-2 text-base font-extrabold text-white">
              03. سرعة الـ AI + لمسة بشرية
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              نستخدم أدوات الذكاء الاصطناعي لتسريع الأفكار والموك أب، مع لمسة إبداعية، كابشن بيعي، ومتابعة حملات حقيقية.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
