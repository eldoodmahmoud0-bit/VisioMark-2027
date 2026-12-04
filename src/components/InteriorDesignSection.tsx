import React, { useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Eye,
  Layers,
  Palette,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import efficientFlowImg from '../assets/images/interior_efficient_flow_cafe_1796384545530.jpg';
import luxuryLoungeImg from '../assets/images/interior_luxury_lounge_cafe_1796384546413.jpg';
import retailBoutiqueImg from '../assets/images/interior_retail_conversion_store_1796384546108.jpg';
import { PortfolioCategory } from '../types/visiomark';

interface InteriorDesignSectionProps {
  onRequestInteriorOrder: (
    category: Exclude<PortfolioCategory, 'الكل'>,
    brief: string
  ) => void;
}

interface InteriorRenderModel {
  id: string;
  code: string;
  title: string;
  englishTitle: string;
  spaceType: string;
  portfolioCategory: Exclude<PortfolioCategory, 'الكل'>;
  imageSrc: string;
  philosophy: string;
  smartDetails: string;
  clientMessage: string;
  materials: string;
  conversionFocus: string;
}

const INTERIOR_MODELS: InteriorRenderModel[] = [
  {
    id: 'efficient-cafe',
    code: 'النموذج الأول',
    title: 'كافيه "الطلب السريع والتدفق المريح"',
    englishTitle: 'The Efficient Flow Cafe',
    spaceType: 'كافيهات To-Go وخدمة سريعة',
    portfolioCategory: 'مطاعم وكافيهات',
    imageSrc: efficientFlowImg,
    philosophy:
      'تصميم كافيه عصري يركز على خدمة "To Go" وجلسات قصيرة بدون أي ازدحام عند المدخل.',
    smartDetails:
      'المسار من الباب إلى الكاشير واضح ومباشر (انسيابية الحركة)، مع توظيف لون VisioMark الأخضر الزمردي في الكاونتر والإضاءة فوق منطقة الطلب لجذب العين مباشرة، وخامات تعطي طاقة ونشاط (خشب فاتح ومعدن أسود).',
    clientMessage:
      'نصمم مساحات تزيد من كفاءة التشغيل وتقلل من وقت انتظار العميل، مما يرفع معدل دوران الطاولات.',
    materials: 'خشب بلوط فاتح · معدن أسود مطفي · إضاءة LED زمردية',
    conversionFocus: 'توجيه البصر فوراً نحو الكاشير ونقطة الاستلام',
  },
  {
    id: 'luxury-lounge',
    code: 'النموذج الثاني',
    title: 'لاونج "التجربة الفاخرة والبقاء الأطول"',
    englishTitle: 'The High-Ticket Lounge Experience',
    spaceType: 'كافيهات راقية واجتماعات',
    portfolioCategory: 'مطاعم وكافيهات',
    imageSrc: luxuryLoungeImg,
    philosophy:
      'مصمم لجذب الفئات الراقية واجتماعات الأعمال ورفع قيمة متوسط الفاتورة عبر الراحة والخصوصية.',
    smartDetails:
      'توزيع جلسات مخملية منحنية تفصل الضيوف بصرياً وتمنحهم خصوصية مريحة، مع إضاءة سقفية دافئة غير مباشرة وخشب جوز داكن ولمسات نحاسية تبطئ الإيقاع وتشجع على طلب إضافات وحلويات.',
    clientMessage:
      'هندسة الإضاءة والخامات ترفع القيمة المدركة لبراندك وتجعل الضيف يبقى أطول ويطلب أكثر.',
    materials: 'مخمل نيلي وداكن · خشب جوز · رخام ترافرتين · إضاءة دافئة',
    conversionFocus: 'تعظيم قيمة الفاتورة المتوسطة والولاء للمكان',
  },
  {
    id: 'retail-boutique',
    code: 'النموذج الثالث',
    title: 'متجر التجزئة "نقطة الجذب والتحويل"',
    englishTitle: 'The Retail Conversion Boutique',
    spaceType: 'متاجر ومعارض تجزئة',
    portfolioCategory: 'متاجر إلكترونية',
    imageSrc: retailBoutiqueImg,
    philosophy:
      'تحويل حركة المتسوق داخل المعرض إلى مسار بصري موجّه يبدأ بأقوى منتج وينتهي عند نقطة الدفع.',
    smartDetails:
      'جدار عرض مركزي مضاء (Hero Display Wall) لأعلى المنتجات ربحية أمام المدخل مباشرة، يتبعه مسار أرضي منحنٍ مطعّم بالنحاس يقود الخطوات تلقائياً نحو كاونتر دفع مضاء باللون الزمردي.',
    clientMessage:
      'نرسم مسار خطوات المتسوق بذكاء بصري يضاعف فرص التوقف أمام المنتجات ويزيد معدل الشراء الفعلي.',
    materials: 'تيرازو داكن · فواصل نحاسية · كاونتر حجري بإضاءة زمردية',
    conversionFocus: 'رفع معدل الشراء من الواجهة إلى نقطة الدفع',
  },
];

const STRATEGY_PRESETS = [
  {
    id: 'fast_cafe',
    label: 'كافيه طلب سريع (To-Go)',
    category: 'مطاعم وكافيهات' as Exclude<PortfolioCategory, 'الكل'>,
    avatar: 'شباب وموظفون يبحثون عن قهوة سريعة وجودة ثابتة في طريقهم للعمل.',
    journey: 'خط رؤية مباشر من الرصيف والباب إلى لوحة المنيو والكاشير بدون أي عوائق.',
    brandDna: 'خشب فاتح + معدن أسود + شريط إضاءة بلون البراند فوق نقطة الطلب.',
  },
  {
    id: 'upscale_lounge',
    label: 'كافيه / مطعم عائلات ولاونج',
    category: 'مطاعم وكافيهات' as Exclude<PortfolioCategory, 'الكل'>,
    avatar: 'عائلات راقية ورواد أعمال يقدّرون الهدوء والتصوير وتجربة الضيافة.',
    journey: 'مدخل ترحيبي هادئ ينتقل إلى جلسات متدرجة الخصوصية بعيداً عن ضوضاء الخدمة.',
    brandDna: 'خامات دافئة (خشب غامق + قماش فاخر) وإضاءة غير مباشرة تبرز تفاصيل المكان.',
  },
  {
    id: 'retail_shop',
    label: 'محل تجزئة / بوتيك منتجات',
    category: 'متاجر إلكترونية' as Exclude<PortfolioCategory, 'الكل'>,
    avatar: 'متسوقون يقارنون الجودة ويبحثون عن تجربة عرض منظمة وسهولة في التجربة.',
    journey: 'منطقة عرض نجمية في الواجهة ← مسار دائري على الأرفف ← نقطة دفع واضحة.',
    brandDna: 'إضاءة متحفية مركّزة على المنتجات الأكثر مبيعاً مع كاونتر دفع يرسّخ الشعار.',
  },
  {
    id: 'clinic_office',
    label: 'عيادة / مقر خدمات احترافي',
    category: 'عيادات وخدمات' as Exclude<PortfolioCategory, 'الكل'>,
    avatar: 'عملاء يبحثون عن الثقة الطبية أو المهنية والاطمئنان منذ الدقيقة الأولى.',
    journey: 'استقبال منظم بمقعد انتظار مريح وفصل صوتي وبصري تام عن غرف الاستشارة.',
    brandDna: 'ألوان هادئة نظيفة مع نقطة استقبال مضاءة تبرز الهوية البصرية والشهادات.',
  },
];

export const InteriorDesignSection: React.FC<InteriorDesignSectionProps> = ({
  onRequestInteriorOrder,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState(STRATEGY_PRESETS[0].id);
  const [zoomedModel, setZoomedModel] = useState<InteriorRenderModel | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const activePreset =
    STRATEGY_PRESETS.find((p) => p.id === selectedPresetId) || STRATEGY_PRESETS[0];

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero Split */}
      <div className="mb-10 grid grid-cols-1 items-stretch gap-8 rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="mb-3 text-xs font-bold text-emerald-400">
              التصميم الداخلي الاستراتيجي ونقطة التحويل · VisioMark Spatial Conversion
            </p>
            <h1 className="headline-balance mb-4 text-3xl font-black leading-[1.3] text-white sm:text-4xl">
              نحوّل المساحة التجارية إلى
              <span className="mt-1 block bg-gradient-to-l from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
                أداة بيعية صامتة تضاعف مبيعاتك.
              </span>
            </h1>
            <p className="mb-6 text-sm leading-relaxed text-slate-300 sm:text-base">
              نحن لا نضيف مجرد تنسيق مساحات جمالي، بل نصمم كل متر وإضاءة ومسار حركة بنفس عقلية التصميم الإعلاني: تسهيل قرار الشراء، تقليل التردد والانتظار، وربط العميل بهوية براندك من لحظة دخوله الباب.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onRequestInteriorOrder(
                  activePreset.category,
                  `طلب خدمة التصميم الداخلي الاستراتيجي ونقطة التحويل — نموذج مقترح: ${activePreset.label}`
                )
              }
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
            >
              <span>اطلب تنسيق ديكور مشروعك</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#090d16] lg:col-span-6">
          <div className="relative h-full min-h-[260px] w-full">
            {!brokenImages['hero'] ? (
              <img
                src={efficientFlowImg}
                alt="نموذج التصميم الداخلي الاستراتيجي — كافيه الطلب السريع"
                referrerPolicy="no-referrer"
                onError={() => setBrokenImages((prev) => ({ ...prev, hero: true }))}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center p-6 text-center text-slate-400">
                <Layers className="mb-2 h-8 w-8 text-emerald-400" />
                <div className="text-sm font-bold text-white">
                  التصميم الداخلي الاستراتيجي — VisioMark
                </div>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5">
              <div className="text-xs font-bold text-emerald-300">
                نموذج 3D تطبيقي · The Efficient Flow Cafe
              </div>
              <div className="mt-0.5 text-sm font-extrabold text-white">
                توجيه العين والحركة مباشرة نحو نقطة الطلب بإضاءة البراند
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Strategic Phases */}
      <div className="mb-10">
        <div className="mb-5">
          <h2 className="text-2xl font-black text-white sm:text-3xl">
            المراحل الثلاث لهندسة الفراغ البيعي
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            عند طلب خدمة تنسيق الديكور، يمر مشروعك بثلاث خطوات استراتيجية قبل التنفيذ:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <h3 className="mb-2 text-base font-extrabold text-white">
              01. تحليل الآفاتار (Avatar Analysis)
            </h3>
            <p className="text-xs leading-relaxed text-slate-400">
              دراسة دقيقة لشخصية العميل المثالي للمكان (شباب يبحث عن السرعة؟ عائلات راقية؟ رجال أعمال؟) لتحديد الراحة النفسية ونوع الجلسات والأجواء المناسبة له.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Compass className="h-5 w-5" />
            </div>
            <h3 className="mb-2 text-base font-extrabold text-white">
              02. هندسة رحلة العميل (Customer Journey Flow)
            </h3>
            <p className="text-xs leading-relaxed text-slate-400">
              تصميم مسارات الحركة داخل المكان لضمان وصول العميل إلى نقاط التحويل (الكاشير، منطقة العرض، أو كاونتر الطلب) بأريحية تامة وبدون تشتيت بصري.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Palette className="h-5 w-5" />
            </div>
            <h3 className="mb-2 text-base font-extrabold text-white">
              03. تطبيق الـ Brand DNA في المكان
            </h3>
            <p className="text-xs leading-relaxed text-slate-400">
              دمج ألوان العلامة التجارية، درجات الإضاءة الموجهة، والخامات في قلب المكان بحيث يصبح الديكور امتداداً حياً لإعلاناتك وهويتك الرقمية.
            </p>
          </div>
        </div>
      </div>

      {/* 3D Architectural Models Showcase */}
      <div className="mb-10">
        <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-black text-white sm:text-3xl">
              نماذج 3D البصرية حسب نوع المشروع
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              ثلاث فلسفات تصميم مختلفة توضح كيف يغيّر تنسيق المساحة والإضاءة سلوك المشتري:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {INTERIOR_MODELS.map((model) => {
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
                      <Layers className="mb-2 h-8 w-8 text-emerald-400" />
                      <div className="text-sm font-bold text-white">{model.title}</div>
                    </div>
                  )}
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-white">
                    <Eye className="h-3.5 w-3.5 text-emerald-400" />
                    <span>معاينة النموذج</span>
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-5 text-xs">
                  <div>
                    <div className="mb-1.5 flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="font-bold text-emerald-400">{model.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{model.spaceType}</span>
                    </div>

                    <h3 className="text-base font-extrabold text-white">{model.title}</h3>
                    <div className="font-mono-tabular mt-0.5 text-[11px] text-indigo-300">
                      {model.englishTitle}
                    </div>

                    <div className="mt-4 space-y-2.5 leading-relaxed text-slate-300">
                      <div>
                        <span className="font-bold text-white">الفلسفة: </span>
                        <span className="text-slate-400">{model.philosophy}</span>
                      </div>
                      <div className="border-t border-dashed border-slate-800 pt-2">
                        <span className="font-bold text-white">التفاصيل الذكية: </span>
                        <span className="text-slate-300">{model.smartDetails}</span>
                      </div>
                      <div className="border-t border-dashed border-slate-800 pt-2">
                        <span className="font-bold text-emerald-400">الرسالة للعميل: </span>
                        <span className="text-slate-200">{model.clientMessage}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-800 pt-4">
                    <div className="mb-3 text-[11px] text-slate-400">{model.materials}</div>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestInteriorOrder(
                          model.portfolioCategory,
                          `طلب تنسيق ديكور مشابه لنموذج "${model.title}" (${model.englishTitle}): ${model.philosophy}`
                        )
                      }
                      className="w-full whitespace-nowrap rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-indigo-500"
                    >
                      اطلب تصميم مشابه لمشروعك
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Interactive Space Conversion Planner */}
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-extrabold text-white">
              اكتشف خطة التنسيق الاستراتيجي المناسبة لمساحتك
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              اختر نوع مشروعك لنعرض لك تحليل الآفاتار ومسار الحركة والخامات المقترحة:
            </p>
          </div>
          <Sparkles className="h-5 w-5 shrink-0 text-emerald-400" />
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          {STRATEGY_PRESETS.map((preset) => {
            const active = preset.id === activePreset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedPresetId(preset.id)}
                className={`whitespace-nowrap shrink-0 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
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
              تحليل الآفاتار المقترح
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {activePreset.avatar}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
            <div className="mb-1 text-xs font-bold text-emerald-400">
              هندسة رحلة العميل
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {activePreset.journey}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
            <div className="mb-1 text-xs font-bold text-amber-300">
              الخامات والـ Brand DNA
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {activePreset.brandDna}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          <p className="text-xs text-slate-400">
            سنجهز لك تصوراً مبدئياً وخطة تنفيذ مخصصة لمساحة مشروعك.
          </p>
          <button
            type="button"
            onClick={() =>
              onRequestInteriorOrder(
                activePreset.category,
                `طلب تنسيق ديكور استراتيجي لـ "${activePreset.label}" — رحلة العميل: ${activePreset.journey}`
              )
            }
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
          >
            <span>احجز خدمة تنسيق الديكور الآن</span>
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
              <p className="max-w-lg text-slate-300">{zoomedModel.clientMessage}</p>
              <button
                type="button"
                onClick={() => {
                  const target = zoomedModel;
                  setZoomedModel(null);
                  onRequestInteriorOrder(
                    target.portfolioCategory,
                    `طلب تنسيق ديكور مشابه لنموذج "${target.title}" (${target.englishTitle})`
                  );
                }}
                className="whitespace-nowrap rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-500"
              >
                اطلب هذا النموذج لمشروعك
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
