import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, Phone, QrCode, Ticket } from 'lucide-react';
import { encodeCode39Segments } from '../utils/queueBarcode';

interface BarcodeTicketCardProps {
  clientName: string;
  brandName: string;
  phone: string;
  queueLabel: string;
  barcodeCode: string;
  statusText: string;
  statusTone: 'waiting' | 'in_progress' | 'delivered';
  onNotify?: (msg: string) => void;
}

export const BarcodeTicketCard: React.FC<BarcodeTicketCardProps> = ({
  clientName,
  brandName,
  phone,
  queueLabel,
  barcodeCode,
  statusText,
  statusTone,
  onNotify,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const qrPayload = useMemo(
    () =>
      `VisioMark|Queue:${queueLabel}|Code:${barcodeCode}|Brand:${brandName}|Phone:${phone}`,
    [queueLabel, barcodeCode, brandName, phone]
  );

  const { segments, totalWidth } = useMemo(
    () => encodeCode39Segments(barcodeCode),
    [barcodeCode]
  );

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, {
      width: 220,
      margin: 1,
      color: { dark: '#090d16', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [qrPayload]);

  const handleCopyBarcode = async () => {
    try {
      await navigator.clipboard.writeText(barcodeCode);
      onNotify?.(`تم نسخ كود الباركود: ${barcodeCode}`);
    } catch {
      onNotify?.(`كود الباركود: ${barcodeCode}`);
    }
  };

  const handleDownloadTicketPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background card
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Header bar
    ctx.fillStyle = '#111827';
    ctx.fillRect(22, 22, canvas.width - 44, 96);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('VisioMark · Design Queue Ticket', 52, 72);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px monospace';
    ctx.fillText(`Queue: ${queueLabel}   |   Phone: ${phone}`, 52, 102);

    // Queue number big box
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(52, 145, 520, 120);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px monospace';
    ctx.fillText(queueLabel, 76, 212);
    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`${brandName} — ${clientName}`, 76, 248);

    // White barcode strip
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(52, 290, 520, 165);

    const scale = 480 / totalWidth;
    ctx.fillStyle = '#090d16';
    segments.forEach((seg) => {
      ctx.fillRect(
        72 + seg.x * scale,
        312,
        Math.max(1, seg.width * scale),
        98
      );
    });
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(barcodeCode, 312, 438);
    ctx.textAlign = 'left';

    const finalizeDownload = () => {
      const link = document.createElement('a');
      link.download = `VisioMark-Queue-${barcodeCode}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify?.('تم تحميل تذكرة الانتظار والباركود كصورة PNG.');
    };

    if (qrDataUrl) {
      const qrImg = new Image();
      qrImg.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(605, 145, 245, 245);
        ctx.drawImage(qrImg, 617, 157, 221, 221);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCAN QR FOR DELIVERY', 727, 422);
        ctx.textAlign = 'left';
        finalizeDownload();
      };
      qrImg.src = qrDataUrl;
    } else {
      finalizeDownload();
    }
  };

  const toneStyle =
    statusTone === 'delivered'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
      : statusTone === 'in_progress'
        ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300'
        : 'border-amber-500/40 bg-amber-500/10 text-amber-300';

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
      <div className="mb-5 flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white">
              تذكرة الانتظار والباركود الخاص بك
            </h3>
            <p className="text-xs text-slate-400">
              عند انتهاء التصميم، يتم إرسال العمل مباشرة على رقمك المسجل باستخدام هذا الباركود.
            </p>
          </div>
        </div>

        <span className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold ${toneStyle}`}>
          {statusText}
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Queue Number & Delivery Phone */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
            <div className="text-xs text-slate-400">رقم الانتظار الخاص بك</div>
            <div className="font-mono-tabular mt-1 text-4xl font-black tracking-tight text-emerald-400">
              {queueLabel}
            </div>
            <div className="mt-1.5 text-xs font-bold text-slate-200">
              {brandName} · {clientName}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              <span>سيُرسل التصميم عند الانتهاء إلى الرقم:</span>
            </div>
            <div
              dir="ltr"
              className="font-mono-tabular text-right text-base font-extrabold text-white"
            >
              {phone}
            </div>
          </div>
        </div>

        {/* 1D Scannable Linear Barcode Strip */}
        <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
            <span>الباركود الخطي (Code-39)</span>
            <span className="font-mono-tabular font-bold text-indigo-300">
              {barcodeCode}
            </span>
          </div>
          <div className="rounded-xl bg-white px-4 py-3 text-center">
            <svg
              viewBox={`0 0 ${totalWidth} 76`}
              className="mx-auto h-16 w-full max-w-[340px]"
              role="img"
              aria-label={`باركود العميل ${barcodeCode}`}
            >
              <rect x="0" y="0" width={totalWidth} height="76" fill="#ffffff" />
              {segments.map((seg, idx) => (
                <rect
                  key={idx}
                  x={seg.x}
                  y="6"
                  width={seg.width}
                  height="64"
                  fill="#090d16"
                />
              ))}
            </svg>
            <div
              dir="ltr"
              className="font-mono-tabular mt-1 text-sm font-black tracking-[0.22em] text-slate-950"
            >
              {barcodeCode}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyBarcode}
              className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>نسخ كود الباركود</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTicketPng}
              className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span>تحميل التذكرة والباركود</span>
            </button>
          </div>
        </div>

        {/* Scannable QR Code */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#090d16] p-4 text-center lg:col-span-3">
          {qrDataUrl ? (
            <div className="rounded-xl bg-white p-2.5">
              <img
                src={qrDataUrl}
                alt={`QR Code ${barcodeCode}`}
                className="h-32 w-32 object-contain"
              />
            </div>
          ) : (
            <div className="flex h-36 w-36 items-center justify-center rounded-xl border border-slate-800 bg-[#111827]">
              <QrCode className="h-10 w-10 text-slate-500" />
            </div>
          )}
          <div className="mt-2.5 text-[11px] font-bold text-slate-300">
            QR فحص واستلام التصميم
          </div>
          <div className="font-mono-tabular text-[11px] text-emerald-400">
            {queueLabel} · {barcodeCode}
          </div>
        </div>
      </div>
    </div>
  );
};
