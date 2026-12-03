import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, LogOut, Plus, RotateCcw, UserCheck } from 'lucide-react';
import { KANBAN_COLUMNS } from '../data/seedData';
import {
  AdminAccount,
  CaseStudy,
  ClientAccount,
  ClientMessage,
  FunnelCounters,
  KanbanStage,
  OrderProject,
  PartnerName,
  PaymentStatus,
  PortfolioCategory,
} from '../types/visiomark';

interface AdminSectionProps {
  admin: AdminAccount;
  clients: ClientAccount[];
  orders: OrderProject[];
  messages: ClientMessage[];
  funnel: FunnelCounters;
  activePartnerFilter: 'الكل' | PartnerName;
  onChangePartnerFilter: (partner: 'الكل' | PartnerName) => void;
  onMoveStage: (orderId: string, stage: KanbanStage) => void;
  onAssignPartner: (orderId: string, partner: PartnerName) => void;
  onUpdateQuoteAndPayment: (
    orderId: string,
    quotedPriceEgp: number | null,
    paymentStatus: PaymentStatus,
    strategyNote: string
  ) => void;
  onReplyToMessage: (messageId: string, replyText: string) => void;
  onAddCaseStudy: (study: Omit<CaseStudy, 'id'>) => void;
  onResetAllData: () => void;
  onLogout: () => void;
}

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  pending_quote: 'بانتظار التسعير',
  awaiting_deposit: 'بانتظار الدفعة',
  paid: 'مدفوع',
  credit_active: 'ائتمان مفعّل',
};

export const AdminSection: React.FC<AdminSectionProps> = ({
  admin,
  clients,
  orders,
  messages,
  funnel,
  activePartnerFilter,
  onChangePartnerFilter,
  onMoveStage,
  onAssignPartner,
  onUpdateQuoteAndPayment,
  onReplyToMessage,
  onAddCaseStudy,
  onResetAllData,
  onLogout,
}) => {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [editingOrder, setEditingOrder] = useState<OrderProject | null>(null);
  const [quoteInput, setQuoteInput] = useState('');
  const [paymentStatusInput, setPaymentStatusInput] =
    useState<PaymentStatus>('pending_quote');
  const [strategyInput, setStrategyInput] = useState('');

  const [showCaseModal, setShowCaseModal] = useState(false);
  const [csBrand, setCsBrand] = useState('');
  const [csCategory, setCsCategory] =
    useState<Exclude<PortfolioCategory, 'الكل'>>('متاجر إلكترونية');
  const [csService, setCsService] = useState('');
  const [csTimeframe, setCsTimeframe] = useState('');
  const [csProblem, setCsProblem] = useState('');
  const [csSolution, setCsSolution] = useState('');
  const [csResult, setCsResult] = useState('');
  const [csStrategy, setCsStrategy] = useState('');

  const [confirmReset, setConfirmReset] = useState(false);

  const visibleOrders =
    activePartnerFilter === 'الكل'
      ? orders
      : orders.filter((o) => o.assignedPartner === activePartnerFilter);

  const totalQuotedEgp = orders.reduce((sum, o) => sum + (o.quotedPriceEgp || 0), 0);
  const signedCount = orders.filter((o) => o.contractSigned).length;
  const activeCount = orders.filter((o) => o.stage !== 'delivered').length;
  const conversionRate =
    funnel.adAudits > 0
      ? Math.round((funnel.contractsSigned / funnel.adAudits) * 100)
      : 0;

  const funnelSteps = [
    { label: 'استخدام أداة فحص الإعلان (30 ثانية)', count: funnel.adAudits },
    { label: 'استعراض معرض النتائج بالأرقام', count: funnel.portfolioViews },
    { label: 'بدء تعبئة طلب التصميم', count: funnel.ordersStarted },
    { label: 'توثيق وتوقيع العقد الإلكتروني', count: funnel.contractsSigned },
    { label: 'عملاء نشطون (كاش / ائتمان)', count: funnel.activePaidClients },
  ];

  const maxFunnel = Math.max(...funnelSteps.map((s) => s.count), 1);

  const openEditor = (order: OrderProject) => {
    setEditingOrder(order);
    setQuoteInput(order.quotedPriceEgp ? String(order.quotedPriceEgp) : '');
    setPaymentStatusInput(order.paymentStatus);
    setStrategyInput(order.strategyNote);
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    const parsedPrice = quoteInput.trim() ? Number(quoteInput) : null;
    onUpdateQuoteAndPayment(
      editingOrder.id,
      Number.isFinite(parsedPrice) && parsedPrice! > 0 ? parsedPrice : null,
      paymentStatusInput,
      strategyInput.trim() || editingOrder.strategyNote
    );
    setEditingOrder(null);
  };

  const handleCreateCaseStudy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csBrand.trim() || !csProblem.trim() || !csSolution.trim() || !csResult.trim()) {
      return;
    }
    onAddCaseStudy({
      category: csCategory,
      brandName: csBrand.trim(),
      serviceLine: csService.trim() || 'حملة إعلانية + Strategy Note',
      timeframe: csTimeframe.trim() || 'خلال 30 يوم',
      accentHex: '#10b981',
      problem: csProblem.trim(),
      solution: csSolution.trim(),
      resultMetric: csResult.trim(),
      strategyNote: csStrategy.trim() || csSolution.trim(),
      abSummary: csResult.trim(),
    });
    setShowCaseModal(false);
    setCsBrand('');
    setCsService('');
    setCsTimeframe('');
    setCsProblem('');
    setCsSolution('');
    setCsResult('');
    setCsStrategy('');
  };

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-bold text-emerald-400">
            إدارة الشركة · مسجّل باسم: {admin.partnerName} ({admin.email})
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            لوحة إدارة الشركة — محمود & مهند
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#111827] p-1">
            {(['الكل', 'محمود', 'مهند'] as const).map((p) => {
              const active = activePartnerFilter === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChangePartnerFilter(p)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  {p === 'الكل' ? 'الكل' : p}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowCaseModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>إضافة عمل للمعرض</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>تصفير البيانات</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5 text-xs">
              <span className="font-bold text-rose-200">تأكيد التصفير؟</span>
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="rounded bg-rose-600 px-2 py-0.5 font-bold text-white"
              >
                نعم
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-slate-600 px-2 py-0.5 text-slate-200"
              >
                إلغاء
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Zeroed / Live KPI Strip */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
          <div className="text-xs text-slate-400">المشاريع قيد التنفيذ</div>
          <div className="mt-1 font-mono-tabular text-2xl font-black text-white">
            {activeCount}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            إجمالي الطلبات: <span className="font-mono-tabular">{orders.length}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
          <div className="text-xs text-slate-400">إجمالي الأرباح / العقود المسعرة</div>
          <div className="mt-1 font-mono-tabular text-2xl font-black text-emerald-400">
            {totalQuotedEgp.toLocaleString('en-US')} ج.م
          </div>
          <div className="mt-1 text-xs text-slate-400">شامل الكاش والائتمان</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
          <div className="text-xs text-slate-400">العملاء المسجلون والعقود</div>
          <div className="mt-1 font-mono-tabular text-2xl font-black text-white">
            {clients.length} / {signedCount}
          </div>
          <div className="mt-1 text-xs text-slate-400">حساب عميل / عقد موثق</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
          <div className="text-xs text-slate-400">معدل التحويل (فحص ← عقد)</div>
          <div className="mt-1 font-mono-tabular text-2xl font-black text-amber-400">
            {conversionRate}%
          </div>
          <div className="mt-1 text-xs text-slate-400">محسوب من التفاعل الفعلي</div>
        </div>
      </div>

      {/* 5-Column Kanban Board */}
      <div className="mb-8">
        <h3 className="mb-3 text-lg font-extrabold text-white">
          لوحة سير العمل (Kanban Pipeline)
        </h3>
        <div className="grid grid-cols-1 gap-3 overflow-x-auto pb-2 md:grid-cols-3 xl:grid-cols-5">
          {KANBAN_COLUMNS.map((col, colIdx) => {
            const colOrders = visibleOrders.filter((o) => o.stage === col.id);
            return (
              <div
                key={col.id}
                className="flex min-w-[220px] flex-col rounded-2xl border border-slate-800 bg-[#090d16] p-3"
              >
                <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div>
                    <div className="text-xs font-extrabold text-white">{col.title}</div>
                    <div className="text-[11px] text-slate-500">{col.subtitle}</div>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-indigo-300">
                    {colOrders.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colOrders.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-600">
                      لا توجد مهام هنا
                    </div>
                  ) : (
                    colOrders.map((task) => {
                      const prevStage = KANBAN_COLUMNS[colIdx - 1]?.id;
                      const nextStage = KANBAN_COLUMNS[colIdx + 1]?.id;
                      return (
                        <div
                          key={task.id}
                          className="rounded-xl border border-slate-800 bg-[#172033] p-3 text-xs"
                        >
                          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                            <span className="font-mono-tabular">{task.trackingCode}</span>
                            <span>
                              {task.paymentMethod === 'cash' ? 'كاش' : 'ائتمان'}
                            </span>
                          </div>
                          <div className="font-extrabold text-white">{task.brandName}</div>
                          <div className="mt-0.5 text-[11px] text-indigo-300">
                            {task.clientName}
                          </div>

                          <div className="mt-2 flex items-center justify-between border-t border-slate-700/70 pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                onAssignPartner(
                                  task.id,
                                  task.assignedPartner === 'محمود' ? 'مهند' : 'محمود'
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-300 hover:text-white"
                              title="تبديل الشريك المسؤول"
                            >
                              <UserCheck className="h-3 w-3 text-emerald-400" />
                              <span>{task.assignedPartner}</span>
                            </button>

                            <span className="font-mono-tabular text-[11px] font-bold text-emerald-400">
                              {task.quotedPriceEgp
                                ? `${task.quotedPriceEgp.toLocaleString('en-US')} ج.م`
                                : 'غير مسعّر'}
                            </span>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={!prevStage}
                                onClick={() => prevStage && onMoveStage(task.id, prevStage)}
                                aria-label="المرحلة السابقة"
                                className="rounded-lg border border-slate-700 p-1 text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={!nextStage}
                                onClick={() => nextStage && onMoveStage(task.id, nextStage)}
                                aria-label="المرحلة التالية"
                                className="rounded-lg border border-slate-700 p-1 text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => openEditor(task)}
                              className="rounded-lg bg-indigo-600/20 px-2.5 py-1 text-[11px] font-bold text-indigo-200 hover:bg-indigo-600/35"
                            >
                              تسعير / Note
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Funnel + Contracts Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 lg:col-span-5">
          <h3 className="mb-1 text-lg font-extrabold text-white">
            مسار تحويل العملاء (Sales Funnel)
          </h3>
          <p className="mb-5 text-xs text-slate-400">
            يبدأ من الصفر ويتحدّث تلقائياً مع كل تفاعل حقيقي داخل المنظومة
          </p>

          <div className="space-y-3">
            {funnelSteps.map((step) => {
              const widthPct =
                step.count === 0 ? 0 : Math.round((step.count / maxFunnel) * 100);
              return (
                <div
                  key={step.label}
                  className="rounded-xl border border-slate-800 bg-[#090d16] p-3.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{step.label}</span>
                    <span className="font-mono-tabular font-extrabold text-emerald-400">
                      {step.count}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-indigo-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 lg:col-span-7">
          <h3 className="mb-4 text-lg font-extrabold text-white">
            سجل الطلبات والعقود والمدفوعات
          </h3>

          {visibleOrders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 px-6 py-12 text-center text-xs text-slate-400">
              لا توجد طلبات عملاء مسجلة حالياً — ستظهر هنا فور قيام أي عميل بإرسال طلب وتوقيع العقد.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-bold">الكود والبراند</th>
                    <th className="pb-3 font-bold">الدفع</th>
                    <th className="pb-3 font-bold">السعر</th>
                    <th className="pb-3 font-bold">الحالة</th>
                    <th className="pb-3 font-bold">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {visibleOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-900/50">
                      <td className="py-3">
                        <div className="font-bold text-white">{ord.brandName}</div>
                        <div className="font-mono-tabular text-[11px] text-slate-400">
                          {ord.trackingCode} · {ord.assignedPartner}
                        </div>
                      </td>
                      <td className="py-3 text-slate-300">
                        {ord.paymentMethod === 'cash' ? 'كاش' : 'ائتمان'}
                      </td>
                      <td className="py-3 font-mono-tabular font-bold text-slate-100">
                        {ord.quotedPriceEgp
                          ? `${ord.quotedPriceEgp.toLocaleString('en-US')} ج.م`
                          : '—'}
                      </td>
                      <td className="py-3">
                        <span
                          className={`font-bold ${
                            ord.paymentStatus === 'paid'
                              ? 'text-emerald-400'
                              : ord.paymentStatus === 'credit_active'
                                ? 'text-indigo-300'
                                : 'text-amber-400'
                          }`}
                        >
                          {PAYMENT_LABELS[ord.paymentStatus]}
                        </span>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => openEditor(ord)}
                          className="font-bold text-indigo-400 hover:underline"
                        >
                          تسعير وتعديل
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Client Direct Messages Inbox */}
      <div className="mt-6 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-white">
              رسائل واستفسارات العملاء المباشرة ({messages.length})
            </h3>
            <p className="text-xs text-slate-400">
              تصل هنا جميع الرسائل وطلبات المكالمات المرسلة من بوابة العميل.
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-bold text-indigo-300">
            {admin.email}
          </span>
        </div>

        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 px-6 py-10 text-center text-xs text-slate-400">
            لا توجد رسائل واردة من العملاء حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-slate-800 bg-[#090d16] p-4 text-xs"
              >
                <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-bold text-indigo-300">
                    {msg.brandName} · {msg.clientName}
                  </span>
                  <span className="font-mono-tabular">{msg.createdAt}</span>
                </div>
                <div className="mb-1.5 font-bold text-emerald-400">{msg.topic}</div>
                <p className="mb-3 leading-relaxed text-slate-200">{msg.body}</p>

                {msg.adminReply ? (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-200">
                    <span className="font-bold text-emerald-400">
                      رد {msg.repliedBy}:{' '}
                    </span>
                    {msg.adminReply}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[msg.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [msg.id]: e.target.value,
                        }))
                      }
                      placeholder="اكتب رد الإدارة للعميل..."
                      className="flex-1 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs text-white outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const text = (replyDrafts[msg.id] || '').trim();
                        if (!text) return;
                        onReplyToMessage(msg.id, text);
                        setReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));
                      }}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-500"
                    >
                      رد
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Partner Quick Quote & Strategy Note Modal */}
      {editingOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setEditingOrder(null)}
        >
          <form
            onSubmit={handleSaveEditor}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <p className="font-mono-tabular text-xs text-indigo-400">
                  {editingOrder.trackingCode}
                </p>
                <h4 className="text-lg font-extrabold text-white">
                  تحديث تسعير ومذكرة {editingOrder.brandName}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:bg-slate-800"
              >
                إلغاء
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  السعر المتفق عليه (ج.م)
                </label>
                <input
                  type="number"
                  min={0}
                  value={quoteInput}
                  onChange={(e) => setQuoteInput(e.target.value)}
                  placeholder="مثال: 5500"
                  className="font-mono-tabular w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  حالة السداد
                </label>
                <select
                  value={paymentStatusInput}
                  onChange={(e) =>
                    setPaymentStatusInput(e.target.value as PaymentStatus)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                >
                  <option value="pending_quote">بانتظار التسعير</option>
                  <option value="awaiting_deposit">بانتظار الدفعة الأولى</option>
                  <option value="paid">مدفوع بالكامل</option>
                  <option value="credit_active">حساب ائتمان مفعّل</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-200">
                بطاقة Strategy Note (تظهر في بوابة العميل)
              </label>
              <textarea
                rows={3}
                value={strategyInput}
                onChange={(e) => setStrategyInput(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                حفظ التحديثات
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Portfolio Case Study Modal */}
      {showCaseModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowCaseModal(false)}
        >
          <form
            onSubmit={handleCreateCaseStudy}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-lg font-extrabold text-white">
                إضافة دراسة حالة حقيقية للمعرض
              </h4>
              <button
                type="button"
                onClick={() => setShowCaseModal(false)}
                className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300"
              >
                إغلاق
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={csBrand}
                onChange={(e) => setCsBrand(e.target.value)}
                placeholder="اسم البراند"
                className="rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
              <select
                value={csCategory}
                onChange={(e) =>
                  setCsCategory(e.target.value as Exclude<PortfolioCategory, 'الكل'>)
                }
                className="rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              >
                <option value="مطاعم وكافيهات">مطاعم وكافيهات</option>
                <option value="متاجر إلكترونية">متاجر إلكترونية</option>
                <option value="عيادات وخدمات">عيادات وخدمات</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={csService}
                onChange={(e) => setCsService(e.target.value)}
                placeholder="الخدمة المقدمة"
                className="rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={csTimeframe}
                onChange={(e) => setCsTimeframe(e.target.value)}
                placeholder="المدة الزمنية (مثال: 21 يوم)"
                className="rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>

            <textarea
              rows={2}
              required
              value={csProblem}
              onChange={(e) => setCsProblem(e.target.value)}
              placeholder="المشكلة التسويقية قبل التدخل..."
              className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
            <textarea
              rows={2}
              required
              value={csSolution}
              onChange={(e) => setCsSolution(e.target.value)}
              placeholder="الحل التصميمي والتسويقي..."
              className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              required
              value={csResult}
              onChange={(e) => setCsResult(e.target.value)}
              placeholder="النتيجة الفعلية بالأرقام..."
              className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              value={csStrategy}
              onChange={(e) => setCsStrategy(e.target.value)}
              placeholder="ملاحظة Strategy Note (اختياري)"
              className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                نشر في معرض النتائج
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
