import { CaseStudy, FunnelCounters, KanbanStage, OrderProject } from '../types/visiomark';

export const KANBAN_COLUMNS: {
  id: KanbanStage;
  title: string;
  subtitle: string;
}[] = [
  { id: 'new', title: 'طلبات جديدة', subtitle: 'بانتظار مراجعة العقد والتسعير' },
  { id: 'strategy', title: 'تحليل Brand DNA', subtitle: 'تحديد الجمهور و Strategy Note' },
  { id: 'design', title: 'جاري التصميم', subtitle: 'إنتاج النسخ الأولية A/B' },
  { id: 'review', title: 'اختبار ومراجعة', subtitle: 'مراجعة العميل وقياس الأداء' },
  { id: 'delivered', title: 'تم التسليم', subtitle: 'معتمد وجاهز للإطلاق' },
];

export const SERVICE_OPTIONS = [
  'تصميم حملة إعلانية بنظام A/B Testing (نسختين + كابشن)',
  'باقة سوشيال ميديا شهرية + Strategy Note لكل بوست',
  'بناء هوية بصرية كاملة + ملف Brand DNA',
  'تصميم صفحة هبوط وإعلانات تحويل مباشر (Conversion)',
  'التصميم الداخلي الاستراتيجي ونقطة التحويل (تنسيق الديكور)',
  'تصميم وتطوير الأبلكيشن وتجربة المستخدم (UI/UX & App Design)',
];

// Zeroed initial state — no pre-seeded clients, profits, or fake metrics
export const INITIAL_CASE_STUDIES: CaseStudy[] = [];

export const INITIAL_ORDERS: OrderProject[] = [];

export const INITIAL_FUNNEL: FunnelCounters = {
  adAudits: 0,
  portfolioViews: 0,
  ordersStarted: 0,
  contractsSigned: 0,
  activePaidClients: 0,
};
