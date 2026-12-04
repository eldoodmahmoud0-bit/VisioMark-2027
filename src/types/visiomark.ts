export type TabId =
  | 'auth'
  | 'home'
  | 'portfolio'
  | 'interior'
  | 'apps'
  | 'order'
  | 'survey'
  | 'client'
  | 'admin';

export type AuditGoal = 'sales' | 'leads' | 'awareness';

export type PortfolioCategory =
  | 'الكل'
  | 'مطاعم وكافيهات'
  | 'متاجر إلكترونية'
  | 'عيادات وخدمات';

export type KanbanStage =
  | 'new'
  | 'strategy'
  | 'design'
  | 'review'
  | 'delivered';

export type PaymentMethod = 'cash' | 'credit';

export type PaymentStatus =
  | 'pending_quote'
  | 'awaiting_deposit'
  | 'paid'
  | 'credit_active';

export type PartnerName = 'محمود' | 'مهند';

export interface ClientAccount {
  id: string;
  fullName: string;
  brandName: string;
  phone: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  queueNumber?: number;
  queueLabel?: string;
  barcodeCode?: string;
}

export interface AdminAccount {
  partnerName: PartnerName;
  email?: string;
  passwordHash: string;
  createdAt: string;
}

export type AuthSession =
  | { role: 'guest' }
  | { role: 'client'; clientId: string; fullName: string; brandName: string }
  | { role: 'admin'; partnerName: PartnerName; email?: string };

export interface BrandDna {
  primaryColor: string;
  secondaryColor: string;
  typography: string;
  audience: string;
  tone: string;
}

export interface AbTestComparison {
  variantALabel: string;
  variantACtr: string;
  variantACostPerMsg: string;
  variantBLabel: string;
  variantBCtr: string;
  variantBCostPerMsg: string;
  winner: 'A' | 'B';
  insight: string;
}

export interface CaseStudy {
  id: string;
  category: Exclude<PortfolioCategory, 'الكل'>;
  brandName: string;
  serviceLine: string;
  timeframe: string;
  imageUrl?: string;
  accentHex: string;
  problem: string;
  solution: string;
  resultMetric: string;
  strategyNote: string;
  abSummary: string;
}

export interface OrderProject {
  id: string;
  clientId?: string;
  trackingCode: string;
  queueNumber?: number;
  queueLabel?: string;
  barcodeCode?: string;
  clientName: string;
  brandName: string;
  phone: string;
  category: Exclude<PortfolioCategory, 'الكل'>;
  serviceType: string;
  brief: string;
  brandDna: BrandDna;
  contractSigned: boolean;
  contractSignedAt: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  quotedPriceEgp: number | null;
  stage: KanbanStage;
  assignedPartner: PartnerName;
  strategyNote: string;
  abComparison: AbTestComparison;
  clientApprovalStatus: 'pending' | 'approved' | 'revision_requested';
  clientRevisionNote?: string;
  createdAt: string;
}

export interface FunnelCounters {
  adAudits: number;
  portfolioViews: number;
  ordersStarted: number;
  contractsSigned: number;
  activePaidClients: number;
}

export interface AuditAnalysis {
  score: number;
  verdictTitle: string;
  verdictTone: 'danger' | 'warning' | 'success';
  weaknesses: string[];
  recommendedHook: string;
  recommendedCta: string;
  designDirection: string;
  suggestedService: string;
}

export interface ClientMessage {
  id: string;
  clientId: string;
  clientName: string;
  brandName: string;
  clientEmail: string;
  topic: string;
  body: string;
  createdAt: string;
  adminReply?: string;
  repliedBy?: PartnerName;
  repliedAt?: string;
}

export interface UploadedDesignAsset {
  id: string;
  title: string;
  notes?: string;
  imageDataUrl: string;
  targetClientId: string; // 'all' or specific ClientAccount.id
  targetLabel: string;
  uploadedBy: PartnerName;
  createdAt: string;
  isFinishedDelivery?: boolean;
  deliveredToPhone?: string;
  deliveredAt?: string;
}

export interface DesignDeliveryReceipt {
  id: string;
  clientId: string;
  clientName: string;
  brandName: string;
  phone: string;
  queueLabel: string;
  barcodeCode: string;
  designTitle: string;
  imageDataUrl?: string;
  notes?: string;
  sentBy: PartnerName;
  sentAt: string;
}

export interface AdminNotification {
  id: string;
  type:
    | 'client_registered'
    | 'order_created'
    | 'client_message'
    | 'survey_submitted';
  title: string;
  body: string;
  clientName?: string;
  brandName?: string;
  phone?: string;
  email?: string;
  createdAt: string;
  read: boolean;
}

export interface ClientSurvey {
  id: string;
  clientId?: string;
  fullName: string;
  brandName: string;
  phone: string;
  email: string;
  industry: string;
  businessStage: string;
  socialLinks?: string;
  goals: string[];
  biggestChallenge: string;
  designQualityRating: number;
  messageClarityRating: number;
  conversionRating: number;
  targetAudience: string;
  brandVibe: string[];
  preferredColors: string[];
  competitors?: string;
  monthlyBudget: string;
  timeline: string;
  preferredChannel: string;
  notes?: string;
  readinessScore: number;
  recommendedPackage: string;
  createdAt: string;
}
