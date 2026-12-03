import { AuditAnalysis, AuditGoal } from '../types/visiomark';

const GENERIC_OPENERS = [
  'متوفر لدينا',
  'أفضل',
  'بأسعار مميزة',
  'تواصل معنا',
  'أحدث تشكيلة',
  'جودة عالية',
  'لا تفوت الفرصة',
  'عروضنا',
];

export function analyzeAdCopy(rawText: string, goal: AuditGoal): AuditAnalysis {
  const text = rawText.trim();
  const weaknesses: string[] = [];
  let score = 48;

  const hasNumbers = /\d/.test(text);
  const hasGenericWords = GENERIC_OPENERS.some((phrase) => text.includes(phrase));
  const hasQuestionOrHook = text.includes('؟') || text.includes('!') || text.length > 60;
  const hasUrgency =
    text.includes('اليوم') ||
    text.includes('ساعة') ||
    text.includes('محدود') ||
    text.includes('أول') ||
    text.includes('ضمان') ||
    text.includes('مجاناً') ||
    text.includes('قبل');

  if (text.length < 35) {
    weaknesses.push('النص قصير جداً ولا يوضح للعميل لماذا يشتري منك الآن بدلاً من المنافس.');
    score -= 10;
  } else {
    score += 8;
  }

  if (hasGenericWords) {
    weaknesses.push(
      'يحتوي على عبارات مستهلكة (مثل "متوفر لدينا" أو "أسعار مميزة") تجعل العميل يمرّر الإعلان فوراً دون توقف.'
    );
    score -= 8;
  } else {
    score += 10;
  }

  if (!hasNumbers) {
    weaknesses.push('لا توجد أرقام محددة (سعر، نسبة توفير، مدة نتيجة، أو زمن توصيل) لبناء مصداقية فورية.');
  } else {
    score += 14;
  }

  if (!hasUrgency) {
    weaknesses.push('غياب عنصر الحسم أو إزالة المخاطرة (ضمان، معاينة، أو وقت محدد للعرض).');
  } else {
    score += 12;
  }

  if (!hasQuestionOrHook) {
    weaknesses.push('مقدمة الإعلان لا تخاطب مشكلة أو رغبة مباشرة في أول 3 ثوانٍ.');
  } else {
    score += 8;
  }

  if (weaknesses.length === 0) {
    weaknesses.push('الرسالة الأساسية جيدة، لكنها تحتاج لربطها بتصميم A/B يختبر الـ Hook البصري مقابل العرض.');
  }

  const boundedScore = Math.max(24, Math.min(91, score));

  const goalTemplates: Record<
    AuditGoal,
    {
      hook: string;
      cta: string;
      design: string;
      service: string;
    }
  > = {
    sales: {
      hook: 'بدل ما تدفع وتقلق من النتيجة — احصل على المنتج مع معاينة كاملة قبل الدفع وتوصيل خلال 24 ساعة.',
      cta: 'اضغط "اطلب الآن" واختر مقاسك قبل انتهاء دفعة اليوم.',
      design:
        'استخدم صورة قريبة عالية التباين للمنتج مع شارة "ضمان المعاينة" في الثلث السفلي وعرض السعر بخط عريض واضح.',
      service: 'تصميم حملة إعلانية بنظام A/B Testing (نسختين + كابشن)',
    },
    leads: {
      hook: 'مش متأكد إيه الأنسب لحالتك؟ احصل على تقييم وخطة واضحة في رسالة واحدة قبل ما تصرف جنيه.',
      cta: 'ابعت كلمة "خطة" في الرسائل وهنرد عليك بأول 3 خطوات مخصصة لمشروعك.',
      design:
        'تصميم هادئ بخلفية نظيفة يوضح "قبل وبعد" أو مقارنة سريعة في 3 نقاط فقط لزيادة رغبة العميل في فتح المحادثة.',
      service: 'تصميم حملة إعلانية بنظام A/B Testing (نسختين + كابشن)',
    },
    awareness: {
      hook: 'الفرق الحقيقي مش في الشكل اللي يشد العين ثانية.. الفرق في التجربة اللي تخلي العميل يرجعلك تاني.',
      cta: 'احفظ البوست عشان ترجعله، وتابع الصفحة لمتابعة باقي السلسلة.',
      design:
        'اعتماد هوية بصرية ثابتة (Brand DNA) بلونين أساسيين وتايبوجرافي موحّد يرسخ اسم البراند في ذاكرة الجمهور.',
      service: 'بناء هوية بصرية كاملة + ملف Brand DNA',
    },
  };

  const selected = goalTemplates[goal];

  const verdictTone: AuditAnalysis['verdictTone'] =
    boundedScore >= 72 ? 'success' : boundedScore >= 50 ? 'warning' : 'danger';

  const verdictTitle =
    verdictTone === 'success'
      ? 'فكرة واعدة — جاهزة لاختبار A/B بصري'
      : verdictTone === 'warning'
        ? 'يحتاج إعادة صياغة Hook وتقوية العرض'
        : 'إعلان معرّض لحرق الميزانية — يحتاج إعادة بناء';

  return {
    score: boundedScore,
    verdictTitle,
    verdictTone,
    weaknesses,
    recommendedHook: selected.hook,
    recommendedCta: selected.cta,
    designDirection: selected.design,
    suggestedService: selected.service,
  };
}
