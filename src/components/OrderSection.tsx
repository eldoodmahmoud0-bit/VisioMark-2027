import React, { useEffect, useState } from 'react';
import { Check, Copy, FileText, CreditCard, Banknote, ArrowRight, ArrowLeft, MessageCircle, Share2 } from 'lucide-react';
import {
  ClientAccount,
  OrderProject,
  PaymentMethod,
  PortfolioCategory,
} from '../types/visiomark';
import { SERVICE_OPTIONS } from '../data/seedData';
import { COMPANY_CONTACT } from '../data/contactInfo';

interface OrderSectionProps {
  loggedInClient: ClientAccount | null;
  prefillBrief?: string;
  prefillCategory?: Exclude<PortfolioCategory, 'الكل'>;
  prefillService?: string;
  onOrderStarted: () => void;
  onCreateOrder: (
    order: Omit<
      OrderProject,
      | 'id'
      | 'trackingCode'
      | 'createdAt'
      | 'stage'
      | 'assignedPartner'
      | 'strategyNote'
      | 'abComparison'
      | 'clientApprovalStatus'
      | 'quotedPriceEgp'
      | 'paymentStatus'
    >
  ) => OrderProject;
  onGoToClientPortal: (orderId: string) => void;
  onShowToast: (msg: string) => void;
}

const STEP_LABELS = [
  '1. تفاصيل الطلب',
  '2. الموافقة على العقد',
  '3. كاش أو ائتمان',
  '4. التواصل والسعر',
];

export const OrderSection: React.FC<OrderSectionProps> = ({
  loggedInClient,
  prefillBrief,
  prefillCategory,
  prefillService,
  onOrderStarted,
  onCreateOrder,
  onGoToClientPortal,
  onShowToast,
}) => {
  const [step, setStep] = useState<number>(1);
  const [hasTrackedStart, setHasTrackedStart] = useState(false);

  const [clientName, setClientName] = useState(loggedInClient?.fullName || '');
  const [brandName, setBrandName] = useState(loggedInClient?.brandName || '');
  const [phone, setPhone] = useState(loggedInClient?.phone || '');
  const [category, setCategory] = useState<Exclude<PortfolioCategory, 'الكل'>>(
    prefillCategory || 'متاجر إلكترونية'
  );
  const [serviceType, setServiceType] = useState(
    prefillService || SERVICE_OPTIONS[0]
  );
  const [brief, setBrief] = useState(prefillBrief || '');
  const [primaryColor, setPrimaryColor] = useState('#6366f1');
  const [secondaryColor, setSecondaryColor] = useState('#0f172a');
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('مباشرة ومقنعة بالأرقام');

  const [contractAccepted, setContractAccepted] = useState(false);
  const [signatureName, setSignatureName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

  const [formError, setFormError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<OrderProject | null>(null);

  useEffect(() => {
    if (loggedInClient) {
      setClientName((prev) => prev || loggedInClient.fullName);
      setBrandName((prev) => prev || loggedInClient.brandName);
      setPhone((prev) => prev || loggedInClient.phone);
    }
  }, [loggedInClient]);

  useEffect(() => {
    if (prefillBrief) setBrief(prefillBrief);
    if (prefillCategory) setCategory(prefillCategory);
    if (prefillService) setServiceType(prefillService);
  }, [prefillBrief, prefillCategory, prefillService]);

  const markStartIfNeeded = () => {
    if (!hasTrackedStart) {
      setHasTrackedStart(true);
      onOrderStarted();
    }
  };

  const handleNextFromStep1 = () => {
    markStartIfNeeded();
    if (!clientName.trim() || !brandName.trim()) {
      setFormError('يرجى إدخال اسم العميل واسم البراند للمتابعة.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (cleanPhone.length < 10) {
      setFormError('يرجى إدخال رقم واتساب/هاتف صحيح (10 أرقام على الأقل).');
      return;
    }
    if (brief.trim().length < 15) {
      setFormError('يرجى كتابة نبذة واضحة عن المطلوب (15 حرفاً على الأقل).');
      return;
    }
    setFormError('');
    if (!signatureName) {
      setSignatureName(clientName.trim());
    }
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    if (!contractAccepted) {
      setFormError('يجب الموافقة على بنود العقد أولاً قبل الانتقال لاختيار الدفع.');
      return;
    }
    if (signatureName.trim().length < 3) {
      setFormError('يرجى كتابة الاسم الثلاثي أو التوقيع الإلكتروني لتوثيق العقد.');
      return;
    }
    setFormError('');
    setStep(3);
  };

  const handleConfirmOrder = () => {
    const newOrder = onCreateOrder({
      clientId: loggedInClient?.id,
      clientName: clientName.trim(),
      brandName: brandName.trim(),
      phone: phone.trim(),
      category,
      serviceType,
      brief: brief.trim(),
      brandDna: {
        primaryColor,
        secondaryColor,
        typography: 'Cairo Bold + خطوط عرض واضحة',
        audience: audience.trim() || 'الجمهور المستهدف في السوق المحلي',
        tone: tone.trim(),
      },
      contractSigned: true,
      contractSignedAt: new Date().toISOString().slice(0, 10),
      paymentMethod,
    });

    setCreatedOrder(newOrder);
    setStep(4);
    onShowToast(`تم تسجيل الطلب والعقد برقم متابعة ${newOrder.trackingCode}`);
  };

  const handleCopySummary = async () => {
    if (!createdOrder) return;
    const summaryText = [
      `طلب تصميم جديد — VisioMark`,
      `رقم المتابعة: ${createdOrder.trackingCode}`,
      `العميل: ${createdOrder.clientName} (${createdOrder.brandName})`,
      `الهاتف: ${createdOrder.phone}`,
      `الخدمة: ${createdOrder.serviceType}`,
      `طريقة الدفع المختارة: ${createdOrder.paymentMethod === 'cash' ? 'كاش / تحويل مباشر' : 'ائتمان / تقسيط مرن'}`,
      `العقد: موقع إلكترونياً (${createdOrder.contractSignedAt})`,
      `التفاصيل: ${createdOrder.brief}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      onShowToast('تم نسخ ملخص الطلب والعقد للتواصل مع الإدارة');
    } catch {
      onShowToast('رقم المتابعة: ' + createdOrder.trackingCode);
    }
  };

  const handleResetNewOrder = () => {
    setCreatedOrder(null);
    setStep(1);
    setClientName(loggedInClient?.fullName || '');
    setBrandName(loggedInClient?.brandName || '');
    setPhone(loggedInClient?.phone || '');
    setBrief('');
    setContractAccepted(false);
    setSignatureName('');
    setFormError('');
  };

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            بوابة طلب التصميم والعقد وطريقة الدفع
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            امشِ في 4 خطوات واضحة: تفاصيل الطلب ← الموافقة على العقد ← اختيار كاش أو ائتمان ← التواصل لمعرفة السعر
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 sm:p-7">
          <div className="mb-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {STEP_LABELS.map((label, idx) => {
              const num = idx + 1;
              const isCurrent = step === num;
              const isDone = step > num || (num === 4 && createdOrder !== null);
              return (
                <div
                  key={label}
                  className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-colors ${
                    isDone
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : isCurrent
                        ? 'border-indigo-500 bg-indigo-500/15 text-white'
                        : 'border-slate-800 bg-[#090d16] text-slate-400'
                  }`}
                >
                  {label}
                </div>
              );
            })}
          </div>

          {formError && (
            <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-bold text-rose-300">
              {formError}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-200">
                    اسم العميل / المسؤول
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="الاسم الكامل"
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-200">
                    اسم البراند / المشروع
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="اسم المشروع"
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-200">
                    رقم الواتساب / الهاتف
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
                  <label className="mb-1.5 block text-xs font-bold text-slate-200">
                    القطاع التجاري
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Exclude<PortfolioCategory, 'الكل'>)
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  >
                    <option value="مطاعم وكافيهات">مطاعم وكافيهات</option>
                    <option value="متاجر إلكترونية">متاجر إلكترونية</option>
                    <option value="عيادات وخدمات">عيادات وخدمات</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-200">
                  نوع الخدمة المطلوبة
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-200">
                  تفاصيل الطلب والهدف البيعي
                </label>
                <textarea
                  rows={3}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="اشرح العرض أو المنتج والهدف من التصميم..."
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
                <div className="mb-3 text-xs font-extrabold text-indigo-300">
                  ملف الهوية المبدئي (Brand DNA)
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      الألوان المفضلة
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        aria-label="اللون الأساسي"
                        className="h-9 w-12 cursor-pointer rounded border border-slate-700 bg-transparent"
                      />
                      <input
                        type="color"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        aria-label="اللون الثانوي"
                        className="h-9 w-12 cursor-pointer rounded border border-slate-700 bg-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      الجمهور المستهدف
                    </label>
                    <input
                      type="text"
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      placeholder="مثال: شباب 20-35 سنة"
                      className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      نبرة الخطاب
                    </label>
                    <input
                      type="text"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
                >
                  <span>التالي: مراجعة العقد</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-indigo-300">
                <FileText className="h-4 w-4" />
                <span>اتفاقية تقديم خدمات التصميم والتسويق — VisioMark</span>
              </div>

              <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-800 bg-[#090d16] p-5 text-xs leading-loose text-slate-300 space-y-3">
                <div>
                  <h4 className="font-extrabold text-indigo-300">
                    البند الأول: نطاق العمل وبطاقة Strategy Note
                  </h4>
                  <p>
                    يلتزم فريق VisioMark بتصميم المادة الإعلانية أو الهوية المطلوبة للعلامة التجارية ({brandName}) وفق تحليل الجمهور المستهدف وملف Brand DNA، مع تسليم مذكرة استراتيجية مكتوبة توضح سبب اختيار الألوان والـ Hook البيعي.
                  </p>
                </div>
                <div>
                  <h4 className="font-extrabold text-indigo-300">
                    البند الثاني: التسليم والتعديلات
                  </h4>
                  <p>
                    يتم تسليم المسودة الأولى خلال 48 إلى 72 ساعة عمل من تأكيد السعر وبدء التنفيذ، ويشمل التعاقد جولتي تعديل مجانيتين لضمان توافق التصميم مع أهداف الحملة دون تكاليف إضافية.
                  </p>
                </div>
                <div>
                  <h4 className="font-extrabold text-indigo-300">
                    البند الثالث: الملكية الفكرية والسرية
                  </h4>
                  <p>
                    تنتقل حقوق الاستخدام التجاري الكاملة للتصميمات المعتمدة للعميل فور إتمام السداد المتفق عليه، كما يلتزم الطرفان بالحفاظ على سرية بيانات الحملات ونتائج اختبارات A/B.
                  </p>
                </div>
                <div>
                  <h4 className="font-extrabold text-indigo-300">
                    البند الرابع: التسعير وآلية الدفع
                  </h4>
                  <p>
                    يتم تحديد التكلفة النهائية للطلب بعد مراجعة التفاصيل في الخطوة الرابعة مباشرة مع الإدارة، ويختار العميل آلية السداد المناسبة (كاش/تحويل مباشر أو ائتمان/تقسيط متفق عليه).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-200">
                    التوقيع الإلكتروني (الاسم الكامل)
                  </label>
                  <input
                    type="text"
                    value={signatureName}
                    onChange={(e) => setSignatureName(e.target.value)}
                    placeholder="اكتب اسمك للتوقيع على العقد"
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-slate-200">
                    <input
                      type="checkbox"
                      checked={contractAccepted}
                      onChange={(e) => setContractAccepted(e.target.checked)}
                      className="h-4 w-4 accent-emerald-500"
                    />
                    <span>أوافق على كافة بنود العقد وشروط التنفيذ المذكورة أعلاه</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800"
                >
                  <ArrowRight className="h-4 w-4" />
                  <span>السابق</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextFromStep2}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
                >
                  <span>التالي: اختيار طريقة الدفع</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-extrabold text-white">
                  اختر طريقة الدفع المناسبة لك بعد تأكيد السعر
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  لن يتم تحصيل أي مبلغ الآن — سيتم تأكيد السعر الدقيق معك أولاً ثم تفعيل الطريقة المختارة.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`rounded-2xl border-2 p-5 text-right transition-colors ${
                    paymentMethod === 'cash'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-800 bg-[#090d16] hover:border-slate-700'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <Banknote className="h-5 w-5 text-emerald-400" />
                    {paymentMethod === 'cash' && (
                      <span className="text-xs font-bold text-emerald-400">مختار</span>
                    )}
                  </div>
                  <div className="text-base font-extrabold text-white">
                    دفع كاش / تحويل مباشر
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    50% مقدم تنفيذ و50% عند التسليم النهائي، مع أولوية في جدول التنفيذ وخصم 10% عند السداد الكامل مقدماً.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('credit')}
                  className={`rounded-2xl border-2 p-5 text-right transition-colors ${
                    paymentMethod === 'credit'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-800 bg-[#090d16] hover:border-slate-700'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <CreditCard className="h-5 w-5 text-indigo-400" />
                    {paymentMethod === 'credit' && (
                      <span className="text-xs font-bold text-emerald-400">مختار</span>
                    )}
                  </div>
                  <div className="text-base font-extrabold text-white">
                    دفع بالائتمان / خطة مجدولة
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    نظام ائتمان مرن للبراندات والشركات عبر تقسيم التكلفة على دفعتين أو تسوية شهرية متفق عليها في العقد.
                  </p>
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800"
                >
                  <ArrowRight className="h-4 w-4" />
                  <span>السابق</span>
                </button>
                <button
                  type="button"
                  onClick={handleConfirmOrder}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                >
                  <Check className="h-4 w-4" />
                  <span>تأكيد الطلب والانتقال للتسعير</span>
                </button>
              </div>
            </div>
          )}

          {step === 4 && createdOrder && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-emerald-300">
                      تم توثيق طلبك والعقد بنجاح
                    </p>
                    <h3 className="mt-1 text-xl font-black text-white">
                      رقم المتابعة: <span className="font-mono-tabular">{createdOrder.trackingCode}</span>
                    </h3>
                  </div>
                  <span className="rounded-lg border border-emerald-500/30 bg-[#090d16] px-3 py-1.5 text-xs font-bold text-emerald-300">
                    وصل الطلب لإدارة الشركة
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-200">
                  الخطوة الأخيرة: تواصل مباشرة أو انسخ ملخص العقد الموثق لمعرفة السعر الدقيق حسب حجم الحملة وتأكيد موعد التسليم.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#090d16] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-slate-400">العميل والبراند: </span>
                  <strong className="text-white">
                    {createdOrder.clientName} — {createdOrder.brandName}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">طريقة الدفع المختارة: </span>
                  <strong className="text-emerald-400">
                    {createdOrder.paymentMethod === 'cash'
                      ? 'كاش / تحويل مباشر'
                      : 'ائتمان / خطة مجدولة'}
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400">الخدمة: </span>
                  <strong className="text-indigo-300">{createdOrder.serviceType}</strong>
                </div>
                {createdOrder.queueLabel && createdOrder.barcodeCode && (
                  <div className="sm:col-span-2 border-t border-slate-800 pt-2">
                    <span className="text-slate-400">رقم الانتظار والباركود: </span>
                    <strong className="font-mono-tabular text-emerald-400">
                      {createdOrder.queueLabel} · {createdOrder.barcodeCode}
                    </strong>
                    <span className="mr-2 text-slate-400">
                      (سيُرسل التصميم عند الانتهاء إلى {createdOrder.phone})
                    </span>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
                <div className="mb-2.5 text-xs font-bold text-slate-200">
                  تواصل مباشر لتأكيد السعر عبر واتساب أو فيسبوك:
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {COMPANY_CONTACT.whatsappNumbers.map((num) => (
                    <a
                      key={num.display}
                      href={`${num.waLink}?text=${encodeURIComponent(
                        `مرحباً VisioMark، أتممت الطلب رقم ${createdOrder.trackingCode} لبراند "${createdOrder.brandName}" (${createdOrder.paymentMethod === 'cash' ? 'كاش' : 'ائتمان'}) وأرغب في معرفة السعر.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span dir="ltr" className="font-mono-tabular">{num.display}</span>
                    </a>
                  ))}
                  <a
                    href={COMPANY_CONTACT.whatsappChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>قناة الواتساب</span>
                  </a>
                  <a
                    href={COMPANY_CONTACT.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/20"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>صفحة فيسبوك</span>
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  <Copy className="h-4 w-4" />
                  <span>نسخ ملخص الطلب للتواصل ومعرفة السعر</span>
                </button>
                <button
                  type="button"
                  onClick={() => onGoToClientPortal(createdOrder.id)}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  متابعة الطلب في بوابة العميل
                </button>
                <button
                  type="button"
                  onClick={handleResetNewOrder}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800"
                >
                  إنشاء طلب جديد
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
