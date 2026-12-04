import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { LandingWelcome } from './components/LandingWelcome';
import { HomeSection } from './components/HomeSection';
import { PortfolioSection } from './components/PortfolioSection';
import { OrderSection } from './components/OrderSection';
import { InteriorDesignSection } from './components/InteriorDesignSection';
import { AppDesignSection } from './components/AppDesignSection';
import { ClientSurveySection } from './components/ClientSurveySection';
import { ClientPortalSection } from './components/ClientPortalSection';
import { AdminSection } from './components/AdminSection';
import { AuthGateSection } from './components/AuthGateSection';
import {
  INITIAL_CASE_STUDIES,
  INITIAL_FUNNEL,
  INITIAL_ORDERS,
  SERVICE_OPTIONS,
} from './data/seedData';
import { COMPANY_CONTACT } from './data/contactInfo';
import {
  playNotificationChime,
  showBrowserNotification,
} from './utils/notifications';
import { normalizeClientQueue } from './utils/queueBarcode';
import {
  AdminAccount,
  AdminNotification,
  AuthSession,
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
  TabId,
  UploadedDesignAsset,
} from './types/visiomark';

const KEY_ORDERS = 'visiomark_orders_clean_v1';
const KEY_FUNNEL = 'visiomark_funnel_clean_v1';
const KEY_CASES = 'visiomark_cases_clean_v1';
const KEY_CLIENTS = 'visiomark_clients_clean_v1';
const KEY_ADMINS = 'visiomark_admins_clean_v1';
const KEY_SESSION = 'visiomark_session_clean_v1';
const KEY_MESSAGES = 'visiomark_messages_clean_v1';
const KEY_ASSETS = 'visiomark_assets_clean_v1';
const KEY_DELIVERIES = 'visiomark_deliveries_clean_v1';
const KEY_NOTIFICATIONS = 'visiomark_notifications_clean_v1';
const KEY_ADMIN_SOUND = 'visiomark_admin_sound_clean_v1';
const KEY_SURVEYS = 'visiomark_surveys_clean_v1';
const SYNC_CHANNEL = 'visiomark_sync_channel_v1';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [orders, setOrders] = useState<OrderProject[]>(() =>
    loadJson<OrderProject[]>(KEY_ORDERS, INITIAL_ORDERS)
  );
  const [funnel, setFunnel] = useState<FunnelCounters>(() =>
    loadJson<FunnelCounters>(KEY_FUNNEL, INITIAL_FUNNEL)
  );
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>(() =>
    loadJson<CaseStudy[]>(KEY_CASES, INITIAL_CASE_STUDIES)
  );
  const [clients, setClients] = useState<ClientAccount[]>(() => {
    const raw = loadJson<ClientAccount[]>(KEY_CLIENTS, []);
    return raw.map((c, idx) => ({
      ...c,
      ...normalizeClientQueue(c, raw.length - idx),
    }));
  });
  const [admins, setAdmins] = useState<AdminAccount[]>(() =>
    loadJson<AdminAccount[]>(KEY_ADMINS, [])
  );
  const [messages, setMessages] = useState<ClientMessage[]>(() =>
    loadJson<ClientMessage[]>(KEY_MESSAGES, [])
  );
  const [uploadedAssets, setUploadedAssets] = useState<UploadedDesignAsset[]>(() =>
    loadJson<UploadedDesignAsset[]>(KEY_ASSETS, [])
  );
  const [deliveryReceipts, setDeliveryReceipts] = useState<DesignDeliveryReceipt[]>(
    () => loadJson<DesignDeliveryReceipt[]>(KEY_DELIVERIES, [])
  );
  const [notifications, setNotifications] = useState<AdminNotification[]>(() =>
    loadJson<AdminNotification[]>(KEY_NOTIFICATIONS, [])
  );
  const [surveys, setSurveys] = useState<ClientSurvey[]>(() =>
    loadJson<ClientSurvey[]>(KEY_SURVEYS, [])
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadJson<boolean>(KEY_ADMIN_SOUND, true)
  );
  const [session, setSession] = useState<AuthSession>(() =>
    loadJson<AuthSession>(KEY_SESSION, { role: 'guest' })
  );
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    const saved = loadJson<AuthSession>(KEY_SESSION, { role: 'guest' });
    if (saved.role === 'admin') return 'admin';
    if (saved.role === 'client') return 'client';
    return 'auth';
  });

  const [selectedClientOrderId, setSelectedClientOrderId] = useState<string>('');
  const [partnerFilter, setPartnerFilter] = useState<'الكل' | PartnerName>('الكل');
  const [homeView, setHomeView] = useState<'welcome' | 'audit'>('welcome');

  const [prefillBrief, setPrefillBrief] = useState<string | undefined>(undefined);
  const [prefillCategory, setPrefillCategory] = useState<
    Exclude<PortfolioCategory, 'الكل'> | undefined
  >(undefined);
  const [prefillService, setPrefillService] = useState<string | undefined>(undefined);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Clear legacy v1 demo keys if present
  useEffect(() => {
    try {
      localStorage.removeItem('visiomark_orders_v1');
      localStorage.removeItem('visiomark_funnel_v1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_FUNNEL, JSON.stringify(funnel));
    } catch {
      // Ignore
    }
  }, [funnel]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_CASES, JSON.stringify(caseStudies));
    } catch {
      // Ignore
    }
  }, [caseStudies]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_CLIENTS, JSON.stringify(clients));
    } catch {
      // Ignore
    }
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_ADMINS, JSON.stringify(admins));
    } catch {
      // Ignore
    }
  }, [admins]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_SESSION, JSON.stringify(session));
    } catch {
      // Ignore
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_MESSAGES, JSON.stringify(messages));
    } catch {
      // Ignore
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_ASSETS, JSON.stringify(uploadedAssets));
    } catch {
      setToastMsg('مساحة التخزين في المتصفح ممتلئة — احذف بعض الصور القديمة.');
    }
  }, [uploadedAssets]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_NOTIFICATIONS, JSON.stringify(notifications));
    } catch {
      // Ignore
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_ADMIN_SOUND, JSON.stringify(soundEnabled));
    } catch {
      // Ignore
    }
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_DELIVERIES, JSON.stringify(deliveryReceipts));
    } catch {
      // Ignore
    }
  }, [deliveryReceipts]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_SURVEYS, JSON.stringify(surveys));
    } catch {
      // Ignore
    }
  }, [surveys]);

  // Real-time cross-tab synchronization for client registrations, deliveries & notifications
  useEffect(() => {
    const triggerIncomingAdminAlert = (incomingNotif?: AdminNotification) => {
      if (session.role !== 'admin') return;
      if (soundEnabled) {
        playNotificationChime();
      }
      if (incomingNotif) {
        setToastMsg(`إشعار جديد: ${incomingNotif.body}`);
        showBrowserNotification(incomingNotif.title, incomingNotif.body);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === KEY_CLIENTS) {
        const raw = loadJson<ClientAccount[]>(KEY_CLIENTS, []);
        setClients(
          raw.map((c, idx) => ({
            ...c,
            ...normalizeClientQueue(c, raw.length - idx),
          }))
        );
      }
      if (e.key === KEY_NOTIFICATIONS) {
        const latest = loadJson<AdminNotification[]>(KEY_NOTIFICATIONS, []);
        setNotifications(latest);
        if (latest[0] && !latest[0].read) {
          triggerIncomingAdminAlert(latest[0]);
        }
      }
      if (e.key === KEY_ORDERS) {
        setOrders(loadJson<OrderProject[]>(KEY_ORDERS, INITIAL_ORDERS));
      }
      if (e.key === KEY_MESSAGES) {
        setMessages(loadJson<ClientMessage[]>(KEY_MESSAGES, []));
      }
      if (e.key === KEY_ASSETS) {
        setUploadedAssets(loadJson<UploadedDesignAsset[]>(KEY_ASSETS, []));
      }
      if (e.key === KEY_DELIVERIES) {
        setDeliveryReceipts(
          loadJson<DesignDeliveryReceipt[]>(KEY_DELIVERIES, [])
        );
      }
      if (e.key === KEY_SURVEYS) {
        setSurveys(loadJson<ClientSurvey[]>(KEY_SURVEYS, []));
      }
    };

    window.addEventListener('storage', handleStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL);
      channel.onmessage = (event) => {
        if (event.data?.type === 'admin_notification') {
          setClients(loadJson<ClientAccount[]>(KEY_CLIENTS, []));
          setSurveys(loadJson<ClientSurvey[]>(KEY_SURVEYS, []));
          const latest = loadJson<AdminNotification[]>(KEY_NOTIFICATIONS, []);
          setNotifications(latest);
          triggerIncomingAdminAlert(event.data.notification as AdminNotification);
        }
        if (event.data?.type === 'design_delivered') {
          const receipt = event.data.receipt as DesignDeliveryReceipt;
          setDeliveryReceipts(
            loadJson<DesignDeliveryReceipt[]>(KEY_DELIVERIES, [])
          );
          setUploadedAssets(loadJson<UploadedDesignAsset[]>(KEY_ASSETS, []));
          if (
            session.role === 'client' &&
            session.clientId === receipt?.clientId
          ) {
            playNotificationChime();
            setToastMsg(
              `تصميمك خلص! تم إرسال "${receipt.designTitle}" إلى رقمك (${receipt.phone}).`
            );
            showBrowserNotification(
              `تصميمك جاهز — VisioMark (${receipt.queueLabel})`,
              `تم إرسال "${receipt.designTitle}" على رقمك ${receipt.phone}`
            );
          }
        }
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, [session, soundEnabled]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = (msg: string) => setToastMsg(msg);

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    if (tab === 'home') {
      setHomeView('welcome');
    }
    if (tab === 'portfolio') {
      setFunnel((prev) => ({ ...prev, portfolioViews: prev.portfolioViews + 1 }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuditRun = () => {
    setFunnel((prev) => ({ ...prev, adAudits: prev.adAudits + 1 }));
  };

  const handleStartOrderFromAudit = (brief: string, service: string) => {
    setPrefillBrief(brief);
    setPrefillService(service);
    setActiveTab('order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderSimilarFromPortfolio = (
    category: Exclude<PortfolioCategory, 'الكل'>,
    note: string
  ) => {
    setPrefillCategory(category);
    setPrefillBrief(note);
    setActiveTab('order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateOrder: Parameters<typeof OrderSection>[0]['onCreateOrder'] = (
    payload
  ) => {
    const nextNumber = 101 + orders.length;
    const assignedPartner: PartnerName = nextNumber % 2 === 0 ? 'مهند' : 'محمود';
    const matchedClient =
      clients.find(
        (c) =>
          c.id === payload.clientId ||
          c.phone.replace(/\s+/g, '') === payload.phone.replace(/\s+/g, '')
      ) || null;
    const queueInfo = matchedClient
      ? normalizeClientQueue(matchedClient, 1)
      : null;

    const newOrder: OrderProject = {
      ...payload,
      id: `ord-${Date.now()}`,
      trackingCode: `VM-2026-${nextNumber}`,
      queueNumber: queueInfo?.queueNumber,
      queueLabel: queueInfo?.queueLabel,
      barcodeCode: queueInfo?.barcodeCode,
      stage: 'new',
      assignedPartner,
      quotedPriceEgp: null,
      paymentStatus: 'pending_quote',
      strategyNote:
        'تم استلام الطلب والعقد بنجاح. يعمل الفريق حالياً على إعداد ملف Brand DNA وبناء فرضية اختبار A/B الأولى.',
      abComparison: {
        variantALabel: 'النسخة A — قيد التحليل',
        variantACtr: '—',
        variantACostPerMsg: '—',
        variantBLabel: 'النسخة B — قيد التحليل',
        variantBCtr: '—',
        variantBCostPerMsg: '—',
        winner: 'A',
        insight: 'ستظهر بيانات المقارنة بمجرد إطلاق الحملة بعد التسعير والاعتماد.',
      },
      clientApprovalStatus: 'pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSelectedClientOrderId(newOrder.id);
    setFunnel((prev) => ({
      ...prev,
      contractsSigned: prev.contractsSigned + 1,
    }));
    return newOrder;
  };

  const handleClientDecision = (
    orderId: string,
    decision: 'approved' | 'revision_requested',
    note?: string
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              clientApprovalStatus: decision,
              clientRevisionNote: note ?? o.clientRevisionNote,
              stage: decision === 'approved' ? 'delivered' : o.stage,
            }
          : o
      )
    );
    showToast(
      decision === 'approved'
        ? 'تم اعتماد التصميم النهائي بنجاح وتحديث المرحلة.'
        : 'تم إرسال ملاحظة التعديل مباشرة إلى لوحة الإدارة.'
    );
  };

  const handleDeliverDesignToClient = ({
    client,
    designTitle,
    imageDataUrl,
    notes,
  }: {
    client: ClientAccount;
    designTitle: string;
    imageDataUrl?: string;
    notes?: string;
  }) => {
    const sender: PartnerName =
      session.role === 'admin' ? session.partnerName : 'محمود';
    const q = normalizeClientQueue(client, 1);
    const nowLabel = new Date().toLocaleString('ar-EG', {
      dateStyle: 'short',
      timeStyle: 'short',
    });

    const receipt: DesignDeliveryReceipt = {
      id: `del-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      clientId: client.id,
      clientName: client.fullName,
      brandName: client.brandName,
      phone: client.phone,
      queueLabel: q.queueLabel,
      barcodeCode: q.barcodeCode,
      designTitle,
      imageDataUrl,
      notes,
      sentBy: sender,
      sentAt: nowLabel,
    };

    const nextReceipts = [receipt, ...deliveryReceipts];
    setDeliveryReceipts(nextReceipts);
    try {
      localStorage.setItem(KEY_DELIVERIES, JSON.stringify(nextReceipts));
    } catch {
      // Ignore storage error
    }

    if (imageDataUrl) {
      const alreadyStored = uploadedAssets.some(
        (a) =>
          a.targetClientId === client.id &&
          a.title === designTitle &&
          a.imageDataUrl === imageDataUrl
      );
      if (!alreadyStored) {
        const assetItem: UploadedDesignAsset = {
          id: `asset-${Date.now()}`,
          title: designTitle,
          notes,
          imageDataUrl,
          targetClientId: client.id,
          targetLabel: `${client.brandName} (${client.fullName})`,
          uploadedBy: sender,
          createdAt: new Date().toISOString().slice(0, 10),
          isFinishedDelivery: true,
          deliveredToPhone: client.phone,
          deliveredAt: nowLabel,
        };
        const nextAssets = [assetItem, ...uploadedAssets];
        setUploadedAssets(nextAssets);
        try {
          localStorage.setItem(KEY_ASSETS, JSON.stringify(nextAssets));
        } catch {
          // Ignore storage error
        }
      }
    }

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel(SYNC_CHANNEL);
        ch.postMessage({ type: 'design_delivered', receipt });
        ch.close();
      } catch {
        // Ignore
      }
    }

    showToast(
      `تم تأكيد انتهاء التصميم وإرساله لبوابة العميل (${q.queueLabel}) وتجهيز الإرسال لرقم ${client.phone}.`
    );
  };

  const handleMoveStage = (orderId: string, stage: KanbanStage) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, stage } : o))
    );
    if (stage === 'delivered' && targetOrder) {
      const matchedClient = clients.find(
        (c) =>
          c.id === targetOrder.clientId ||
          c.phone.replace(/\s+/g, '') === targetOrder.phone.replace(/\s+/g, '')
      );
      if (matchedClient) {
        handleDeliverDesignToClient({
          client: matchedClient,
          designTitle: `${targetOrder.serviceType} (${targetOrder.trackingCode})`,
          notes: targetOrder.strategyNote,
        });
        return;
      }
    }
    showToast('تم تحديث مرحلة المشروع في لوحة Kanban.');
  };

  const handleAssignPartner = (orderId: string, partner: PartnerName) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, assignedPartner: partner } : o))
    );
    showToast(`تم إسناد المشروع إلى ${partner}.`);
  };

  const handleUpdateQuoteAndPayment = (
    orderId: string,
    quotedPriceEgp: number | null,
    paymentStatus: PaymentStatus,
    strategyNote: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const wasPaidOrCredit =
          o.paymentStatus === 'paid' || o.paymentStatus === 'credit_active';
        const nowPaidOrCredit =
          paymentStatus === 'paid' || paymentStatus === 'credit_active';
        if (!wasPaidOrCredit && nowPaidOrCredit) {
          setFunnel((f) => ({ ...f, activePaidClients: f.activePaidClients + 1 }));
        }
        return {
          ...o,
          quotedPriceEgp,
          paymentStatus,
          strategyNote,
        };
      })
    );
    showToast('تم حفظ التسعير ومذكرة Strategy Note في بوابة العميل.');
  };

  const handleAddCaseStudy = (study: Omit<CaseStudy, 'id'>) => {
    const newCase: CaseStudy = {
      ...study,
      id: `cs-${Date.now()}`,
    };
    setCaseStudies((prev) => [newCase, ...prev]);
    showToast('تمت إضافة دراسة الحالة بنجاح إلى معرض النتائج.');
  };

  const handleResetAllData = () => {
    setOrders(INITIAL_ORDERS);
    setFunnel(INITIAL_FUNNEL);
    setCaseStudies(INITIAL_CASE_STUDIES);
    setClients([]);
    setMessages([]);
    setUploadedAssets([]);
    setDeliveryReceipts([]);
    setNotifications([]);
    setSurveys([]);
    showToast('تم تصفير كافة العملاء والأرباح والبيانات بنجاح.');
  };

  const handleSubmitSurvey = (
    payload: Omit<ClientSurvey, 'id' | 'createdAt'>
  ): ClientSurvey => {
    const newSurvey: ClientSurvey = {
      ...payload,
      id: `sv-${Date.now()}`,
      createdAt: new Date().toLocaleString('ar-EG', {
        dateStyle: 'short',
        timeStyle: 'short',
      }),
    };

    const nextSurveys = [newSurvey, ...surveys];
    setSurveys(nextSurveys);
    try {
      localStorage.setItem(KEY_SURVEYS, JSON.stringify(nextSurveys));
    } catch {
      // Ignore
    }

    pushAdminNotification({
      type: 'survey_submitted',
      title: `استبيان عميل جديد: ${newSurvey.brandName}`,
      body: `أكمل "${newSurvey.fullName}" استبيان البراند بمؤشر جاهزية ${newSurvey.readinessScore}% (${newSurvey.monthlyBudget}).`,
      clientName: newSurvey.fullName,
      brandName: newSurvey.brandName,
      phone: newSurvey.phone,
      email: newSurvey.email,
    });

    showToast('تم إرسال الاستبيان بنجاح وإعداد تقريرك التشخيصي.');
    return newSurvey;
  };

  const pushAdminNotification = (
    item: Omit<AdminNotification, 'id' | 'createdAt' | 'read'>
  ) => {
    const timestamp = new Date().toLocaleString('ar-EG', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
    const created: AdminNotification = {
      ...item,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: timestamp,
      read: false,
    };

    const nextNotifications = [created, ...notifications];
    setNotifications(nextNotifications);
    try {
      localStorage.setItem(KEY_NOTIFICATIONS, JSON.stringify(nextNotifications));
    } catch {
      // Ignore storage error
    }

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel(SYNC_CHANNEL);
        ch.postMessage({ type: 'admin_notification', notification: created });
        ch.close();
      } catch {
        // Ignore
      }
    }

    showBrowserNotification(created.title, created.body);
  };

  const handleRegisterClientAccount = (
    account: ClientAccount,
    switchToClientTab: boolean
  ) => {
    const nextClients = [account, ...clients];
    setClients(nextClients);
    try {
      localStorage.setItem(KEY_CLIENTS, JSON.stringify(nextClients));
    } catch {
      // Ignore
    }

    pushAdminNotification({
      type: 'client_registered',
      title: `عميل جديد سجّل في VisioMark: ${account.brandName}`,
      body: `قام "${account.fullName}" بتسجيل حساب للنشاط "${account.brandName}" (${account.phone}).`,
      clientName: account.fullName,
      brandName: account.brandName,
      phone: account.phone,
      email: account.email,
    });

    setSession({
      role: 'client',
      clientId: account.id,
      fullName: account.fullName,
      brandName: account.brandName,
    });
    if (switchToClientTab) {
      setActiveTab('client');
    }
    showToast(`مرحباً بك يا ${account.fullName} — تم إنشاء حسابك بنجاح.`);
  };

  const handleLoginAdminAccount = (
    account: AdminAccount,
    switchToAdminTab: boolean
  ) => {
    setSession({
      role: 'admin',
      partnerName: account.partnerName,
      email: account.email,
    });
    if (switchToAdminTab) {
      setActiveTab('admin');
    }
    const unread = notifications.filter((n) => !n.read).length;
    if (unread > 0) {
      if (soundEnabled) {
        playNotificationChime();
      }
      showToast(`مرحباً ${account.partnerName} — لديك ${unread} إشعار لتسجيل عملاء جدد.`);
    } else {
      showToast(`مرحباً بك في إدارة الشركة، ${account.partnerName}.`);
    }
  };

  const handleTestAdminNotification = () => {
    if (soundEnabled) {
      playNotificationChime();
    }
    const shown = showBrowserNotification(
      'تجربة إشعار الإدارة — VisioMark',
      'إشعارات تسجيل العملاء الجدد تعمل الآن بنجاح.'
    );
    showToast(
      shown
        ? 'تم إرسال إشعار تجريبي للمتصفح وتشغيل الصوت.'
        : 'تم تشغيل التنبيه — فعّل إشعارات المتصفح لتصلك على سطح المكتب أيضاً.'
    );
  };

  const handleUploadAssets = (
    items: Omit<UploadedDesignAsset, 'id' | 'uploadedBy' | 'createdAt'>[]
  ) => {
    if (session.role !== 'admin' || items.length === 0) return;
    const now = new Date().toISOString().slice(0, 10);
    const created: UploadedDesignAsset[] = items.map((item, idx) => ({
      ...item,
      id: `asset-${Date.now()}-${idx}`,
      uploadedBy: session.partnerName,
      createdAt: now,
    }));
    setUploadedAssets((prev) => [...created, ...prev]);
    showToast(
      created.length === 1
        ? 'تم رفع الصورة ونشرها في بوابة العميل بنجاح.'
        : `تم رفع ${created.length} صور ونشرها في بوابة العميل بنجاح.`
    );
  };

  const handleDeleteAsset = (assetId: string) => {
    setUploadedAssets((prev) => prev.filter((a) => a.id !== assetId));
    showToast('تم حذف الصورة من بوابة العميل.');
  };

  const handleSendClientMessage = (topic: string, body: string) => {
    if (session.role !== 'client') return;
    const account = clients.find((c) => c.id === session.clientId);
    if (!account) return;
    const newMsg: ClientMessage = {
      id: `msg-${Date.now()}`,
      clientId: account.id,
      clientName: account.fullName,
      brandName: account.brandName,
      clientEmail: account.email,
      topic,
      body,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setMessages((prev) => [newMsg, ...prev]);
    showToast('تم إرسال رسالتك إلى فريق الإدارة بنجاح.');
  };

  const handleReplyToMessage = (messageId: string, replyText: string) => {
    if (session.role !== 'admin') return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? {
              ...m,
              adminReply: replyText,
              repliedBy: session.partnerName,
              repliedAt: new Date().toISOString().slice(0, 10),
            }
          : m
      )
    );
    showToast('تم إرسال رد الإدارة للعميل.');
  };

  const loggedInClient =
    session.role === 'client'
      ? clients.find((c) => c.id === session.clientId) || null
      : null;

  const loggedInAdmin =
    session.role === 'admin'
      ? admins.find((a) => a.partnerName === session.partnerName) || null
      : null;

  const unreadAdminNotifications = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        activeTab={activeTab}
        session={session}
        unreadAdminNotifications={unreadAdminNotifications}
        onSelectTab={handleSelectTab}
        onOpenAuth={() => {
          if (session.role === 'admin') {
            handleSelectTab('admin');
          } else if (session.role === 'client') {
            handleSelectTab('client');
          } else {
            handleSelectTab('auth');
          }
        }}
      />

      <main className="flex-1">
        {activeTab === 'auth' && (
          <AuthGateSection
            key="auth-entry"
            initialPortalType="client"
            clients={clients}
            admins={admins}
            onContinueAsGuest={() => handleSelectTab('home')}
            onRegisterClient={(account) => handleRegisterClientAccount(account, true)}
            onLoginClient={(account) => {
              setSession({
                role: 'client',
                clientId: account.id,
                fullName: account.fullName,
                brandName: account.brandName,
              });
              setActiveTab('client');
              showToast(`تم تسجيل الدخول لحساب ${account.brandName}.`);
            }}
            onRegisterAdmin={(account) => {
              setAdmins((prev) => [...prev, account]);
              setSession({
                role: 'admin',
                partnerName: account.partnerName,
                email: account.email,
              });
              setActiveTab('admin');
              showToast(`تم تفعيل حساب الإدارة (${account.partnerName}).`);
            }}
            onLoginAdmin={(account) => handleLoginAdminAccount(account, true)}
          />
        )}

        {activeTab === 'home' &&
          (homeView === 'welcome' ? (
            <LandingWelcome
              isGuest={session.role === 'guest'}
              onNavigate={handleSelectTab}
              onOpenAdAudit={() => {
                setHomeView('audit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : (
            <div>
              <div className="mx-auto max-w-[1240px] px-4 pt-6 sm:px-6">
                <button
                  type="button"
                  onClick={() => setHomeView('welcome')}
                  className="text-xs font-bold text-indigo-400 hover:underline"
                >
                  ← العودة إلى الرسالة الترحيبية
                </button>
              </div>
              <HomeSection
                onNavigate={handleSelectTab}
                onAuditRun={handleAuditRun}
                onStartOrderFromAudit={handleStartOrderFromAudit}
              />
            </div>
          ))}

        {activeTab === 'portfolio' && (
          <PortfolioSection
            caseStudies={caseStudies}
            onOrderSimilar={handleOrderSimilarFromPortfolio}
            onStartFirstOrder={() => handleSelectTab('order')}
          />
        )}

        {activeTab === 'interior' && (
          <InteriorDesignSection
            onRequestInteriorOrder={(cat, brief) => {
              setPrefillCategory(cat);
              setPrefillService(SERVICE_OPTIONS[4]);
              setPrefillBrief(brief);
              handleSelectTab('order');
            }}
          />
        )}

        {activeTab === 'apps' && (
          <AppDesignSection
            onRequestAppOrder={(cat, brief) => {
              setPrefillCategory(cat);
              setPrefillService(SERVICE_OPTIONS[5]);
              setPrefillBrief(brief);
              handleSelectTab('order');
            }}
          />
        )}

        {activeTab === 'order' && (
          <OrderSection
            loggedInClient={loggedInClient}
            prefillBrief={prefillBrief}
            prefillCategory={prefillCategory}
            prefillService={prefillService}
            onOrderStarted={() =>
              setFunnel((prev) => ({ ...prev, ordersStarted: prev.ordersStarted + 1 }))
            }
            onCreateOrder={handleCreateOrder}
            onGoToClientPortal={(id) => {
              setSelectedClientOrderId(id);
              handleSelectTab('client');
            }}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'survey' && (
          <ClientSurveySection
            loggedInClient={loggedInClient}
            onSubmitSurvey={handleSubmitSurvey}
            onStartOrderFromSurvey={(cat, brief) => {
              setPrefillCategory(cat);
              setPrefillBrief(brief);
              handleSelectTab('order');
            }}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'client' &&
          (loggedInClient ? (
            <ClientPortalSection
              client={loggedInClient}
              admins={admins}
              orders={orders}
              messages={messages}
              uploadedAssets={uploadedAssets}
              deliveryReceipts={deliveryReceipts}
              selectedOrderId={selectedClientOrderId}
              onSelectOrderId={setSelectedClientOrderId}
              onClientDecision={handleClientDecision}
              onSendMessage={handleSendClientMessage}
              onStartOrder={() => handleSelectTab('order')}
              onOpenSurvey={() => handleSelectTab('survey')}
              onShowToast={showToast}
              onLogout={() => {
                setSession({ role: 'guest' });
                setActiveTab('auth');
                showToast('تم تسجيل الخروج من حساب العميل.');
              }}
            />
          ) : (
            <AuthGateSection
              key="auth-client"
              initialPortalType="client"
              clients={clients}
              admins={admins}
              onRegisterClient={(account) => handleRegisterClientAccount(account, false)}
              onLoginClient={(account) => {
                setSession({
                  role: 'client',
                  clientId: account.id,
                  fullName: account.fullName,
                  brandName: account.brandName,
                });
                showToast(`تم تسجيل الدخول لحساب ${account.brandName}.`);
              }}
              onRegisterAdmin={(account) => {
                setAdmins((prev) => [...prev, account]);
                setSession({
                  role: 'admin',
                  partnerName: account.partnerName,
                  email: account.email,
                });
                setActiveTab('admin');
                showToast(`تم تفعيل حساب الإدارة (${account.partnerName}).`);
              }}
              onLoginAdmin={(account) => handleLoginAdminAccount(account, true)}
            />
          ))}

        {activeTab === 'admin' &&
          (loggedInAdmin ? (
            <AdminSection
              admin={loggedInAdmin}
              admins={admins}
              clients={clients}
              orders={orders}
              messages={messages}
              funnel={funnel}
              activePartnerFilter={partnerFilter}
              onChangePartnerFilter={setPartnerFilter}
              onMoveStage={handleMoveStage}
              onAssignPartner={handleAssignPartner}
              onUpdateQuoteAndPayment={handleUpdateQuoteAndPayment}
              onReplyToMessage={handleReplyToMessage}
              onAddCaseStudy={handleAddCaseStudy}
              uploadedAssets={uploadedAssets}
              onUploadAssets={handleUploadAssets}
              onDeleteAsset={handleDeleteAsset}
              deliveryReceipts={deliveryReceipts}
              onDeliverDesignToClient={handleDeliverDesignToClient}
              notifications={notifications}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled((prev) => !prev)}
              onMarkNotificationRead={(id) =>
                setNotifications((prev) =>
                  prev.map((n) => (n.id === id ? { ...n, read: true } : n))
                )
              }
              onMarkAllNotificationsRead={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
              }
              onClearNotifications={() => setNotifications([])}
              onTestNotification={handleTestAdminNotification}
              surveys={surveys}
              onResetAllData={handleResetAllData}
              onLogout={() => {
                setSession({ role: 'guest' });
                setActiveTab('auth');
                showToast('تم تسجيل الخروج من إدارة الشركة.');
              }}
            />
          ) : (
            <AuthGateSection
              key="auth-admin"
              initialPortalType="admin"
              clients={clients}
              admins={admins}
              onRegisterClient={(account) => handleRegisterClientAccount(account, true)}
              onLoginClient={(account) => {
                setSession({
                  role: 'client',
                  clientId: account.id,
                  fullName: account.fullName,
                  brandName: account.brandName,
                });
                setActiveTab('client');
                showToast(`تم تسجيل الدخول لحساب ${account.brandName}.`);
              }}
              onRegisterAdmin={(account) => {
                setAdmins((prev) => [...prev, account]);
                setSession({
                  role: 'admin',
                  partnerName: account.partnerName,
                  email: account.email,
                });
                showToast(`تم تفعيل حساب الإدارة (${account.partnerName}).`);
              }}
              onLoginAdmin={(account) => handleLoginAdminAccount(account, false)}
            />
          ))}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#090d16]/90 py-6">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-3 px-4 text-xs text-slate-400 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_dpjxdldpjxdldpjx_bd8e1b74.jpg"
              alt="شعار VisioMark"
              className="h-7 w-7 rounded-lg border border-slate-700/70 object-cover"
            />
            <span className="font-extrabold text-slate-200">VisioMark</span>
            <span aria-hidden="true">·</span>
            <span>منظومة التصميم الإبداعي والتسويق القائم على النتائج</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {COMPANY_CONTACT.whatsappNumbers.map((num) => (
              <a
                key={num.display}
                href={num.waLink}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="font-mono-tabular text-emerald-400 hover:text-emerald-300"
              >
                WA: {num.display}
              </a>
            ))}
            <a
              href={COMPANY_CONTACT.whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-emerald-200"
            >
              قناة الواتساب
            </a>
            <a
              href={COMPANY_CONTACT.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:text-sky-300"
            >
              فيسبوك
            </a>
            <button
              type="button"
              onClick={() => handleSelectTab('portfolio')}
              className="hover:text-white"
            >
              معرض النتائج
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('interior')}
              className="hover:text-white"
            >
              تنسيق الديكور
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('apps')}
              className="hover:text-white"
            >
              تصميم الأبلكيشن
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('order')}
              className="hover:text-white"
            >
              طلب وعقد
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('survey')}
              className="hover:text-white"
            >
              استبيان العميل
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('client')}
              className="hover:text-white"
            >
              بوابة العميل
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('admin')}
              className="hover:text-white"
            >
              إدارة الشركة
            </button>
          </div>
        </div>
      </footer>

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 left-6 z-50 max-w-sm rounded-xl border border-emerald-500/60 bg-[#0f172a] px-4 py-3 text-xs font-bold text-white shadow-2xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
