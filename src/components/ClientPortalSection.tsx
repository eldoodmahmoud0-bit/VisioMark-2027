import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  LogOut,
  Mail,
  MessageSquarePlus,
  MessageSquareWarning,
  PhoneCall,
  PlusCircle,
  Send,
} from 'lucide-react';
import { KANBAN_COLUMNS } from '../data/seedData';
import {
  AdminAccount,
  ClientAccount,
  ClientMessage,
  OrderProject,
} from '../types/visiomark';

interface ClientPortalSectionProps {
  client: ClientAccount;
  admins: AdminAccount[];
  orders: OrderProject[];
  messages: ClientMessage[];
  selectedOrderId: string;
  onSelectOrderId: (id: string) => void;
  onClientDecision: (
    orderId: string,
    decision: 'approved' | 'revision_requested',
    note?: string
  ) => void;
  onSendMessage: (topic: string, body: string) => void;
  onStartOrder: () => void;
  onShowToast: (msg: string) => void;
  onLogout: () => void;
}

const DEFAULT_MANAGEMENT_EMAIL = 'eldoodmahmoud0@gmail.com';

const MESSAGE_TOPICS = [
  'استفسار عن السعر وخطط التعاقد',
  'متابعة حالة الطلب الحالي',
  'طلب مكالمة أو اجتماع سريع مع الإدارة',
  'ملاحظة أو فكرة جديدة للبراند',
];

export const ClientPortalSection: React.FC<ClientPortalSectionProps> = ({
  client,
  admins,
  orders,
  messages,
  selectedOrderId,
  onSelectOrderId,
  onClientDecision,
  onSendMessage,
  onStartOrder,
  onShowToast,
  onLogout,
}) => {
  const [topic, setTopic] = useState(MESSAGE_TOPICS[0]);
  const [messageBody, setMessageBody] = useState('');
  const [revisionNote, setRevisionNote] = useState('');

  const myOrders = orders.filter(
    (o) =>
      o.clientId === client.id ||
      o.phone.replace(/\s+/g, '') === client.phone.replace(/\s+/g, '')
  );

  const myMessages = messages.filter((m) => m.clientId === client.id);

  const activeOrder =
    myOrders.find((o) => o.id === selectedOrderId) || myOrders[0] || null;

  const managementEmails = Array.from(
    new Set([DEFAULT_MANAGEMENT_EMAIL, ...admins.map((a) => a.email)])
  );
  const primaryEmail = managementEmails[0];

  const handleCopyEmail = async (emailToCopy: string) => {
    try {
      await navigator.clipboard.writeText(emailToCopy);
      onShowToast(`تم نسخ البريد الإلكتروني للإدارة: ${emailToCopy}`);
    } catch {
      onShowToast(`البريد الإلكتروني للإدارة: ${emailToCopy}`);
    }
  };

  const handleSubmitMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageBody.trim().length < 5) {
      onShowToast('اكتب رسالتك أو استفسارك لإرساله إلى فريق الإدارة.');
      return;
    }
    onSendMessage(topic, messageBody.trim());
    setMessageBody('');
  };

  const handleQuickCallRequest = () => {
    onSendMessage(
      'طلب مكالمة أو اجتماع سريع مع الإدارة',
      `مرحباً فريق الإدارة، أرغب في تحديد مكالمة سريعة لمناقشة مشروع "${client.brandName}" على رقمي (${client.phone}).`
    );
  };

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Top Client Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-bold text-indigo-400">
            حساب العميل: {client.fullName} · {client.brandName}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            بوابة العميل والتواصل المباشر
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onStartOrder}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>طلب تصميم جديد</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>

      {/* Welcoming Company Overview Card */}
      <div className="mb-8 rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_dpjxdldpjxdldpjx_bd8e1b74.jpg"
              alt="شعار شركة VisioMark"
              className="h-16 w-16 shrink-0 rounded-2xl border border-slate-700/80 object-cover"
            />
            <div>
              <p className="text-xs font-bold text-emerald-400">
                أهلاً بك في منظومة VisioMark
              </p>
              <h3 className="mt-1 text-xl font-black text-white sm:text-2xl">
                مرحباً بك يا {client.fullName} — يسعدنا العمل مع {client.brandName}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                في VisioMark نؤمن أن التصميم الناجح يبدأ بفهم مشروعك وتواصلك المباشر معنا. نجمع بين التصميم الإبداعي، بناء هوية ثابتة لعلامتك التجارية (Brand DNA)، ومذكرة استراتيجية توضح فكرة كل عمل، مع متابعة شخصية ومباشرة مع فريق الإدارة (محمود ومهند) في كل خطوة.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-800 pt-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800/90 bg-[#090d16] p-4">
            <div className="text-sm font-extrabold text-white">
              01. تواصل مباشر بدون وسطاء
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              تتواصل مباشرة مع إدارة الشركة لمناقشة أفكارك، تعديلاتك، وتفاصيل السعر والتنفيذ.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-[#090d16] p-4">
            <div className="text-sm font-extrabold text-white">
              02. هوية متسقة لبراندك
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              نحفظ ألوانك وخطوطك ونبرة كلامك في ملف Brand DNA خاص بمشروعك لضمان ثبات الهوية.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-[#090d16] p-4">
            <div className="text-sm font-extrabold text-white">
              03. وضوح كامل في التعاقد
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              كل طلب موثق بعقد واضح ومواعيد تسليم محددة ومرونة في الدفع (كاش أو ائتمان).
            </p>
          </div>
        </div>
      </div>

      {/* Direct Communication Tools with Management */}
      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Management Contact Info & Quick Actions */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <h3 className="mb-2 text-lg font-extrabold text-white">
              قنوات التواصل المباشر مع الإدارة
            </h3>
            <p className="mb-5 text-xs leading-relaxed text-slate-400">
              للاستفسار الفوري عن الأسعار، مواعيد التسليم، أو مناقشة مشروعك مع محمود ومهند:
            </p>

            <div className="space-y-3">
              {managementEmails.map((email) => (
                <div
                  key={email}
                  className="rounded-xl border border-slate-800 bg-[#090d16] p-4"
                >
                  <div className="mb-1 flex items-center gap-2 text-xs font-bold text-indigo-300">
                    <Mail className="h-4 w-4" />
                    <span>البريد الإلكتروني الرسمي للإدارة</span>
                  </div>
                  <div
                    dir="ltr"
                    className="font-mono-tabular break-all text-right text-sm font-bold text-white"
                  >
                    {email}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${email}?subject=${encodeURIComponent(
                        `تواصل عميل VisioMark — ${client.brandName}`
                      )}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>إرسال بريد الآن</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyEmail(email)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>نسخ البريد</span>
                    </button>
                  </div>
                </div>
              ))}

              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
                <div className="mb-1 flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <PhoneCall className="h-4 w-4" />
                  <span>طلب مكالمة مباشرة مع الإدارة</span>
                </div>
                <p className="mb-3 text-xs text-slate-400">
                  اضغط لطلب اتصال سريع من فريق الإدارة على رقمك المسجل ({client.phone}).
                </p>
                <button
                  type="button"
                  onClick={handleQuickCallRequest}
                  className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  اطلب مكالمة سريعة الآن
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Direct Message Box & Conversation Thread */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  رسالة مباشرة إلى فريق الإدارة
                </h3>
                <p className="text-xs text-slate-400">
                  تصل رسالتك فوراً إلى لوحة إدارة الشركة ({primaryEmail}) ويظهر الرد هنا.
                </p>
              </div>
              <MessageSquarePlus className="h-5 w-5 shrink-0 text-indigo-400" />
            </div>

            <form onSubmit={handleSubmitMessage} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  موضوع التواصل
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-xs font-bold text-white outline-none focus:border-indigo-500"
                >
                  {MESSAGE_TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  نص الرسالة
                </label>
                <textarea
                  rows={3}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="اكتب رسالتك أو استفسارك لمحمود ومهند..."
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                <Send className="h-3.5 w-3.5" />
                <span>إرسال الرسالة للإدارة</span>
              </button>
            </form>

            {/* Messages Thread */}
            <div className="mt-6 border-t border-slate-800 pt-5">
              <div className="mb-3 text-xs font-bold text-slate-300">
                سجل رسائلك مع الإدارة ({myMessages.length})
              </div>
              {myMessages.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-800 bg-[#090d16] p-4 text-center text-xs text-slate-500">
                  لم ترسل رسائل بعد — يمكنك بدء المحادثة مع الإدارة من النموذج أعلاه.
                </p>
              ) : (
                <div className="max-h-64 space-y-3 overflow-y-auto">
                  {myMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-slate-800 bg-[#090d16] p-3.5 text-xs"
                    >
                      <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-bold text-indigo-300">{msg.topic}</span>
                        <span className="font-mono-tabular">{msg.createdAt}</span>
                      </div>
                      <p className="text-slate-200">{msg.body}</p>

                      {msg.adminReply ? (
                        <div className="mt-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-200">
                          <div className="mb-0.5 text-[11px] font-bold text-emerald-400">
                            رد الإدارة ({msg.repliedBy || 'الإدارة'}) · {msg.repliedAt}
                          </div>
                          <p>{msg.adminReply}</p>
                        </div>
                      ) : (
                        <div className="mt-2 text-[11px] text-amber-400">
                          بانتظار رد فريق الإدارة
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Active Order Follow-up (Clean status & Brand DNA, without performance/past-results tables) */}
      {myOrders.length > 0 && activeOrder && (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-extrabold text-white">
                متابعة طلبك الحالي
              </h3>
              <p className="text-xs text-slate-400">
                المرحلة الحالية: {KANBAN_COLUMNS.find((c) => c.id === activeOrder.stage)?.title} · المسؤول: {activeOrder.assignedPartner}
              </p>
            </div>
            <select
              value={activeOrder.id}
              onChange={(e) => onSelectOrderId(e.target.value)}
              aria-label="اختيار الطلب"
              className="rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2 text-xs font-bold text-white outline-none focus:border-indigo-500"
            >
              {myOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.trackingCode} — {o.brandName}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {KANBAN_COLUMNS.map((col, idx) => {
              const currentIdx = KANBAN_COLUMNS.findIndex(
                (c) => c.id === activeOrder.stage
              );
              const reached = idx <= currentIdx;
              const current = idx === currentIdx;
              return (
                <div
                  key={col.id}
                  className={`rounded-xl border px-3 py-2.5 text-xs ${
                    current
                      ? 'border-indigo-500 bg-indigo-500/15 font-extrabold text-white'
                      : reached
                        ? 'border-emerald-500/30 bg-emerald-500/10 font-bold text-emerald-300'
                        : 'border-slate-800 bg-[#090d16] text-slate-500'
                  }`}
                >
                  <div>{col.title}</div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-[#090d16] p-5 space-y-3 text-xs">
              <h4 className="text-sm font-extrabold text-white">
                ملف الهوية (Brand DNA) وملاحظة التصميم
              </h4>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span className="text-slate-400">ألوان البراند</span>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-slate-200">
                    <span
                      className="inline-block h-4 w-4 rounded border border-white/20"
                      style={{ backgroundColor: activeOrder.brandDna.primaryColor }}
                    />
                    {activeOrder.brandDna.primaryColor}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-slate-200">
                    <span
                      className="inline-block h-4 w-4 rounded border border-white/20"
                      style={{ backgroundColor: activeOrder.brandDna.secondaryColor }}
                    />
                    {activeOrder.brandDna.secondaryColor}
                  </span>
                </div>
              </div>
              <p className="leading-relaxed text-slate-300">{activeOrder.strategyNote}</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090d16] p-5">
              <h4 className="mb-2 text-sm font-extrabold text-white">
                اعتماد المخرجات أو طلب تعديل
              </h4>
              <textarea
                rows={2}
                value={revisionNote}
                onChange={(e) => setRevisionNote(e.target.value)}
                placeholder="اكتب ملاحظاتك هنا في حال طلب تعديل..."
                className="mb-3 w-full rounded-xl border border-slate-700 bg-[#111827] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onClientDecision(activeOrder.id, 'approved')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>اعتماد التصميم</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClientDecision(
                      activeOrder.id,
                      'revision_requested',
                      revisionNote.trim() || 'مطلوب مراجعة وتعديل على النسخة الحالية.'
                    );
                    setRevisionNote('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                >
                  <MessageSquareWarning className="h-4 w-4" />
                  <span>إرسال طلب تعديل</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
