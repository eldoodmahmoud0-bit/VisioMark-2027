import { ClientAccount } from '../types/visiomark';

export function formatQueueLabel(queueNumber: number): string {
  return `#${String(Math.max(1, queueNumber)).padStart(3, '0')}`;
}

export function buildBarcodeCode(queueNumber: number, phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const tail = digits.slice(-4).padStart(4, '0');
  const q = String(Math.max(1, queueNumber)).padStart(3, '0');
  return `VM-${q}-${tail}`;
}

export function getNextQueueNumber(clients: ClientAccount[]): number {
  const maxExisting = clients.reduce(
    (max, c) => (c.queueNumber && c.queueNumber > max ? c.queueNumber : max),
    0
  );
  return Math.max(maxExisting, clients.length) + 1;
}

export function normalizeClientQueue(
  client: ClientAccount,
  fallbackIndex: number
): Required<Pick<ClientAccount, 'queueNumber' | 'queueLabel' | 'barcodeCode'>> {
  const queueNumber = client.queueNumber || fallbackIndex;
  const queueLabel = client.queueLabel || formatQueueLabel(queueNumber);
  const barcodeCode =
    client.barcodeCode || buildBarcodeCode(queueNumber, client.phone);
  return { queueNumber, queueLabel, barcodeCode };
}

export function formatWhatsAppUrl(phone: string, text?: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '#';
  const normalized = digits.startsWith('0')
    ? `2${digits}`
    : digits.startsWith('20')
      ? digits
      : digits;
  const base = `https://wa.me/${normalized}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function buildDesignFinishedWhatsAppMessage(params: {
  clientName: string;
  brandName: string;
  queueLabel: string;
  barcodeCode: string;
  designTitle: string;
  notes?: string;
}): string {
  const lines = [
    `مرحباً ${params.clientName}، معك فريق VisioMark 🎨`,
    `يسعدنا إبلاغك بأن تصميم مشروع "${params.brandName}" قد انتهى وأصبح جاهزاً الآن!`,
    ``,
    `📌 رقم الانتظار: ${params.queueLabel}`,
    `🏷️ كود الباركود: ${params.barcodeCode}`,
    `🖼️ التصميم الجاهز: ${params.designTitle}`,
    params.notes ? `📝 ملاحظات الإدارة: ${params.notes}` : '',
    ``,
    `يمكنك معاينة التصميم وتحميله بجودته الكاملة من بوابة العميل داخل VisioMark، وسنرفق لك التصميم هنا أيضاً مباشرة.`,
  ].filter(Boolean);
  return lines.join('\n');
}

// Standard Code-39 encoding map (9 elements per character: bar/space alternating, 'w'=wide, 'n'=narrow)
const CODE39_TABLE: Record<string, string> = {
  '0': 'nnnwwnwnn',
  '1': 'wnnwnnnnw',
  '2': 'nnwwnnnnw',
  '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn',
  '6': 'nnwwwnnnn',
  '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn',
  '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw',
  B: 'nnwnnwnnw',
  C: 'wnwnnwnnn',
  D: 'nnnnwwnnw',
  E: 'wnnnwwnnn',
  F: 'nnwnwwnnn',
  G: 'nnnnnwwnw',
  H: 'wnnnnwwnn',
  I: 'nnwnnwwnn',
  J: 'nnnnwwwnn',
  K: 'wnnnnnnww',
  L: 'nnwnnnnww',
  M: 'wnwnnnnwn',
  N: 'nnnnwnnww',
  O: 'wnnnwnnwn',
  P: 'nnwnwnnwn',
  Q: 'nnnnnnwww',
  R: 'wnnnnnwwn',
  S: 'nnwnnnwwn',
  T: 'nnnnwnwwn',
  U: 'wwnnnnnnw',
  V: 'nwwnnnnnw',
  W: 'wwwnnnnnn',
  X: 'nwnnwnnnw',
  Y: 'wwnnwnnnn',
  Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw',
  '.': 'wwnnnnwnn',
  ' ': 'nwwnnnwnn',
  $: 'nwnwnwnnn',
  '/': 'nwnwnnnwn',
  '+': 'nwnnnwnwn',
  '%': 'nnnwnwnwn',
  '*': 'nwnnwnwnn',
};

export interface BarcodeSegment {
  x: number;
  width: number;
  isBar: boolean;
}

export function encodeCode39Segments(rawValue: string): {
  segments: BarcodeSegment[];
  totalWidth: number;
} {
  const sanitized = rawValue
    .toUpperCase()
    .replace(/[^0-9A-Z\-.\s$/+%]/g, '');
  const full = `*${sanitized || 'VM-001'}*`;
  const narrow = 2;
  const wide = 5;
  const segments: BarcodeSegment[] = [];
  let cursor = 10; // quiet zone left

  for (let cIdx = 0; cIdx < full.length; cIdx++) {
    const ch = full[cIdx];
    const pattern = CODE39_TABLE[ch] || CODE39_TABLE['-'];
    for (let i = 0; i < pattern.length; i++) {
      const w = pattern[i] === 'w' ? wide : narrow;
      const isBar = i % 2 === 0;
      if (isBar) {
        segments.push({ x: cursor, width: w, isBar: true });
      }
      cursor += w;
    }
    // inter-character narrow space
    cursor += narrow;
  }

  cursor += 8; // quiet zone right
  return { segments, totalWidth: cursor };
}
