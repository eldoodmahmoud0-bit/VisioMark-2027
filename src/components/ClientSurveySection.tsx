import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  MessageCircle,
  Palette,
  Sparkles,
  Star,
  Target,
  Wallet,
} from 'lucide-react';
import { COMPANY_CONTACT } from '../data/contactInfo';
import {
  ClientAccount,
  ClientSurvey,
  PortfolioCategory,
} from '../types/visiomark';

interface ClientSurveySectionProps {
  loggedInClient: ClientAccount | null;
  onSubmitSurvey: (
    payload: Omit<ClientSurvey, 'id' | 'createdAt'>
  ) => ClientSurvey;
  onStartOrderFromSurvey: (
    category: Exclude<PortfolioCategory, 'الكل'>,
    brief: string
  ) => void;
  onShowToast: (msg: string) => void;
}

const INDUSTRIES = [
  'مطاعم وكافيهات',
  'متاجر إلكترونية',
  'عيادات ومراكز طبية',
  'عقارات واستثمار',
  'تعليم وكورسات',
  'شركات وخدمات B2B',
  'أزياء وتجميل',
  'نشاط تجاري آخر',
];

const BUSINESS_STAGES = [
  { id: 'فكرة قيد الإطلاق', desc: 'نبدأ من الصفر ونحتاج بناء الهوية والانطلاقة' },
  { id: 'مشروع ناشئ (أقل من سنة)', desc: 'بدأنا البيع ونحتاج تثبيت الشكل وزيادة المبيعات' },
  { id: 'مشروع قائم يبحث عن توسع', desc: 'لدينا عملاء ونريد مضاعفة النتائج والحملات' },
  { id: 'براند كبير (إعادة تموضع)', desc: 'نرغب في تحديث الهوية وتطوير مستوى الإعلانات' },
];

const GOALS = [
  'زيادة المبيعات المباشرة والطلبات',
  'بناء هوية بصرية احترافية متناسقة',
  'جذب رسائل واستفسارات عملاء جدد (Leads)',
  'إطلاق منتج جديد أو افتتاح فرع',
  'رفع ثقة العملاء وتبرير السعر الأعلى',
  'تحسين نتائج الإعلانات وخفض التكلفة',
];

const CHALLENGES = [
  'التصميمات الحالية لا تجذب الانتباه ولا تعكس جودة المنتج',
  'تفاعل ضعيف أو رسائل بدون شراء فعلي',
  'ارتفاع سعر الرسالة الإعلانية دون عائد واضح',
  'غياب خطة محتوى وهوية ثابتة للبراند',
  'العميل يتردد بسبب غياب الثقة البصرية',
];

const AUDIENCE_TIERS = [
  { id: 'شبابي واقتصادي', desc: 'يركّز على السعر المنافس والعروض السريعة' },
  { id: 'فئة متوسطة وعائلات', desc: 'يبحث عن القيمة مقابل السعر والجودة الموثوقة' },
  { id: 'فئة راقية (VIP / Premium)', desc: 'يهتم بالفخامة والتفاصيل والانطباع الأول' },
  { id: 'شركات وأصحاب أعمال (B2B)', desc: 'يتخذ القرار بناءً على الاحترافية والأرقام' },
];

const BRAND_VIBES = [
  'فخم وراقي (Luxury)',
  'شبابي وحيوي (Bold)',
  'عملي وموثوق (Corporate)',
  'دافئ وقريب من الناس (Friendly)',
  'عصري وبسيط (Minimalist)',
  'مبتكر وجريء (Creative)',
];

const COLOR_PRESETS = [
  { label: 'نيلي وأخضر تقني', colors: ['#6366f1', '#10b981'] },
  { label: 'أسود وذهبي فاخر', colors: ['#111827', '#f59e0b'] },
  { label: 'أزرق موثوق وسماوي', colors: ['#1d4ed8', '#38bdf8'] },
  { label: 'عنابي وكريمي دافئ', colors: ['#be123c', '#fda4af'] },
  { label: 'أخضر طبيعي وهادئ', colors: ['#047857', '#6ee7b7'] },
  { label: 'بنفسجي إبداعي وبرتقالي', colors: ['#7c3aed', '#fb923c'] },
];

const BUDGET_OPTIONS = [
  'أقل من 3,000 ج.م / مشروع مبدئي',
  'من 3,000 إلى 7,000 ج.م شهرياً',
  'من 7,000 إلى 15,000 ج.م شهرياً',
  'أكثر من 15,000 ج.م شهرياً',
  'أفضل تحديد السعر بعد استشارة الإدارة',
];

const TIMELINES = [
  'فوري — خلال هذا الأسبوع',
  'خلال أسبوعين',
  'بداية الشهر القادم',
  'مرحلة تخطيط واستكشاف العروض',
];

const CHANNELS = [
  'واتساب',
  'مكالمة هاتفية',
  'البريد الإلكتروني',
  'اجتماع أونلاين (Zoom / Meet)',
];

function mapIndustryToPortfolioCategory(
  ind: string
): Exclude<PortfolioCategory, 'الكل'> {
  if (ind === 'مطاعم وكافيهات') return 'مطاعم وكافيهات';
  if (ind === 'متاجر إلكترونية' || ind === 'أزياء وتجميل') {
    return 'متاجر إلكترونية';
  }
  return 'عيادات وخدمات';
}

export const ClientSurveySection: React.FC<ClientSurveySectionProps> = ({
  loggedInClient,
  onSubmitSurvey,
  onStartOrderFromSurvey,
  onShowToast,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submittedSurvey, setSubmittedSurvey] = useState<ClientSurvey | null>(
    null
  );

  // Step 1
  const [fullName, setFullName] = useState(loggedInClient?.fullName || '');
  const [brandName, setBrandName] = useState(loggedInClient?.brandName || '');
  const [phone, setPhone] = useState(loggedInClient?.phone || '');
  const [email, setEmail] = useState(loggedInClient?.email || '');
  const [industry, setIndustry] = useState(INDUSTRIES[1]);
  const [businessStage, setBusinessStage] = useState(BUSINESS_STAGES[1].id);
  const [socialLinks, setSocialLinks] = useState('');

  // Step 2
  const [goals, setGoals] = useState<string[]>([GOALS[0], GOALS[1]]);
  const [biggestChallenge, setBiggestChallenge] = useState(CHALLENGES[0]);
  const [designQualityRating, setDesignQualityRating] = useState(3);
  const [messageClarityRating, setMessageClarityRating] = useState(3);
  const [conversionRating, setConversionRating] = useState(2);

  // Step 3
  const [targetAudience, setTargetAudience] = useState(AUDIENCE_TIERS[1].id);
  const [brandVibe, setBrandVibe] = useState<string[]>([BRAND_VIBES[4]]);
  const [preferredColors, setPreferredColors] = useState<string[]>(
    COLOR_PRESETS[0].colors
  );
  const [competitors, setCompetitors] = useState('');

  // Step 4
  const [monthlyBudget, setMonthlyBudget] = useState(BUDGET_OPTIONS[1]);
  const [timeline, setTimeline] = useState(TIMELINES[0]);
  const [preferredChannel, setPreferredChannel] = useState(CHANNELS[0]);
  const [notes, setNotes] = useState('');

  const [stepError, setStepError] = useState('');

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal)
        ? prev.length > 1
          ? prev.filter((g) => g !== goal)
          : prev
        : [...prev, goal]
    );
  };

  const toggleVibe = (vibe: string) => {
    setBrandVibe((prev) => {
      if (prev.includes(vibe)) {
        return prev.length > 1 ? prev.filter((v) => v !== vibe) : prev;
      }
      if (prev.length >= 2) {
        return [prev[1], vibe];
      }
      return [...prev, vibe];
    });
  };

  const handleNextStep = () => {
    setStepError('');
    if (step === 1) {
      if (fullName.trim().length < 3 || brandName.trim().length < 2) {
        setStepError('يرجى كتابة الاسم الكامل واسم البراند قبل المتابعة.');
        return;
      }
      if (phone.replace(/\s+/g, '').length < 10) {
        setStepError('يرجى إدخال رقم واتساب أو هاتف صحيح للتواصل.');
        return;
      }
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (step === 2) {
      if (goals.length === 0) {
        setStepError('اختر هدفاً واحداً على الأقل لمشروعك.');
        return;
      }
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (step === 3) {
      if (brandVibe.length === 0) {
        setStepError('اختر طابعاً تصميمياً واحداً على الأقل لبراندك.');
        return;
      }
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const computeDiagnosis = () => {
    const avgSelfScore =
      (designQualityRating + messageClarityRating + conversionRating) / 3;
    const goalBonus = Math.min(goals.length * 5, 20);
    const stageScore =
      businessStage.includes('كبير') || businessStage.includes('توسع')
        ? 25
        : businessStage.includes('ناشئ')
          ? 18
          : 12;
    const timelineBonus = timeline.includes('فوري') ? 15 : 10;
    const rawScore = Math.round(avgSelfScore * 9 + goalBonus + stageScore + timelineBonus);
    const readinessScore = Math.max(42, Math.min(96, rawScore));

    let recommendedPackage = 'باقة الانطلاقة وبناء Brand DNA';
    if (
      monthlyBudget.includes('15,000') ||
      monthlyBudget.includes('7,000') ||
      goals.length >= 3
    ) {
      recommendedPackage = 'باقة النمو المتكاملة (هوية + حملات إعلانية + Strategy Note)';
    } else if (designQualityRating <= 2) {
      recommendedPackage = 'باقة إعادة تأهيل التصميمات والـ Hooks الإعلانية';
    }

    return { readinessScore, recommendedPackage };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { readinessScore, recommendedPackage } = computeDiagnosis();

    const saved = onSubmitSurvey({
      clientId: loggedInClient?.id,
      fullName: fullName.trim(),
      brandName: brandName.trim(),
      phone: phone.trim(),
      email: email.trim() || 'غير مضاف',
      industry,
      businessStage,
      socialLinks: socialLinks.trim() || undefined,
      goals,
      biggestChallenge,
      designQualityRating,
      messageClarityRating,
      conversionRating,
      targetAudience,
      brandVibe,
      preferredColors,
      competitors: competitors.trim() || undefined,
      monthlyBudget,
      timeline,
      preferredChannel,
      notes: notes.trim() || undefined,
      readinessScore,
      recommendedPackage,
    });

    setSubmittedSurvey(saved);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buildSummaryText = (s: ClientSurvey) =>
    [
      `ملخص استبيان VisioMark — ${s.brandName}`,
      `العميل: ${s.fullName} (${s.phone})`,
      `المجال: ${s.industry} | المرحلة: ${s.businessStage}`,
      `الأهداف: ${s.goals.join('، ')}`,
      `أكبر تحدٍ: ${s.biggestChallenge}`,
      `الجمهور: ${s.targetAudience} | الطابع: ${s.brandVibe.join('، ')}`,
      `الميزانية: ${s.monthlyBudget} | البدء: ${s.timeline}`,
      `جاهزية البراند: ${s.readinessScore}% | الباقة المقترحة: ${s.recommendedPackage}`,
    ].join('\n');

  const handleCopyBrief = async () => {
    if (!submittedSurvey) return;
    try {
      await navigator.clipboard.writeText(buildSummaryText(submittedSurvey));
      onShowToast('تم نسخ ملخص الاستبيان الاحترافي.');
    } catch {
      onShowToast('تعذر النسخ التلقائي.');
    }
  };

  const resetFormForNew = () => {
    setSubmittedSurvey(null);
    setStep(1);
    setNotes('');
    setStepError('');
  };

  const stepTitles = [
    { num: 1 as const, label: 'هوية المشروع', icon: ClipboardList },
    { num: 2 as const, label: 'الأهداف والتحديات', icon: Target },
    { num: 3 as const, label: 'الجمهور والذوق البصري', icon: Palette },
    { num: 4 as const, label: 'الميزانية والخطة', icon: Wallet },
  ];

  if (submittedSurvey) {
    const primaryWa = COMPANY_CONTACT.whatsappNumbers[0];
    return (
      <section className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 lg:py-10">
        <div className="rounded-2xl border border-emerald-500/40 bg-[#111827] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 md:flex-row md:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-400">
                  تم استلام الاستبيان وإشعار الإدارة بنجاح
                </p>
                <h2 className="mt-1 text-2xl font-black text-white">
                  التقرير التشخيصي المبدئي — {submittedSurvey.brandName}
                </h2>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-500/40 bg-[#090d16] px-5 py-3 text-center">
              <div className="text-[11px] font-bold text-slate-400">
                مؤشر جاهزية البراند للنمو
              </div>
              <div className="font-mono-tabular mt-0.5 text-2xl font-black text-emerald-400">
                {submittedSurvey.readinessScore}%
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-[#090d16] p-5">
              <div className="mb-1 flex items-center gap-2 text-xs font-bold text-indigo-300">
                <Award className="h-4 w-4" />
                <span>المسار والباقة المقترحة لمشروعك</span>
              </div>
              <div className="mt-2 text-base font-extrabold text-white">
                {submittedSurvey.recommendedPackage}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                بناءً على تحديك الأساسي («{submittedSurvey.biggestChallenge}»)، سيعمل فريق الإدارة (محمود ومهند) على تجهيز مقترح تصميمي مخصص بطابع {submittedSurvey.brandVibe.join(' و ')}.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090d16] p-5 text-xs">
              <div className="mb-2 font-bold text-emerald-400">
                ملخص التقييم الذاتي الحالي
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-slate-300">
                  <span>جودة التصميمات الحالية</span>
                  <span className="font-mono-tabular font-bold text-white">
                    {submittedSurvey.designQualityRating} / 5
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>وضوح الرسالة للعميل</span>
                  <span className="font-mono-tabular font-bold text-white">
                    {submittedSurvey.messageClarityRating} / 5
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>قوة تحويل المتابعين لمبيعات</span>
                  <span className="font-mono-tabular font-bold text-white">
                    {submittedSurvey.conversionRating} / 5
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#090d16] p-5 text-xs sm:grid-cols-3">
            <div>
              <div className="text-slate-400">الأهداف المختارة</div>
              <div className="mt-1 font-bold text-white">
                {submittedSurvey.goals.join(' · ')}
              </div>
            </div>
            <div>
              <div className="text-slate-400">الميزانية والتوقيت</div>
              <div className="mt-1 font-bold text-white">
                {submittedSurvey.monthlyBudget} ({submittedSurvey.timeline})
              </div>
            </div>
            <div>
              <div className="text-slate-400">الألوان المفضلة</div>
              <div className="mt-1.5 flex items-center gap-2">
                {submittedSurvey.preferredColors.map((hex) => (
                  <span
                    key={hex}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#111827] px-2 py-1 font-mono-tabular text-[11px] text-slate-200"
                  >
                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{ backgroundColor: hex }}
                    />
                    {hex}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
            <a
              href={`${primaryWa.waLink}?text=${encodeURIComponent(
                buildSummaryText(submittedSurvey)
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              <span>إرسال التقرير لواتساب الإدارة</span>
            </a>

            <button
              type="button"
              onClick={() =>
                onStartOrderFromSurvey(
                  mapIndustryToPortfolioCategory(submittedSurvey.industry),
                  `استبيان "${submittedSurvey.brandName}": الأهداف (${submittedSurvey.goals.join('، ')}) — التحدي: ${submittedSurvey.biggestChallenge} — الطابع: ${submittedSurvey.brandVibe.join('، ')}`
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
            >
              <Sparkles className="h-4 w-4" />
              <span>تحويل الاستبيان إلى طلب تصميم</span>
            </button>

            <button
              type="button"
              onClick={handleCopyBrief}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090d16] px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>نسخ الملخص</span>
            </button>

            <button
              type="button"
              onClick={resetFormForNew}
              className="text-xs font-bold text-slate-400 hover:text-white"
            >
              تعبئة استبيان آخر
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold text-emerald-400">
            استبيان اكتشاف وتشخيص البراند — VisioMark Discovery Brief
          </p>
          <h2 className="mt-1 text-2xl font-black text-white sm:text-3xl">
            استبيان العميل الاحترافي
          </h2>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            4 خطوات سريعة تساعد فريق الإدارة على فهم علامتك التجارية وتجهيز خطة تصميم وتسويق دقيقة لمشروعك.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-2.5 text-xs">
          <span className="text-slate-400">التقدم الحالي: </span>
          <span className="font-mono-tabular font-extrabold text-emerald-400">
            الخطوة {step} من 4 ({step * 25}%)
          </span>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {stepTitles.map((item) => {
          const Icon = item.icon;
          const active = step === item.num;
          const completed = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num < step) {
                  setStep(item.num);
                  setStepError('');
                }
              }}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-right text-xs transition-colors ${
                active
                  ? 'border-indigo-500 bg-indigo-500/15 font-extrabold text-white'
                  : completed
                    ? 'border-emerald-500/35 bg-emerald-500/10 font-bold text-emerald-300'
                    : 'border-slate-800 bg-[#111827] text-slate-500'
              }`}
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : completed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                }`}
              >
                {completed ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
              </div>
              <div className="truncate">{item.label}</div>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8"
      >
        {stepError && (
          <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-bold text-rose-300">
            {stepError}
          </div>
        )}

        {/* STEP 1: Project Identity */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-extrabold text-white">
                1. بياناتك وهوية المشروع الأساسية
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                عرفنا بنفسك وبمجال مشروعك لنخصص الأسئلة والحلول لك.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="الاسم الثلاثي"
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  اسم البراند / النشاط التجاري *
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="مثال: متجر نور / مطعم الأصالة"
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  رقم الواتساب / الهاتف *
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010XXXXXXXX"
                  className="font-mono-tabular w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-right text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  البريد الإلكتروني (اختياري)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@brand.com"
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-right text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-200">
                مجال النشاط التجاري
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {INDUSTRIES.map((ind) => (
                  <button
                    key={ind}
                    type="button"
                    onClick={() => setIndustry(ind)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                      industry === ind
                        ? 'border-indigo-500 bg-indigo-500/20 text-white'
                        : 'border-slate-800 bg-[#090d16] text-slate-400 hover:text-white'
                    }`}
                  >
                    {ind}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-200">
                المرحلة الحالية للمشروع
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {BUSINESS_STAGES.map((stage) => (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setBusinessStage(stage.id)}
                    className={`rounded-xl border p-3.5 text-right transition-colors ${
                      businessStage === stage.id
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-slate-800 bg-[#090d16] hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-white">
                      {stage.id}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {stage.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-200">
                رابط صفحة فيسبوك / إنستغرام / الموقع (اختياري)
              </label>
              <input
                type="text"
                dir="ltr"
                value={socialLinks}
                onChange={(e) => setSocialLinks(e.target.value)}
                placeholder="https://facebook.com/yourbrand"
                className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-right text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* STEP 2: Goals & Challenges */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-extrabold text-white">
                2. الأهداف التسويقية والتحديات الحالية
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                حدد أولوياتك خلال الـ 90 يوم القادمة وقيم الوضع الحالي لحضورك الرقمي.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-200">
                ما أهم الأهداف التي تريد تحقيقها؟ (يمكنك اختيار أكثر من هدف)
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {GOALS.map((goal) => {
                  const selected = goals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleGoal(goal)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-right text-xs font-bold transition-colors ${
                        selected
                          ? 'border-indigo-500 bg-indigo-500/15 text-white'
                          : 'border-slate-800 bg-[#090d16] text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{goal}</span>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-200">
                ما أكبر تحدٍ يواجهك حالياً في التصميم أو التسويق؟
              </label>
              <div className="space-y-2">
                {CHALLENGES.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setBiggestChallenge(ch)}
                    className={`w-full rounded-xl border px-4 py-3 text-right text-xs font-bold transition-colors ${
                      biggestChallenge === ch
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-200'
                        : 'border-slate-800 bg-[#090d16] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090d16] p-5 space-y-4">
              <div className="text-xs font-extrabold text-white">
                تقييمك الذاتي لوضع براندك الحالي (من 1 ضعيف إلى 5 ممتاز)
              </div>

              {[
                {
                  label: 'مستوى وجاذبية التصميمات الحالية',
                  val: designQualityRating,
                  setter: setDesignQualityRating,
                },
                {
                  label: 'وضوح رسالتك البيعية للعميل في أول 3 ثوانٍ',
                  val: messageClarityRating,
                  setter: setMessageClarityRating,
                },
                {
                  label: 'معدل تحويل المشاهدين والمتابعين إلى عملاء فعليين',
                  val: conversionRating,
                  setter: setConversionRating,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col justify-between gap-2 border-t border-slate-800 pt-3 sm:flex-row sm:items-center"
                >
                  <span className="text-xs text-slate-300">{row.label}</span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => row.setter(star)}
                        aria-label={`${row.label}: ${star}`}
                        className={`rounded-lg border p-1.5 transition-colors ${
                          star <= row.val
                            ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
                            : 'border-slate-800 bg-[#111827] text-slate-600'
                        }`}
                      >
                        <Star className="h-4 w-4 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Audience & Brand Look */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-extrabold text-white">
                3. الجمهور المستهدف وشخصية البراند البصرية
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                تساعدنا هذه الاختيارات على صياغة ملف Brand DNA متكامل قبل بدء التصميم.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-200">
                شريحة العميل المستهدف الأساسية
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AUDIENCE_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setTargetAudience(tier.id)}
                    className={`rounded-xl border p-3.5 text-right transition-colors ${
                      targetAudience === tier.id
                        ? 'border-indigo-500 bg-indigo-500/15'
                        : 'border-slate-800 bg-[#090d16] hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-white">
                      {tier.id}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {tier.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-200">
                الطابع والشخصية البصرية المفضلة (اختر حتى 2)
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {BRAND_VIBES.map((vibe) => {
                  const selected = brandVibe.includes(vibe);
                  return (
                    <button
                      key={vibe}
                      type="button"
                      onClick={() => toggleVibe(vibe)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                        selected
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                          : 'border-slate-800 bg-[#090d16] text-slate-400 hover:text-white'
                      }`}
                    >
                      {vibe}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-200">
                توجّه الألوان المفضل لعلامتك التجارية
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {COLOR_PRESETS.map((preset) => {
                  const selected =
                    preferredColors[0] === preset.colors[0] &&
                    preferredColors[1] === preset.colors[1];
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPreferredColors(preset.colors)}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors ${
                        selected
                          ? 'border-indigo-500 bg-indigo-500/15 text-white'
                          : 'border-slate-800 bg-[#090d16] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span>{preset.label}</span>
                      <span className="flex items-center gap-1">
                        {preset.colors.map((c) => (
                          <span
                            key={c}
                            className="h-4 w-4 rounded-md border border-white/20"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-200">
                أبرز 2 منافسين أو براندات يعجبك أسلوبها (اختياري)
              </label>
              <input
                type="text"
                value={competitors}
                onChange={(e) => setCompetitors(e.target.value)}
                placeholder="مثال: اسم منافس أو براند تفضل أسلوب عرضه"
                className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* STEP 4: Budget, Timeline & Submit */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-extrabold text-white">
                4. الميزانية المتوقعة وخطة البدء والتواصل
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                خطوة أخيرة لتحديد العرض الأنسب لوقتك وميزانيتك.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-200">
                الميزانية التقريبية المخصصة للتصميم والتسويق
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BUDGET_OPTIONS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setMonthlyBudget(b)}
                    className={`rounded-xl border px-4 py-3 text-right text-xs font-bold transition-colors ${
                      monthlyBudget === b
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                        : 'border-slate-800 bg-[#090d16] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-bold text-slate-200">
                  التوقيت المستهدف للبدء
                </label>
                <div className="space-y-2">
                  {TIMELINES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTimeline(t)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold transition-colors ${
                        timeline === t
                          ? 'border-indigo-500 bg-indigo-500/15 text-white'
                          : 'border-slate-800 bg-[#090d16] text-slate-400 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-200">
                  الوسيلة المفضلة لرد الإدارة عليك
                </label>
                <div className="space-y-2">
                  {CHANNELS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setPreferredChannel(ch)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold transition-colors ${
                        preferredChannel === ch
                          ? 'border-indigo-500 bg-indigo-500/15 text-white'
                          : 'border-slate-800 bg-[#090d16] text-slate-400 hover:text-white'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-200">
                ملاحظات أو أفكار إضافية تود إخبار الإدارة بها (اختياري)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أي تفاصيل خاصة بالمنتجات، العروض الموسمية، أو متطلبات معينة..."
                className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4);
                setStepError('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090d16] px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>السابق</span>
            </button>
          ) : (
            <span />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
            >
              <span>التالي</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>إرسال الاستبيان والحصول على التقرير</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
};
