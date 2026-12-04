import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  Eye,
  Image as ImageIcon,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquarePlus,
  MessageSquareWarning,
  PhoneCall,
  PlusCircle,
  Send,
  Share2,
} from 'lucide-react';
import { KANBAN_COLUMNS } from '../data/seedData';
import { COMPANY_CONTACT } from '../data/contactInfo';
import { BarcodeTicketCard } from './BarcodeTicketCard';
import { normalizeClientQueue } from '../utils/queueBarcode';
import {
  AdminAccount,
  ClientAccount,
  ClientMessage,
  DesignDeliveryReceipt,
  OrderProject,
  UploadedDesignAsset,
} from '../types/visiomark';

interface ClientPortalSectionProps {
  client: ClientAccount;
  admins: AdminAccount[];
  orders: OrderProject[];
  messages: ClientMessage[];
  uploadedAssets: UploadedDesignAsset[];
  deliveryReceipts: DesignDeliveryReceipt[];
  selectedOrderId: string;
  onSelectOrderId: (id: string) => void;
  onClientDecision: (
    orderId: string,
    decision: 'approved' | 'revision_requested',
    note?: string
  ) => void;
  onSendMessage: (topic: string, body: string) => void;
  onStartOrder: () => void;
  onOpenSurvey: () => void;
  onShowToast: (msg: string) => void;
  onLogout: () => void;
}

const DEFAULT_MANAGEMENT_EMAIL = COMPANY_CONTACT.email;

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
  uploadedAssets,
  deliveryReceipts,
  selectedOrderId,
  onSelectOrderId,
  onClientDecision,
  onSendMessage,
  onStartOrder,
  onOpenSurvey,
  onShowToast,
  onLogout,
}) => {
  const [topic, setTopic] = useState(MESSAGE_TOPICS[0]);
  const [messageBody, setMessageBody] = useState('');
  const [revisionNote, setRevisionNote] = useState('');
  const [previewAsset, setPreviewAsset] = useState<UploadedDesignAsset | null>(null);

  const queueInfo = normalizeClientQueue(client, 1);

  const myOrders = orders.filter(
    (o) =>
      o.clientId === client.id ||
      o.phone.replace(/\s+/g, '') === client.phone.replace(/\s+/g, '')
  );

  const myMessages = messages.filter((m) => m.clientId === client.id);

  const visibleAssets = uploadedAssets.filter(
    (a) => a.targetClientId === 'all' || a.targetClientId === client.id
  );

  const myDeliveries = deliveryReceipts.filter(
    (d) =>
      d.clientId === client.id ||
      d.phone.replace(/\s+/g, '') === client.phone.replace(/\s+/g, '')
  );

  const hasDeliveredOrder = myOrders.some((o) => o.stage === 'delivered');
  const hasInProgressOrder = myOrders.some(
    (o) => o.stage === 'strategy' || o.stage === 'design' || o.stage === 'review'
  );

  const queueStatusTone: 'waiting' | 'in_progress' | 'delivered' =
    myDeliveries.length > 0 || hasDeliveredOrder
      ? 'delivered'
      : hasInProgressOrder
        ? 'in_progress'
        : 'waiting';

  const queueStatusText =
    queueStatusTone === 'delivered'
      ? `التصميم جاهز وتم الإرسال إلى ${client.phone}`
      : queueStatusTone === 'in_progress'
        ? 'جاري العمل على تصميمك الآن'
        : `في قائمة الانتظار (${queueInfo.queueLabel})`;

  const activeOrder =
    myOrders.find((o) => o.id === selectedOrderId) || myOrders[0] || null;

  const managementEmails = Array.from(
    new Set([
      DEFAULT_MANAGEMENT_EMAIL,
      ...admins.map((a) => a.email).filter((e): e is string => Boolean(e)),
    ])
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
            onClick={onOpenSurvey}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>استبيان تطوير البراند</span>
          </button>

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

      {/* Client Finished Design Notification Banner */}
      {myDeliveries.length > 0 && (
        <div className="mb-6 rounded-2xl border border-emerald-500/45 bg-emerald-500/10 p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono-tabular text-xs font-bold text-emerald-300">
                إشعار تسليم من الإدارة · رقم الانتظار {queueInfo.queueLabel} · باركود {queueInfo.barcodeCode}
              </p>
              <h3 className="mt-1 text-lg font-black text-white">
                تصميمك خلص وأصبح جاهزاً على رقمك ({client.phone})
              </h3>
              <p className="mt-1 text-xs text-slate-200">
                آخر تسليم: <strong className="text-emerald-300">{myDeliveries[0].designTitle}</strong> بواسطة {myDeliveries[0].sentBy} ({myDeliveries[0].sentAt})
              </p>
            </div>
            {myDeliveries[0].imageDataUrl && (
              <a
                href={myDeliveries[0].imageDataUrl}
                download={`${myDeliveries[0].designTitle.replace(/\s+/g, '_')}.jpg`}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Download className="h-4 w-4" />
                <span>تحميل التصميم النهائي</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Client Queue Number & Scannable Barcode Ticket */}
      <div className="mb-8">
        <BarcodeTicketCard
          clientName={client.fullName}
          brandName={client.brandName}
          phone={client.phone}
          queueLabel={queueInfo.queueLabel}
          barcodeCode={queueInfo.barcodeCode}
          statusText={queueStatusText}
          statusTone={queueStatusTone}
          onNotify={onShowToast}
        />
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

      {/* Design Assets Uploaded by Company Management */}
      <div className="mb-8 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-white">
              التصميمات والصور المرسلة من الإدارة ({visibleAssets.length})
            </h3>
            <p className="text-xs text-slate-400">
              هنا تظهر جميع الصور والتصميمات التي ترفعها إدارة الشركة لعلامتك التجارية لمعاينتها أو تحميلها أو إرسال ملاحظاتك عليها.
            </p>
          </div>
          <ImageIcon className="h-5 w-5 shrink-0 text-emerald-400" />
        </div>

        {visibleAssets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#090d16] px-6 py-10 text-center text-xs text-slate-400">
            لا توجد صور أو تصميمات مرفوعة حالياً — عند قيام الإدارة برفع تصميمات لك ستظهر هنا فوراً.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleAssets.map((asset) => (
              <article
                key={asset.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#090d16]"
              >
                <button
                  type="button"
                  onClick={() => setPreviewAsset(asset)}
                  className="group relative aspect-[4/3] w-full overflow-hidden bg-slate-950 text-right"
                >
                  <img
                    src={asset.imageDataUrl}
                    alt={asset.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-white">
                    <Eye className="h-3.5 w-3.5 text-emerald-400" />
                    <span>معاينة</span>
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-4 text-xs">
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="font-bold text-emerald-400">
                        {asset.isFinishedDelivery
                          ? `مُسلّم نهائياً على ${asset.deliveredToPhone || client.phone}`
                          : asset.targetClientId === client.id
                            ? 'مخصص لبراندك'
                            : 'إصدار عام للعملاء'}
                      </span>
                      <span className="font-mono-tabular">
                        {asset.uploadedBy} · {asset.createdAt}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-white">{asset.title}</h4>
                    {asset.notes && (
                      <p className="mt-1.5 leading-relaxed text-slate-300">
                        {asset.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
                    <a
                      href={asset.imageDataUrl}
                      download={`${asset.title.replace(/\s+/g, '_')}.jpg`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-[11px] font-bold text-white hover:bg-indigo-500"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>تحميل الصورة</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setTopic('ملاحظة أو فكرة جديدة للبراند');
                        setMessageBody(`بخصوص التصميم "${asset.title}": `);
                        document
                          .getElementById('client-direct-message-form')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-[11px] font-bold text-slate-200 hover:bg-slate-800"
                    >
                      ملاحظة للإدارة
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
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

              {/* WhatsApp Company Numbers */}
              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
                <div className="mb-1 flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <MessageCircle className="h-4 w-4" />
                  <span>التواصل المباشر عبر واتساب الشركة</span>
                </div>
                <p className="mb-3 text-xs text-slate-400">
                  اضغط لفتح محادثة واتساب فورية مع فريق الإدارة على أي من الرقمين:
                </p>
                <div className="space-y-2">
                  {COMPANY_CONTACT.whatsappNumbers.map((num) => (
                    <div
                      key={num.display}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#111827] px-3 py-2"
                    >
                      <span
                        dir="ltr"
                        className="font-mono-tabular text-xs font-bold text-white"
                      >
                        {num.display}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={`${num.waLink}?text=${encodeURIComponent(
                            `مرحباً إدارة VisioMark، معكم ${client.fullName} (${client.brandName})`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                        >
                          واتساب
                        </a>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(num.display);
                              onShowToast(`تم نسخ الرقم: ${num.display}`);
                            } catch {
                              onShowToast(`رقم الواتساب: ${num.display}`);
                            }
                          }}
                          className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800"
                        >
                          نسخ
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Official WhatsApp Channel */}
              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
                <div className="mb-1 flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <MessageCircle className="h-4 w-4" />
                  <span>قناة الواتساب الرسمية للشركة</span>
                </div>
                <p className="mb-3 text-xs text-slate-400">
                  انضم لقناة VisioMark الرسمية لمتابعة أحدث التصميمات والعروض الحصرية أولاً بأول.
                </p>
                <a
                  href={COMPANY_CONTACT.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>متابعة قناة واتساب VisioMark</span>
                </a>
              </div>

              {/* Official Facebook Page */}
              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
                <div className="mb-1 flex items-center gap-2 text-xs font-bold text-sky-400">
                  <Share2 className="h-4 w-4" />
                  <span>صفحة فيسبوك الرسمية للشركة</span>
                </div>
                <p className="mb-3 text-xs text-slate-400">
                  تابع آخر أعمالنا أو راسلنا مباشرة عبر صفحة فيسبوك الرسمية.
                </p>
                <a
                  href={COMPANY_CONTACT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-xs font-bold text-sky-300 transition-colors hover:bg-sky-500/20"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>زيارة صفحة فيسبوك VisioMark</span>
                </a>
              </div>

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
        <div id="client-direct-message-form" className="lg:col-span-7">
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

      {/* Design Lightbox Modal */}
      {previewAsset && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-[#111827] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h4 className="text-base font-extrabold text-white">
                  {previewAsset.title}
                </h4>
                <p className="font-mono-tabular text-xs text-slate-400">
                  بواسطة {previewAsset.uploadedBy} · {previewAsset.createdAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                إغلاق
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto bg-[#090d16] p-4 text-center">
              <img
                src={previewAsset.imageDataUrl}
                alt={previewAsset.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[62vh] rounded-xl object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-4 text-xs">
              <p className="text-slate-300">
                {previewAsset.notes || 'لا توجد ملاحظات إضافية على هذا التصميم.'}
              </p>
              <a
                href={previewAsset.imageDataUrl}
                download={`${previewAsset.title.replace(/\s+/g, '_')}.jpg`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-500"
              >
                <Download className="h-4 w-4" />
                <span>تحميل الصورة</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
