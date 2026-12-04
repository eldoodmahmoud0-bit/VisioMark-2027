import React, { useState } from 'react';
import {
  Barcode,
  Bell,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Image as ImageIcon,
  LogOut,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { KANBAN_COLUMNS } from '../data/seedData';
import { COMPANY_CONTACT } from '../data/contactInfo';
import { compressImageFile } from '../utils/imageUpload';
import {
  getBrowserNotificationStatus,
  requestBrowserNotificationPermission,
} from '../utils/notifications';
import {
  buildDesignFinishedWhatsAppMessage,
  encodeCode39Segments,
  formatWhatsAppUrl,
  normalizeClientQueue,
} from '../utils/queueBarcode';
import {
  AdminAccount,
  AdminNotification,
  CaseStudy,
  ClientAccount,
  ClientMessage,
  ClientSurvey,
  DesignDeliveryReceipt,
  FunnelCounters,
  KanbanStage,
  OrderProject,
  PartnerName,
  PaymentStatus,
  PortfolioCategory,
  UploadedDesignAsset,
} from '../types/visiomark';

interface AdminSectionProps {
  admin: AdminAccount;
  admins: AdminAccount[];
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
  uploadedAssets: UploadedDesignAsset[];
  onUploadAssets: (
    assets: Omit<UploadedDesignAsset, 'id' | 'uploadedBy' | 'createdAt'>[]
  ) => void;
  onDeleteAsset: (assetId: string) => void;
  deliveryReceipts: DesignDeliveryReceipt[];
  onDeliverDesignToClient: (params: {
    client: ClientAccount;
    designTitle: string;
    imageDataUrl?: string;
    notes?: string;
  }) => void;
  notifications: AdminNotification[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onClearNotifications: () => void;
  onTestNotification: () => void;
  surveys: ClientSurvey[];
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
  admins,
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
  uploadedAssets,
  onUploadAssets,
  onDeleteAsset,
  deliveryReceipts,
  onDeliverDesignToClient,
  notifications,
  soundEnabled,
  onToggleSound,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onClearNotifications,
  onTestNotification,
  surveys,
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
  const [csImageUrl, setCsImageUrl] = useState('');

  const [assetTitle, setAssetTitle] = useState('');
  const [assetTargetClientId, setAssetTargetClientId] = useState<string>('all');
  const [assetNotes, setAssetNotes] = useState('');
  const [sendToClientNumberOnPublish, setSendToClientNumberOnPublish] =
    useState(true);
  const [stagedImages, setStagedImages] = useState<
    { id: string; fileName: string; dataUrl: string }[]
  >([]);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [recentDeliveryPrompt, setRecentDeliveryPrompt] = useState<{
    client: ClientAccount;
    queueLabel: string;
    barcodeCode: string;
    designTitle: string;
    notes?: string;
    imageDataUrl?: string;
  } | null>(null);

  const [confirmReset, setConfirmReset] = useState(false);
  const [userDirectoryTab, setUserDirectoryTab] = useState<'clients' | 'admins'>('clients');
  const [userSearch, setUserSearch] = useState('');
  const [barcodeScanInput, setBarcodeScanInput] = useState('');
  const [deliverModalClient, setDeliverModalClient] =
    useState<ClientAccount | null>(null);
  const [deliverTitle, setDeliverTitle] = useState('');
  const [deliverNotes, setDeliverNotes] = useState('');
  const [deliverImageDataUrl, setDeliverImageDataUrl] = useState('');
  const [deliverSentSuccess, setDeliverSentSuccess] = useState(false);

  const [browserNotifPerm, setBrowserNotifPerm] = useState(
    getBrowserNotificationStatus
  );
  const [selectedSurvey, setSelectedSurvey] = useState<ClientSurvey | null>(null);

  const unreadNotifications = notifications.filter((n) => !n.read);

  const handleEnableBrowserNotifications = async () => {
    const result = await requestBrowserNotificationPermission();
    setBrowserNotifPerm(result);
    if (result === 'granted') {
      onTestNotification();
    }
  };

  const enrichedClients = clients
    .map((c, idx) => ({
      client: c,
      queue: normalizeClientQueue(c, clients.length - idx),
    }))
    .sort((a, b) => a.queue.queueNumber - b.queue.queueNumber);

  const normalizedQuery = userSearch.trim().toLowerCase();
  const filteredClients = normalizedQuery
    ? enrichedClients.filter(
        ({ client: c, queue }) =>
          c.fullName.toLowerCase().includes(normalizedQuery) ||
          c.brandName.toLowerCase().includes(normalizedQuery) ||
          c.email.toLowerCase().includes(normalizedQuery) ||
          c.phone.toLowerCase().includes(normalizedQuery) ||
          queue.queueLabel.toLowerCase().includes(normalizedQuery) ||
          queue.barcodeCode.toLowerCase().includes(normalizedQuery)
      )
    : enrichedClients;

  const normalizedScan = barcodeScanInput.trim().toLowerCase();
  const queueClientsFiltered = normalizedScan
    ? enrichedClients.filter(
        ({ client: c, queue }) =>
          queue.barcodeCode.toLowerCase().includes(normalizedScan) ||
          queue.queueLabel.toLowerCase().includes(normalizedScan) ||
          String(queue.queueNumber) === normalizedScan ||
          c.phone.replace(/\s+/g, '').includes(normalizedScan.replace(/\s+/g, '')) ||
          c.fullName.toLowerCase().includes(normalizedScan) ||
          c.brandName.toLowerCase().includes(normalizedScan)
      )
    : enrichedClients;

  const openDeliverModalForClient = (client: ClientAccount) => {
    setDeliverModalClient(client);
    setDeliverTitle(`التصميم النهائي — ${client.brandName}`);
    setDeliverNotes('تم الانتهاء من التصميم واعتماد الجودة — جاهز للاستخدام.');
    const latestAssetForClient = uploadedAssets.find(
      (a) => a.targetClientId === client.id
    );
    setDeliverImageDataUrl(latestAssetForClient?.imageDataUrl || '');
    setDeliverSentSuccess(false);
  };

  const handleSelectQuickDeliverImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setDeliverImageDataUrl(dataUrl);
    } catch {
      // Ignore invalid image
    }
  };

  const handleConfirmDeliverToClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverModalClient) return;
    const cleanTitle =
      deliverTitle.trim() || `التصميم النهائي — ${deliverModalClient.brandName}`;
    onDeliverDesignToClient({
      client: deliverModalClient,
      designTitle: cleanTitle,
      imageDataUrl: deliverImageDataUrl || undefined,
      notes: deliverNotes.trim() || undefined,
    });
    setDeliverSentSuccess(true);
  };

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
      imageUrl: csImageUrl || undefined,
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
    setCsImageUrl('');
  };

  const handleSelectAssetFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploadError(null);
    setUploadBusy(true);
    try {
      const processed = await Promise.all(
        files.map(async (file, idx) => ({
          id: `stg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          fileName: file.name,
          dataUrl: await compressImageFile(file),
        }))
      );
      setStagedImages((prev) => [...prev, ...processed]);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'تعذر معالجة الصور المختارة.'
      );
    } finally {
      setUploadBusy(false);
    }
  };

  const handlePublishAssets = (e: React.FormEvent) => {
    e.preventDefault();
    if (stagedImages.length === 0) {
      setUploadError('يرجى اختيار صورة واحدة على الأقل قبل النشر.');
      return;
    }

    const selectedClient = clients.find((c) => c.id === assetTargetClientId);
    const targetLabel =
      assetTargetClientId === 'all' || !selectedClient
        ? 'جميع العملاء في البوابة'
        : `${selectedClient.brandName} (${selectedClient.fullName})`;

    const cleanTitle = assetTitle.trim();
    const isDirectFinish = Boolean(selectedClient && sendToClientNumberOnPublish);
    const nowTime = new Date().toLocaleString('ar-EG', {
      dateStyle: 'short',
      timeStyle: 'short',
    });

    const payload = stagedImages.map((img, idx) => {
      const fallbackName = img.fileName.replace(/\.[^/.]+$/, '') || 'تصميم جديد';
      const finalTitle = cleanTitle
        ? stagedImages.length > 1
          ? `${cleanTitle} (${idx + 1})`
          : cleanTitle
        : fallbackName;
      return {
        title: finalTitle,
        notes: assetNotes.trim() || undefined,
        imageDataUrl: img.dataUrl,
        targetClientId: selectedClient ? selectedClient.id : 'all',
        targetLabel,
        isFinishedDelivery: isDirectFinish,
        deliveredToPhone: isDirectFinish ? selectedClient?.phone : undefined,
        deliveredAt: isDirectFinish ? nowTime : undefined,
      };
    });

    onUploadAssets(payload);

    if (selectedClient && sendToClientNumberOnPublish) {
      const q = normalizeClientQueue(selectedClient, 1);
      onDeliverDesignToClient({
        client: selectedClient,
        designTitle: payload[0]?.title || 'التصميم النهائي',
        imageDataUrl: payload[0]?.imageDataUrl,
        notes: assetNotes.trim() || undefined,
      });
      setRecentDeliveryPrompt({
        client: selectedClient,
        queueLabel: q.queueLabel,
        barcodeCode: q.barcodeCode,
        designTitle: payload[0]?.title || 'التصميم النهائي',
        notes: assetNotes.trim() || undefined,
        imageDataUrl: payload[0]?.imageDataUrl,
      });
    } else {
      setRecentDeliveryPrompt(null);
    }

    setStagedImages([]);
    setAssetTitle('');
    setAssetNotes('');
    setUploadError(null);
  };

  const handleSelectCaseStudyImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setCsImageUrl(dataUrl);
    } catch {
      // Ignore invalid non-image files
    }
  };

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-bold text-emerald-400">
            إدارة الشركة · مسجّل باسم: {admin.partnerName}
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

      {/* Live Admin Notifications Center */}
      <div className="mb-6 rounded-2xl border border-slate-800 bg-[#111827] p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300">
              <Bell className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">
                  إشعارات تسجيل العملاء والنشاط الفوري
                </h3>
                {unreadNotifications.length > 0 && (
                  <span className="font-mono-tabular rounded-md bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {unreadNotifications.length} جديد
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                يظهر هنا تنبيه فوري بالصوت وإشعار المتصفح بمجرد تسجيل أي عميل جديد في التطبيق.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {browserNotifPerm !== 'unsupported' &&
              (browserNotifPerm === 'granted' ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                  <span>إشعارات المتصفح مفعّلة</span>
                </span>
              ) : browserNotifPerm === 'denied' ? (
                <span className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300">
                  إشعارات المتصفح محظورة من الإعدادات
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleEnableBrowserNotifications}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <Bell className="h-3.5 w-3.5" />
                  <span>تفعيل إشعارات المتصفح</span>
                </button>
              ))}

            <button
              type="button"
              onClick={onTestNotification}
              className="rounded-xl border border-slate-700 bg-[#090d16] px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
            >
              تجربة الإشعار
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                soundEnabled
                  ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-200'
                  : 'border-slate-700 bg-[#090d16] text-slate-400'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span>{soundEnabled ? 'الصوت مفعّل' : 'الصوت مكتوم'}</span>
            </button>

            {unreadNotifications.length > 0 && (
              <button
                type="button"
                onClick={onMarkAllNotificationsRead}
                className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                تحديد الكل كمقروء
              </button>
            )}

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onClearNotifications}
                className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-rose-300"
              >
                مسح السجل
              </button>
            )}
          </div>
        </div>

        {notifications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#090d16] px-6 py-6 text-center text-xs text-slate-500">
            لا توجد إشعارات جديدة حالياً — سيصلك إشعار هنا فور تسجيل أي عميل جديد.
          </div>
        ) : (
          <div className="max-h-72 space-y-2.5 overflow-y-auto">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 text-xs sm:flex-row sm:items-center ${
                  notif.read
                    ? 'border-slate-800 bg-[#090d16]'
                    : 'border-emerald-500/45 bg-emerald-500/10'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-white">{notif.title}</span>
                    {!notif.read && (
                      <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                        جديد
                      </span>
                    )}
                    <span className="font-mono-tabular text-[11px] text-slate-400">
                      {notif.createdAt}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-200">{notif.body}</p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {notif.phone && (
                    <a
                      href={formatWhatsAppUrl(notif.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-600/35"
                    >
                      <MessageCircle className="h-3 w-3" />
                      <span>تواصل واتساب</span>
                    </a>
                  )}
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => onMarkNotificationRead(notif.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#111827] px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800"
                    >
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span>تمت القراءة</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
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

      {/* Registered Users Directory (Clients & Admins) */}
      <div className="mb-8 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-4 flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-400" />
              <h3 className="text-lg font-extrabold text-white">
                سجل المسجلين في التطبيق ({clients.length + admins.length})
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              عرض فوري لجميع حسابات العملاء والإدارة المسجلين مع بيانات التواصل والنشاط.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#090d16] p-1">
              <button
                type="button"
                onClick={() => setUserDirectoryTab('clients')}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  userDirectoryTab === 'clients'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                العملاء ({clients.length})
              </button>
              <button
                type="button"
                onClick={() => setUserDirectoryTab('admins')}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  userDirectoryTab === 'admins'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                حسابات الإدارة ({admins.length})
              </button>
            </div>

            {userDirectoryTab === 'clients' && (
              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="بحث بالاسم أو البراند أو الرقم..."
                  className="w-56 rounded-xl border border-slate-700 bg-[#090d16] py-1.5 pl-3 pr-8 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                />
              </div>
            )}
          </div>
        </div>

        {userDirectoryTab === 'clients' ? (
          filteredClients.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#090d16] px-6 py-10 text-center text-xs text-slate-400">
              {clients.length === 0
                ? 'لا يوجد عملاء مسجلون في التطبيق حتى الآن — سيظهر هنا كل عميل فور إنشاء حسابه.'
                : 'لا توجد نتائج مطابقة لبحثك.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-bold">الانتظار والباركود</th>
                    <th className="pb-3 font-bold">العميل والبراند</th>
                    <th className="pb-3 font-bold">الهاتف والبريد</th>
                    <th className="pb-3 font-bold">التفاعل</th>
                    <th className="pb-3 font-bold">تاريخ التسجيل</th>
                    <th className="pb-3 font-bold">إجراءات سريعة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredClients.map(({ client, queue }) => {
                    const clientOrdersCount = orders.filter(
                      (o) =>
                        o.clientId === client.id ||
                        o.phone.replace(/\s+/g, '') === client.phone.replace(/\s+/g, '')
                    ).length;
                    const clientMessagesCount = messages.filter(
                      (m) => m.clientId === client.id
                    ).length;
                    const clientAssetsCount = uploadedAssets.filter(
                      (a) => a.targetClientId === client.id
                    ).length;

                    return (
                      <tr key={client.id} className="hover:bg-slate-900/50">
                        <td className="py-3.5 pl-3">
                          <div className="font-mono-tabular text-sm font-black text-emerald-400">
                            {queue.queueLabel}
                          </div>
                          <div className="font-mono-tabular text-[11px] text-indigo-300">
                            {queue.barcodeCode}
                          </div>
                        </td>
                        <td className="py-3.5 pl-3">
                          <div className="font-extrabold text-white">{client.fullName}</div>
                          <div className="mt-0.5 text-[11px] font-bold text-indigo-300">
                            {client.brandName}
                          </div>
                        </td>
                        <td className="py-3.5 pl-3">
                          <div
                            dir="ltr"
                            className="font-mono-tabular text-right font-bold text-slate-200"
                          >
                            {client.phone}
                          </div>
                          <div
                            dir="ltr"
                            className="font-mono-tabular mt-0.5 text-right text-[11px] text-slate-400"
                          >
                            {client.email}
                          </div>
                        </td>
                        <td className="py-3.5 pl-3 font-mono-tabular text-[11px] text-slate-300">
                          {clientOrdersCount} طلب · {clientMessagesCount} رسالة ·{' '}
                          {clientAssetsCount} صورة
                        </td>
                        <td className="py-3.5 pl-3 font-mono-tabular text-[11px] text-slate-400">
                          {client.createdAt}
                        </td>
                        <td className="py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDeliverModalForClient(client)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                            >
                              <Send className="h-3 w-3" />
                              <span>خلص وأرسل للرقم</span>
                            </button>
                            <a
                              href={formatWhatsAppUrl(client.phone)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-600/35"
                            >
                              <MessageCircle className="h-3 w-3" />
                              <span>واتساب</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                setAssetTargetClientId(client.id);
                                document
                                  .getElementById('admin-upload-assets-section')
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600/20 px-2.5 py-1 text-[11px] font-bold text-indigo-200 hover:bg-indigo-600/35"
                            >
                              <ImageIcon className="h-3 w-3" />
                              <span>رفع صورة</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {admins.map((adm) => {
              const isCurrent = adm.partnerName === admin.partnerName;
              return (
                <div
                  key={adm.partnerName}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#090d16] p-4 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-extrabold text-white">
                        {adm.partnerName}
                        {isCurrent && (
                          <span className="mr-2 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            الجلسة الحالية
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        دخول إداري بالاسم وكلمة المرور
                      </div>
                    </div>
                  </div>
                  <div className="font-mono-tabular text-[11px] text-slate-500">
                    {adm.createdAt}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Queue & Barcode Scanner + Instant Send to Client Phone */}
      <div className="mb-8 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Barcode className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white">
                طابور الانتظار والباركود — إرسال التصميم عند الانتهاء
              </h3>
              <p className="text-xs text-slate-400">
                امسح باركود العميل أو ابحث برقم الانتظار لإتمام التصميم وإرساله مباشرة على رقم العميل المسجل.
              </p>
            </div>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400" />
            <input
              type="text"
              value={barcodeScanInput}
              onChange={(e) => setBarcodeScanInput(e.target.value)}
              placeholder="امسح الباركود أو اكتب #001 أو رقم الهاتف..."
              className="w-full rounded-xl border border-emerald-500/40 bg-[#090d16] py-2 pl-3 pr-9 text-xs font-bold text-white placeholder-slate-500 outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        {queueClientsFiltered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#090d16] px-6 py-8 text-center text-xs text-slate-400">
            {clients.length === 0
              ? 'لا يوجد عملاء في قائمة الانتظار حالياً — كل عميل يسجل في التطبيق يحصل تلقائياً على رقم انتظار وباركود.'
              : 'لا يوجد عميل مطابق لكود الباركود أو رقم الانتظار المدخل.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {queueClientsFiltered.map(({ client, queue }) => {
              const latestReceipt = deliveryReceipts.find(
                (d) =>
                  d.clientId === client.id ||
                  d.phone.replace(/\s+/g, '') === client.phone.replace(/\s+/g, '')
              );
              const { segments, totalWidth } = encodeCode39Segments(
                queue.barcodeCode
              );
              return (
                <div
                  key={client.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090d16] p-4 text-xs"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-2xl font-black text-emerald-400">
                        {queue.queueLabel}
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          latestReceipt ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {latestReceipt
                          ? `تم التسليم · ${latestReceipt.sentAt}`
                          : 'في الانتظار / قيد العمل'}
                      </span>
                    </div>

                    <div className="text-sm font-extrabold text-white">
                      {client.brandName}
                    </div>
                    <div className="mt-0.5 text-slate-300">
                      {client.fullName} ·{' '}
                      <span dir="ltr" className="font-mono-tabular font-bold">
                        {client.phone}
                      </span>
                    </div>

                    <div className="mt-3 rounded-lg bg-white px-3 py-2 text-center">
                      <svg
                        viewBox={`0 0 ${totalWidth} 44`}
                        className="mx-auto h-9 w-full"
                        aria-hidden="true"
                      >
                        <rect
                          x="0"
                          y="0"
                          width={totalWidth}
                          height="44"
                          fill="#ffffff"
                        />
                        {segments.map((seg, idx) => (
                          <rect
                            key={idx}
                            x={seg.x}
                            y="3"
                            width={seg.width}
                            height="38"
                            fill="#090d16"
                          />
                        ))}
                      </svg>
                      <div
                        dir="ltr"
                        className="font-mono-tabular mt-0.5 text-[11px] font-black tracking-widest text-slate-950"
                      >
                        {queue.barcodeCode}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
                    <button
                      type="button"
                      onClick={() => openDeliverModalForClient(client)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 font-bold text-white hover:bg-emerald-500"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>انتهى؟ أرسل للرقم</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAssetTargetClientId(client.id);
                        setSendToClientNumberOnPublish(true);
                        document
                          .getElementById('admin-upload-assets-section')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="whitespace-nowrap rounded-lg border border-slate-700 px-3 py-2 font-bold text-slate-200 hover:bg-slate-800"
                    >
                      رفع ملف
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
            {admin.email || COMPANY_CONTACT.email}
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

      {/* Upload Design Images for Clients */}
      <div
        id="admin-upload-assets-section"
        className="mt-6 rounded-2xl border border-slate-800 bg-[#111827] p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-white">
              رفع صور وتصميمات للعملاء ({uploadedAssets.length})
            </h3>
            <p className="text-xs text-slate-400">
              ارفع صور التصميمات أو الحملات الإعلانية هنا لتظهر مباشرة داخل بوابة العميل مع إمكانية المعاينة والتحميل.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-300">
            <ImageIcon className="h-3.5 w-3.5" />
            <span>JPG / PNG / WebP / SVG</span>
          </span>
        </div>

        <form onSubmit={handlePublishAssets} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-200">
                عنوان التصميم أو الحملة
              </label>
              <input
                type="text"
                value={assetTitle}
                onChange={(e) => setAssetTitle(e.target.value)}
                placeholder="مثال: بوستر عرض الافتتاح — المقترح الأول"
                className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-200">
                العميل المستهدف بالعرض (برقم الانتظار والباركود)
              </label>
              <select
                value={assetTargetClientId}
                onChange={(e) => setAssetTargetClientId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-xs font-bold text-white outline-none focus:border-indigo-500"
              >
                <option value="all">جميع العملاء في البوابة (عام)</option>
                {enrichedClients.map(({ client: c, queue }) => (
                  <option key={c.id} value={c.id}>
                    {queue.queueLabel} ({queue.barcodeCode}) — {c.brandName} — {c.phone}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {assetTargetClientId !== 'all' &&
            (() => {
              const target = enrichedClients.find(
                ({ client }) => client.id === assetTargetClientId
              );
              if (!target) return null;
              return (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={sendToClientNumberOnPublish}
                      onChange={(e) =>
                        setSendToClientNumberOnPublish(e.target.checked)
                      }
                      className="h-4 w-4 accent-emerald-500"
                    />
                    <span className="font-bold text-emerald-200">
                      اعتبار التصميم منتهياً وإرساله لرقم العميل ({target.client.phone}) بكود {target.queue.queueLabel} / {target.queue.barcodeCode}
                    </span>
                  </div>
                </label>
              );
            })()}

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-200">
              ملاحظات للعميل حول التصميم (اختياري)
            </label>
            <input
              type="text"
              value={assetNotes}
              onChange={(e) => setAssetNotes(e.target.value)}
              placeholder="مثال: تم ضبط الألوان حسب هوية البراند — ننتظر رأيك واعتمادك"
              className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-dashed border-slate-700 bg-[#090d16] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-300">
              <div className="font-bold text-white">اختر صورة أو أكثر من جهازك</div>
              <div className="mt-0.5 text-slate-400">
                يتم ضغط الصور تلقائياً للحفاظ على سرعة التحميل في متصفح العميل.
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-slate-700">
              <Upload className="h-4 w-4 text-emerald-400" />
              <span>{uploadBusy ? 'جارٍ معالجة الصور...' : 'اختيار صور للرفع'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploadBusy}
                onChange={handleSelectAssetFiles}
                className="hidden"
              />
            </label>
          </div>

          {uploadError && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300">
              {uploadError}
            </p>
          )}

          {stagedImages.length > 0 && (
            <div className="space-y-3 rounded-xl border border-slate-800 bg-[#090d16] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-400">
                  صور جاهزة للنشر ({stagedImages.length})
                </span>
                <button
                  type="button"
                  onClick={() => setStagedImages([])}
                  className="text-slate-400 hover:text-rose-300"
                >
                  مسح المحدد
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {stagedImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative overflow-hidden rounded-xl border border-slate-700 bg-[#111827]"
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.fileName}
                      className="aspect-square w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setStagedImages((prev) => prev.filter((item) => item.id !== img.id))
                      }
                      aria-label="إزالة الصورة"
                      className="absolute left-1.5 top-1.5 rounded-full bg-slate-950/85 p-1 text-slate-200 hover:bg-rose-600 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>نشر الصور للعميل الآن</span>
                </button>
              </div>
            </div>
          )}
        </form>

        {recentDeliveryPrompt && (
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/45 bg-emerald-500/10 p-4 text-xs sm:flex-row sm:items-center">
            <div>
              <div className="font-extrabold text-emerald-300">
                تم تجهيز التصميم في بوابة العميل ({recentDeliveryPrompt.queueLabel} · {recentDeliveryPrompt.barcodeCode})
              </div>
              <p className="mt-0.5 text-slate-200">
                أرسل إشعار انتهاء التصميم مباشرة إلى رقم واتساب العميل ({recentDeliveryPrompt.client.phone}):
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={formatWhatsAppUrl(
                  recentDeliveryPrompt.client.phone,
                  buildDesignFinishedWhatsAppMessage({
                    clientName: recentDeliveryPrompt.client.fullName,
                    brandName: recentDeliveryPrompt.client.brandName,
                    queueLabel: recentDeliveryPrompt.queueLabel,
                    barcodeCode: recentDeliveryPrompt.barcodeCode,
                    designTitle: recentDeliveryPrompt.designTitle,
                    notes: recentDeliveryPrompt.notes,
                  })
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>إرسال على واتساب الرقم الآن</span>
              </a>
              {recentDeliveryPrompt.imageDataUrl && (
                <a
                  href={recentDeliveryPrompt.imageDataUrl}
                  download={`${recentDeliveryPrompt.designTitle.replace(/\s+/g, '_')}.jpg`}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2 font-bold text-white hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تحميل الصورة لإرفاقها</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setRecentDeliveryPrompt(null)}
                className="rounded-lg px-2 py-1 text-slate-400 hover:text-white"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}

        {/* Published Assets List */}
        <div className="mt-6 border-t border-slate-800 pt-5">
          <h4 className="mb-3 text-sm font-extrabold text-white">
            الصور المنشورة حالياً في بوابة العملاء
          </h4>
          {uploadedAssets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 px-6 py-8 text-center text-xs text-slate-500">
              لم يتم رفع أي صور للعملاء بعد — اختر الصور أعلاه وانشرها ليراها العميل فوراً.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {uploadedAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="overflow-hidden rounded-xl border border-slate-800 bg-[#090d16]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-950">
                    <img
                      src={asset.imageDataUrl}
                      alt={asset.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 text-xs">
                    <div className="font-extrabold text-white">{asset.title}</div>
                    <div className="mt-1 text-[11px] text-indigo-300">
                      موجّه إلى: {asset.targetLabel}
                    </div>
                    {asset.notes && (
                      <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-400">
                        {asset.notes}
                      </p>
                    )}
                    <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-[11px] text-slate-400">
                      <span className="font-mono-tabular">
                        {asset.uploadedBy} · {asset.createdAt}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteAsset(asset.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-bold text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Client Surveys Results */}
      <div className="mt-6 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-5 w-5 text-emerald-400" />
            <div>
              <h3 className="text-lg font-extrabold text-white">
                نتائج استبيانات العملاء ({surveys.length})
              </h3>
              <p className="text-xs text-slate-400">
                كل استبيان يعبئه عميل يظهر هنا بالتشخيص الكامل والأهداف والميزانية والذوق البصري.
              </p>
            </div>
          </div>
        </div>

        {surveys.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#090d16] px-6 py-10 text-center text-xs text-slate-500">
            لا توجد استبيانات مرسلة من العملاء حتى الآن.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {surveys.map((sv) => (
              <div
                key={sv.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090d16] p-4 text-xs"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] text-slate-400">
                      {sv.createdAt}
                    </span>
                    <span className="font-mono-tabular rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-extrabold text-emerald-300">
                      الجاهزية: {sv.readinessScore}%
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    {sv.brandName} — {sv.fullName}
                  </div>
                  <div className="mt-1 text-[11px] font-bold text-indigo-300">
                    {sv.industry} · {sv.businessStage}
                  </div>
                  <div className="mt-2.5 space-y-1 text-slate-300">
                    <div>
                      <span className="text-slate-400">الميزانية: </span>
                      <span className="font-bold">{sv.monthlyBudget}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">البدء: </span>
                      <span className="font-bold">{sv.timeline}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">الباقة المقترحة: </span>
                      <span className="font-bold text-emerald-300">
                        {sv.recommendedPackage}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => setSelectedSurvey(sv)}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500"
                  >
                    عرض التفاصيل الكاملة
                  </button>
                  <a
                    href={formatWhatsAppUrl(sv.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/20 px-3 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-600/35"
                  >
                    <MessageCircle className="h-3 w-3" />
                    <span>واتساب</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Survey Detail Modal */}
      {selectedSurvey && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedSurvey(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl space-y-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <p className="font-mono-tabular text-xs font-bold text-emerald-400">
                  جاهزية البراند: {selectedSurvey.readinessScore}% · {selectedSurvey.createdAt}
                </p>
                <h4 className="mt-1 text-lg font-black text-white">
                  {selectedSurvey.brandName} ({selectedSurvey.fullName})
                </h4>
                <p className="mt-0.5 text-slate-400">
                  {selectedSurvey.phone} · {selectedSurvey.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSurvey(null)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 font-bold text-slate-300 hover:bg-slate-800"
              >
                إغلاق
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-3.5">
                <div className="text-slate-400">المجال والمرحلة</div>
                <div className="mt-1 font-bold text-white">
                  {selectedSurvey.industry} — {selectedSurvey.businessStage}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090d16] p-3.5">
                <div className="text-slate-400">الميزانية والتوقيت</div>
                <div className="mt-1 font-bold text-white">
                  {selectedSurvey.monthlyBudget} · {selectedSurvey.timeline}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4 space-y-2">
              <div>
                <span className="font-bold text-indigo-300">الأهداف: </span>
                <span className="text-slate-200">{selectedSurvey.goals.join('، ')}</span>
              </div>
              <div>
                <span className="font-bold text-rose-300">أكبر تحدٍ: </span>
                <span className="text-slate-200">{selectedSurvey.biggestChallenge}</span>
              </div>
              <div>
                <span className="font-bold text-emerald-300">الجمهور والطابع: </span>
                <span className="text-slate-200">
                  {selectedSurvey.targetAudience} · {selectedSurvey.brandVibe.join('، ')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-bold text-slate-300">الألوان: </span>
                {selectedSurvey.preferredColors.map((hex) => (
                  <span
                    key={hex}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#111827] px-2 py-0.5 font-mono-tabular text-slate-200"
                  >
                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{ backgroundColor: hex }}
                    />
                    {hex}
                  </span>
                ))}
              </div>
              {selectedSurvey.competitors && (
                <div>
                  <span className="font-bold text-slate-300">المنافسون / الإلهام: </span>
                  <span className="text-slate-200">{selectedSurvey.competitors}</span>
                </div>
              )}
              {selectedSurvey.notes && (
                <div>
                  <span className="font-bold text-slate-300">ملاحظات العميل: </span>
                  <span className="text-slate-200">{selectedSurvey.notes}</span>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-slate-400">تقييم العميل الحالي (من 5)</div>
                <div className="mt-1 font-mono-tabular font-bold text-white">
                  التصميم: {selectedSurvey.designQualityRating}/5 · الرسالة:{' '}
                  {selectedSurvey.messageClarityRating}/5 · التحويل:{' '}
                  {selectedSurvey.conversionRating}/5
                </div>
              </div>
              <div className="text-left">
                <div className="text-slate-400">الوسيلة المفضلة</div>
                <div className="font-bold text-emerald-300">
                  {selectedSurvey.preferredChannel}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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

            <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-700 bg-[#090d16] px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                {csImageUrl ? (
                  <img
                    src={csImageUrl}
                    alt="معاينة صورة المعرض"
                    className="h-10 w-10 rounded-lg border border-slate-700 object-cover"
                  />
                ) : (
                  <ImageIcon className="h-5 w-5 text-slate-400" />
                )}
                <span>{csImageUrl ? 'تم إرفاق صورة للمشروع' : 'إرفاق صورة للتصميم (اختياري)'}</span>
              </div>
              <div className="flex items-center gap-2">
                {csImageUrl && (
                  <button
                    type="button"
                    onClick={() => setCsImageUrl('')}
                    className="text-[11px] font-bold text-rose-300 hover:underline"
                  >
                    إزالة
                  </button>
                )}
                <label className="cursor-pointer rounded-lg bg-slate-800 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-700">
                  <span>{csImageUrl ? 'تغيير الصورة' : 'رفع صورة'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelectCaseStudyImage}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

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

      {/* Deliver Finished Design to Client Number Modal */}
      {deliverModalClient &&
        (() => {
          const targetQueue = normalizeClientQueue(deliverModalClient, 1);
          const waDeliveryUrl = formatWhatsAppUrl(
            deliverModalClient.phone,
            buildDesignFinishedWhatsAppMessage({
              clientName: deliverModalClient.fullName,
              brandName: deliverModalClient.brandName,
              queueLabel: targetQueue.queueLabel,
              barcodeCode: targetQueue.barcodeCode,
              designTitle:
                deliverTitle.trim() ||
                `التصميم النهائي — ${deliverModalClient.brandName}`,
              notes: deliverNotes.trim() || undefined,
            })
          );

          return (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
              onClick={() => setDeliverModalClient(null)}
            >
              <form
                onSubmit={handleConfirmDeliverToClient}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl space-y-4 text-xs"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <p className="font-mono-tabular font-bold text-emerald-400">
                      رقم الانتظار: {targetQueue.queueLabel} · باركود: {targetQueue.barcodeCode}
                    </p>
                    <h4 className="mt-1 text-lg font-black text-white">
                      إرسال التصميم عند الانتهاء إلى رقم العميل
                    </h4>
                    <p className="mt-0.5 text-slate-400">
                      {deliverModalClient.fullName} — {deliverModalClient.brandName} (
                      <span dir="ltr" className="font-mono-tabular text-slate-200">
                        {deliverModalClient.phone}
                      </span>
                      )
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeliverModalClient(null)}
                    className="rounded-lg border border-slate-700 px-3 py-1 font-bold text-slate-300 hover:bg-slate-800"
                  >
                    إغلاق
                  </button>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-200">
                    اسم التصميم النهائي
                  </label>
                  <input
                    type="text"
                    required
                    value={deliverTitle}
                    onChange={(e) => setDeliverTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-200">
                    رسالة أو ملاحظات التسليم (اختياري)
                  </label>
                  <textarea
                    rows={2}
                    value={deliverNotes}
                    onChange={(e) => setDeliverNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-700 bg-[#090d16] px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    {deliverImageDataUrl ? (
                      <img
                        src={deliverImageDataUrl}
                        alt="معاينة التصميم النهائي"
                        className="h-12 w-12 rounded-lg border border-slate-700 object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-slate-400" />
                    )}
                    <div>
                      <div className="font-bold text-white">
                        {deliverImageDataUrl
                          ? 'تم إرفاق صورة التصميم النهائي'
                          : 'إرفاق صورة التصميم النهائي'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        تظهر فوراً في بوابة العميل ويمكنك تحميلها لإرفاقها في واتساب.
                      </div>
                    </div>
                  </div>
                  <label className="cursor-pointer whitespace-nowrap rounded-lg bg-slate-800 px-3 py-1.5 font-bold text-white hover:bg-slate-700">
                    <span>{deliverImageDataUrl ? 'تغيير' : 'اختر صورة'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSelectQuickDeliverImage}
                      className="hidden"
                    />
                  </label>
                </div>

                {!deliverSentSuccess ? (
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 font-bold text-white hover:bg-emerald-500"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>تأكيد انتهاء التصميم وإرساله للعميل</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-xl border border-emerald-500/45 bg-emerald-500/10 p-4">
                    <div className="font-extrabold text-emerald-300">
                      تم حفظ التسليم وإرسال إشعار لبوابة العميل برقم {targetQueue.queueLabel}!
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={waDeliveryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2.5 font-bold text-white hover:bg-emerald-500"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>إرسال الآن على واتساب ({deliverModalClient.phone})</span>
                      </a>
                      {deliverImageDataUrl && (
                        <a
                          href={deliverImageDataUrl}
                          download={`${deliverTitle.replace(/\s+/g, '_')}.jpg`}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 font-bold text-white hover:bg-slate-800"
                        >
                          <Download className="h-4 w-4" />
                          <span>تحميل الصورة</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>
          );
        })()}
    </section>
  );
};
