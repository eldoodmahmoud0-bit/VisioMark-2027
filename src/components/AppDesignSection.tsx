import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Layers,
  LayoutGrid,
  Smartphone,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react';
import appCommerceImg from '../assets/images/app_commerce_checkout_mockup_1796384878403.jpg';
import appBookingImg from '../assets/images/app_booking_loyalty_mockup_1796384879948.jpg';
import appSaasImg from '../assets/images/app_saas_dashboard_mockup_1796384879415.jpg';
import { PortfolioCategory } from '../types/visiomark';

interface AppDesignSectionProps {
  onRequestAppOrder: (
    category: Exclude<PortfolioCategory, 'الكل'>,
    brief: string
  ) => void;
}

interface AppShowcaseModel {
  id: string;
  code: string;
  title: string;
  englishTitle: string;
  appType: string;
  portfolioCategory: Exclude<PortfolioCategory, 'الكل'>;
  imageSrc: string;
  philosophy: string;
  smartDetails: string;
  clientMessage: string;
  stackAndSpecs: string;
  conversionFocus: string;
}

const APP_MODELS: AppShowcaseModel[] = [
  {
    id: 'commerce-checkout',
    code: 'النموذج الأول',
    title: 'تطبيق المتاجر "الطلب السريع والدفع في 3 خطوات"',
    englishTitle: 'Fast-Checkout Commerce App',
    appType: 'تطبيقات التجارة الإلكترونية والتوصيل',
    portfolioCategory: 'متاجر إلكترونية',
    imageSrc: appCommerceImg,
    philosophy:
      'تقليل الخطوات بين مشاهدة المنتج وإتمام الدفع إلى أقل عدد نقرات ممكنة لرفع نسبة إتمام السلة.',
    smartDetails:
      'تصميم بطاقات منتجات عالية التباين مع زر "أضف إلى السلة" باللون الزمردي الدافع للفعل، وبحث فوري ذكي، وسلة عائمة تدعم الدفع بضغطة واحدة وتتبع الشحنة لحظياً.',
    clientMessage:
      'واجهات مدروسة نفسياً لتقليل السلات المتروكة وتحويل زائر التطبيق إلى عميل متكرر الشراء.',
    stackAndSpecs: 'iOS & Android · إشعارات عروض ذكية · دفع إلكتروني متكامل',
    conversionFocus: 'رفع معدل إتمام الطلب وتقليل خطوات الدفع',
  },
  {
    id: 'booking-loyalty',
    code: 'النموذج الثاني',
    title: 'تطبيق الحجوزات والولاء "حجز فوري ونقاط عملاء"',
    englishTitle: 'Smart Booking & Loyalty App',
    appType: 'تطبيقات العيادات والمطاعم والخدمات',
    portfolioCategory: 'عيادات وخدمات',
    imageSrc: appBookingImg,
    philosophy:
      'تمكين العميل من حجز موعده أو طاولته في أقل من 30 ثانية مع نظام نقاط ولاء يربطه بالبراند.',
    smartDetails:
      'واجهة تقويم مرنة تُبرز المواعيد المتاحة فوراً بلون مميز، وملف عميل يحفظ السجل والتفضيلات، وتنبيهات تلقائية لتذكير العميل قبل الموعد لتقليل الإلغاء.',
    clientMessage:
      'يجعل تجربة الحجز سلسلة بدون مكالمات متكررة، ويرفع ولاء عملائك وعودتهم للخدمة تلقائياً.',
    stackAndSpecs: 'نظام مواعيد لحظي · بطاقة ولاء رقمية · تذكيرات تلقائية',
    conversionFocus: 'زيادة الحجوزات المباشرة وتكرار الزيارات',
  },
  {
    id: 'saas-operations',
    code: 'النموذج الثالث',
    title: 'تطبيق الإدارة والأعمال "لوحة تحكم ومتابعة حية"',
    englishTitle: 'Business Operations & SaaS App',
    appType: 'تطبيقات الويب والموبايل لإدارة الشركات',
    portfolioCategory: 'متاجر إلكترونية',
    imageSrc: appSaasImg,
    philosophy:
      'تحويل البيانات والطلبات اليومية المعقدة إلى شاشة واضحة تمنح فريقك وصاحب المشروع قراراً فورياً.',
    smartDetails:
      'دمج نسخة ويب متكاملة مع تطبيق جوال متزامن، تعرض مؤشرات المبيعات، حالات الطلبات، وتنبيهات المخزون والأداء بتسلسل بصري مريح للعين على الوضع الداكن.',
    clientMessage:
      'نبني لك أداة عمل احترافية تختصر ساعات الإدارة اليدوية وتمنح مشروعك انضباطاً وتوسعاً أسرع.',
    stackAndSpecs: 'Web App + Mobile App · صلاحيات فريق · تقارير أداء فورية',
    conversionFocus: 'تسريع القرار التشغيلي ووضوح مؤشرات النمو',
  },
];

const APP_BLUEPRINT_PRESETS = [
  {
    id: 'store_app',
    label: 'تطبيق متجر إلكتروني وتوصيل',
    category: 'متاجر إلكترونية' as Exclude<PortfolioCategory, 'الكل'>,
    uxJourney:
      'فتح التطبيق ← استعراض العروض الذكية ← صفحة منتج مقنعة ← الدفع السريع في 3 خطوات.',
    uiSystem:
      'واجهة خفيفة سريعة التصفح مع توحيد ألوان الـ Brand DNA وزر شراء ثابت واضح في كل شاشة.',
    deliverables:
      'تصميم UX/UI كامل (Figma) + نسخة تفاعلية قابلة للاختبار + ملفات التطوير لـ iOS و Android.',
  },
  {
    id: 'cafe_loyalty_app',
    label: 'تطبيق مطعم / كافيه ونظام ولاء',
    category: 'مطاعم وكافيهات' as Exclude<PortfolioCategory, 'الكل'>,
    uxJourney:
      'مسح المنيو السريع ← تخصيص الطلب (To-Go أو استلام) ← تجميع نقاط كاش باك ← إعادة الطلب بنقرة.',
    uiSystem:
      'صور شهية عالية الدقة على خلفية نظيفة مع إبراز وجبات التوصيل والأكثر طلباً لرفع قيمة الفاتورة.',
    deliverables:
      'تصميم تجربة الطلب والمنيو + شاشات بطاقة الولاء + ربط الإشعارات الترويجية.',
  },
  {
    id: 'clinic_service_app',
    label: 'تطبيق عيادة / مركز خدمات وحجوزات',
    category: 'عيادات وخدمات' as Exclude<PortfolioCategory, 'الكل'>,
    uxJourney:
      'اختيار التخصص أو الخدمة ← تحديد الموعد والفرع ← تأكيد فوري ← متابعة ملف الجلسات والتنبيهات.',
    uiSystem:
      'ألوان هادئة تبني الثقة المهنية مع خط واضح ومؤشرات تقدم بسيطة لتسهيل الاستخدام لكل الأعمار.',
    deliverables:
      'تدفق حجز المواعيد + بوابة المريض/العميل + لوحة إدارة المواعيد للفريق.',
  },
  {
    id: 'custom_platform',
    label: 'منصة رقمية أو تطبيق ويب مخصص (Web/SaaS)',
    category: 'عيادات وخدمات' as Exclude<PortfolioCategory, 'الكل'>,
    uxJourney:
      'تسجيل سريع ← إعداد مساحة العمل في دقيقة ← لوحة تحكم ذكية ← تقارير وإجراءات يومية مرنة.',
    uiSystem:
      'نظام تصميم متكامل (Design System) بمكونات قابلة للتوسع يدعم العربية RTL والإنجليزية بسلاسة.',
    deliverables:
      'هيكلة المعلومات (Wireframes) + واجهات UI كاملة للويب والجوال + دليل مكونات التطوير.',
  },
];

export const AppDesignSection: React.FC<AppDesignSectionProps> = ({
  onRequestAppOrder,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState(
    APP_BLUEPRINT_PRESETS[0].id
  );
  const [zoomedModel, setZoomedModel] = useState<AppShowcaseModel | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const activePreset =
    APP_BLUEPRINT_PRESETS.find((p) => p.id === selectedPresetId) ||
    APP_BLUEPRINT_PRESETS[0];

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero Split */}
      <div className="mb-10 grid grid-cols-1 items-stretch gap-8 rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="mb-3 text-xs font-bold text-indigo-400">
              تصميم وتطوير الأبلكيشن وتجربة المستخدم · VisioMark App Studio
            </p>
            <h1 className="headline-balance mb-4 text-3xl font-black leading-[1.3] text-white sm:text-4xl">
              نصمم لك أبلكيشن احترافي
              <span className="mt-1 block bg-gradient-to-l from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                يجذب العميل ويسهّل الشراء بضغطة زر.
              </span>
            </h1>
            <p className="mb-6 text-sm leading-relaxed text-slate-300 sm:text-base">
              لا نرسم شاشات جميلة فحسب، بل نهندس تطبيقات موبايل وويب (iOS, Android, Web App) مبنية على سلوك المستخدم العربي: سرعة وصول للخدمة، خطوات دفع أو حجز مختصرة، وربط كامل بهوية الـ Brand DNA الخاصة بمشروعك.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onRequestAppOrder(
                  activePreset.category,
                  `طلب خدمة تصميم أبلكيشن — الفئة المختارة: ${activePreset.label}`
                )
              }
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-500"
            >
              <span>اطلب تصميم أبلكيشن لمشروعك</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#090d16] lg:col-span-6">
          <div className="relative h-full min-h-[260px] w-full">
            {!brokenImages['hero'] ? (
              <img
                src={appCommerceImg}
                alt="نموذج تصميم أبلكيشن متجر إلكتروني بالعربية — VisioMark"
                referrerPolicy="no-referrer"
                onError={() =>
                  setBrokenImages((prev) => ({ ...prev, hero: true }))
                }
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center p-6 text-center text-slate-400">
                <Smartphone className="mb-2 h-8 w-8 text-indigo-400" />
                <div className="text-sm font-bold text-white">
                  تصميم الأبلكيشن وتجربة المستخدم — VisioMark
                </div>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5">
              <div className="text-xs font-bold text-emerald-300">
                واجهة عربية متكاملة RTL · UI/UX Design
              </div>
              <div className="mt-0.5 text-sm font-extrabold text-white">
                تصميم شاشات وتجربة مستخدم ترفع معدل الطلب والاحتفاظ بالعملاء
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Strategic App Engineering Phases */}
      <div className="mb-10">
        <div className="mb-5">
          <h2 className="text-2xl font-black text-white sm:text-3xl">
            كيف نبني تجربة الأبلكيشن في VisioMark؟
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            يمر مشروع التطبيق بثلاث مراحل هندسية واضحة تضمن سهولة الاستخدام وقوة التحويل:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Workflow className="h-5 w-5" />
            </div>
            <h3 className="mb-2 text-base font-extrabold text-white">
              01. خريطة الشاشات ورحلة المستخدم (UX Flow)
            </h3>
            <p className="text-xs leading-relaxed text-slate-400">
              رسم تدفق المستخدم من شاشة الترحيب حتى إتمام الطلب أو الحجز بأقل عدد نقرات، وتصميم Wireframes واضحة تمنع تشتت العميل.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <LayoutGrid className="h-5 w-5" />
            </div>
            <h3 className="mb-2 text-base font-extrabold text-white">
              02. تصميم واجهات UI بالـ Brand DNA
            </h3>
            <p className="text-xs leading-relaxed text-slate-400">
              تحويل الهيكلة إلى شاشات عصرية متناسقة مع ألوان وخطوط براندك، مع نموذج تفاعلي (Interactive Prototype) تجربه بيدك قبل التنفيذ.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="mb-2 text-base font-extrabold text-white">
              03. هندسة التحويل والتسليم للتطوير
            </h3>
            <p className="text-xs leading-relaxed text-slate-400">
              تجهيز دليل المكونات (Design System) ومواصفات الشاشات بدقة سواء لتنفيذ التطبيق مع فريقنا أو تسليمه جاهزاً لفرق التطوير.
            </p>
          </div>
        </div>
      </div>

      {/* 3 Showcase Models */}
      <div className="mb-10">
        <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-black text-white sm:text-3xl">
              نماذج تصميم التطبيقات حسب نوع المشروع
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              اضغط على أي نموذج لمعاينة الواجهات بالتفصيل وطلب تصميم مشابه لمشروعك:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {APP_MODELS.map((model) => {
            const imgBroken = Boolean(brokenImages[model.id]);
            return (
              <article
                key={model.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#111827]"
              >
                <button
                  type="button"
                  onClick={() => setZoomedModel(model)}
                  className="group relative aspect-[4/3] w-full overflow-hidden bg-[#090d16] text-right"
                >
                  {!imgBroken ? (
                    <img
                      src={model.imageSrc}
                      alt={`${model.title} — ${model.englishTitle}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [model.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-5 text-center">
                      <Layers className="mb-2 h-8 w-8 text-indigo-400" />
                      <div className="text-sm font-bold text-white">
                        {model.title}
                      </div>
                    </div>
                  )}
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-white">
                    <Eye className="h-3.5 w-3.5 text-emerald-400" />
                    <span>معاينة الشاشات</span>
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-5 text-xs">
                  <div>
                    <div className="mb-1.5 flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="font-bold text-indigo-400">
                        {model.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{model.appType}</span>
                    </div>

                    <h3 className="text-base font-extrabold text-white">
                      {model.title}
                    </h3>
                    <div className="font-mono-tabular mt-0.5 text-[11px] text-emerald-300">
                      {model.englishTitle}
                    </div>

                    <div className="mt-4 space-y-2.5 leading-relaxed text-slate-300">
                      <div>
                        <span className="font-bold text-white">الهدف: </span>
                        <span className="text-slate-400">{model.philosophy}</span>
                      </div>
                      <div className="border-t border-dashed border-slate-800 pt-2">
                        <span className="font-bold text-white">
                          المزايا والتصميم:{' '}
                        </span>
                        <span className="text-slate-300">
                          {model.smartDetails}
                        </span>
                      </div>
                      <div className="border-t border-dashed border-slate-800 pt-2">
                        <span className="font-bold text-emerald-400">
                          العائد للعميل:{' '}
                        </span>
                        <span className="text-slate-200">
                          {model.clientMessage}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-800 pt-4">
                    <div className="mb-3 text-[11px] text-slate-400">
                      {model.stackAndSpecs}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestAppOrder(
                          model.portfolioCategory,
                          `طلب تصميم أبلكيشن مشابه لنموذج "${model.title}" (${model.englishTitle}): ${model.philosophy}`
                        )
                      }
                      className="w-full whitespace-nowrap rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-indigo-500"
                    >
                      اطلب أبلكيشن مشابه لمشروعك
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Interactive App Blueprint Planner */}
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-extrabold text-white">
              صمّم مواصفات أبلكيشن مشروعك في ثوانٍ
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              اختر نوع التطبيق المناسب لنشاطك لنعرض لك رحلة المستخدم ومخرجات التصميم المقترحة:
            </p>
          </div>
          <Sparkles className="h-5 w-5 shrink-0 text-indigo-400" />
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          {APP_BLUEPRINT_PRESETS.map((preset) => {
            const active = preset.id === activePreset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedPresetId(preset.id)}
                className={`whitespace-nowrap shrink-0 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-200'
                    : 'border-slate-800 bg-[#090d16] text-slate-400 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
            <div className="mb-1 text-xs font-bold text-indigo-300">
              رحلة المستخدم المقترحة (UX Flow)
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {activePreset.uxJourney}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
            <div className="mb-1 text-xs font-bold text-emerald-400">
              فلسفة الواجهة والـ Brand DNA
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {activePreset.uiSystem}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
            <div className="mb-1 text-xs font-bold text-amber-300">
              مخرجات التسليم الجاهزة
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {activePreset.deliverables}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          <p className="text-xs text-slate-400">
            سنجهز لك خريطة الشاشات ونموذجاً أولياً واضحاً قبل بدء التنفيذ.
          </p>
          <button
            type="button"
            onClick={() =>
              onRequestAppOrder(
                activePreset.category,
                `طلب تصميم أبلكيشن (${activePreset.label}) — رحلة المستخدم: ${activePreset.uxJourney} | المخرجات: ${activePreset.deliverables}`
              )
            }
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
          >
            <span>احجز تصميم الأبلكيشن الآن</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Zoom Lightbox Modal */}
      {zoomedModel && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setZoomedModel(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-[#111827] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h4 className="text-base font-extrabold text-white">
                  {zoomedModel.title}
                </h4>
                <p className="text-xs text-emerald-400">
                  {zoomedModel.englishTitle} · {zoomedModel.conversionFocus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomedModel(null)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                إغلاق
              </button>
            </div>

            <div className="max-h-[65vh] overflow-auto bg-[#090d16] p-4 text-center">
              <img
                src={zoomedModel.imageSrc}
                alt={zoomedModel.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[58vh] rounded-xl object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-4 text-xs">
              <p className="max-w-lg text-slate-300">
                {zoomedModel.clientMessage}
              </p>
              <button
                type="button"
                onClick={() => {
                  const target = zoomedModel;
                  setZoomedModel(null);
                  onRequestAppOrder(
                    target.portfolioCategory,
                    `طلب تصميم أبلكيشن مشابه لنموذج "${target.title}" (${target.englishTitle})`
                  );
                }}
                className="whitespace-nowrap rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-500"
              >
                اطلب هذا التصميم لمشروعك
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
