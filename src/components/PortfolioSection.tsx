import React, { useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { CaseStudy, PortfolioCategory } from '../types/visiomark';

interface PortfolioSectionProps {
  caseStudies: CaseStudy[];
  onOrderSimilar: (category: Exclude<PortfolioCategory, 'الكل'>, note: string) => void;
  onStartFirstOrder: () => void;
}

const CATEGORIES: PortfolioCategory[] = [
  'الكل',
  'مطاعم وكافيهات',
  'متاجر إلكترونية',
  'عيادات وخدمات',
];

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  caseStudies,
  onOrderSimilar,
  onStartFirstOrder,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PortfolioCategory>('الكل');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filtered =
    selectedCategory === 'الكل'
      ? caseStudies
      : caseStudies.filter((item) => item.category === selectedCategory);

  const selectedCase = caseStudies.find((item) => item.id === activeCaseId) ?? null;

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            معرض الأعمال القائم على النتائج
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            كل مشروع معروض بنظام: المشكلة ← الحل التصميمي والتسويقي ← النتيجة بالأرقام
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] p-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#111827]/60 px-6 py-14 text-center">
          <FolderOpen className="mx-auto mb-3 h-10 w-10 text-slate-500" />
          <h3 className="text-lg font-extrabold text-white">
            لا توجد مشاريع مضافة في معرض النتائج بعد
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
            تم تصفير المعرض ليعرض نتائج عملاء حقيقيين فقط. يمكن لإدارة الشركة إضافة دراسات الحالة المعتمدة من لوحة الإدارة، أو يمكنك بدء طلب تصميم جديد الآن.
          </p>
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onStartFirstOrder}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
            >
              اطلب تصميمك الآن
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const showImg = Boolean(item.imageUrl && !brokenImages[item.id]);
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#111827]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#090d16]">
                  {showImg ? (
                    <img
                      src={item.imageUrl}
                      alt={item.brandName}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full flex-col justify-between p-5"
                      style={{
                        background: `radial-gradient(circle at 20% 20%, ${item.accentHex}28, transparent 60%), #0d1322`,
                      }}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{item.category}</span>
                        <span className="font-mono-tabular">{item.timeframe}</span>
                      </div>
                      <div>
                        <div
                          className="mb-1 text-xs font-bold"
                          style={{ color: item.accentHex }}
                        >
                          {item.serviceLine}
                        </div>
                        <div className="text-xl font-black text-white">
                          {item.brandName}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.timeframe}</span>
                    </div>

                    <h3 className="mb-3 text-lg font-extrabold text-white">
                      {item.brandName}
                    </h3>

                    <div className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                      <div>
                        <span className="font-bold text-slate-100">المشكلة: </span>
                        <span className="text-slate-400">{item.problem}</span>
                      </div>
                      <div className="border-t border-dashed border-slate-800 pt-2">
                        <span className="font-bold text-slate-100">الحل: </span>
                        <span className="text-slate-300">{item.solution}</span>
                      </div>
                      <div className="border-t border-dashed border-slate-800 pt-2">
                        <span className="font-bold text-slate-100">النتيجة: </span>
                        <span className="font-extrabold text-emerald-400 tabular-nums">
                          {item.resultMetric}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-slate-800 pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveCaseId(item.id)}
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 transition-colors hover:bg-slate-800"
                    >
                      كشف حساب Strategy & A/B
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOrderSimilar(
                          item.category,
                          `أرغب في تصميم مشابه لحالة "${item.brandName}" (${item.serviceLine})`
                        )
                      }
                      className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-indigo-500"
                    >
                      اطلب مشابه
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedCase && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveCaseId(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <p className="text-xs font-semibold text-indigo-400">
                  {selectedCase.category} · {selectedCase.serviceLine}
                </p>
                <h3 className="mt-1 text-xl font-black text-white">
                  {selectedCase.brandName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCaseId(null)}
                className="rounded-lg border border-slate-700 px-3 py-1 text-xs font-bold text-slate-300 hover:bg-slate-800"
              >
                إغلاق
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
                <div className="mb-1 text-xs font-bold text-indigo-300">
                  بطاقة كشف حساب التصميم (Strategy Note)
                </div>
                <p className="leading-relaxed text-slate-300">{selectedCase.strategyNote}</p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
                <div className="mb-1 text-xs font-bold text-emerald-400">
                  نتيجة اختبار الإعلانات (A/B Testing)
                </div>
                <p className="leading-relaxed text-slate-300">{selectedCase.abSummary}</p>
                <p className="mt-2 font-extrabold text-emerald-400 tabular-nums">
                  العائد النهائي: {selectedCase.resultMetric}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const cat = selectedCase.category;
                  const title = selectedCase.brandName;
                  setActiveCaseId(null);
                  onOrderSimilar(cat, `أرغب في تطبيق نفس استراتيجية "${title}" لمشروعي.`);
                }}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                اطلب تنفيذ استراتيجية مشابهة
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
