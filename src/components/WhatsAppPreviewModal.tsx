import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, CheckCheck, Copy, Edit3, MessageCircle, X } from 'lucide-react';
import { SERVICE_PILLAR_LABELS, WHATSAPP_ADMIN, type ServicePillar } from '../types/contract';

export interface CtaPresetContext {
  sourceLabel: string;
  pillar: ServicePillar;
  packageName?: string;
  noteSeed: string;
  greetingLine: string;
}

interface WhatsAppPreviewModalProps {
  open: boolean;
  preset: CtaPresetContext | null;
  contactName: string;
  businessName: string;
  serviceInterest: ServicePillar;
  painPoint: string;
  onContactNameChange: (v: string) => void;
  onBusinessNameChange: (v: string) => void;
  onClose: () => void;
  onEditFullForm: () => void;
}

export function buildWhatsAppPreviewMessage(params: {
  preset: CtaPresetContext | null;
  contactName: string;
  businessName: string;
  serviceInterest: ServicePillar;
  painPoint: string;
}): string {
  const { preset, contactName, businessName, serviceInterest, painPoint } = params;
  const sender = contactName.trim() ? contactName.trim() : 'Calon Klien';
  const biz = businessName.trim() ? ` dari ${businessName.trim()}` : '';
  const greeting = preset?.greetingLine || 'Halo tim Asa Media Digital, saya ingin berdiskusi mengenai kebutuhan digital usaha kami.';
  const lines = [
    `${greeting}`,
    '',
    `Perkenalkan, saya ${sender}${biz}.`,
    `Layanan diminati: ${SERVICE_PILLAR_LABELS[serviceInterest]}`
  ];
  if (preset?.packageName) {
    lines.push(`Paket / Opsi acuan: ${preset.packageName}`);
  }
  const detail = painPoint.trim() || preset?.noteSeed || '';
  if (detail) {
    lines.push(`Ringkasan kebutuhan: ${detail}`);
  }
  lines.push('', 'Apakah bisa dijadwalkan obrolan singkat untuk diskusi awal?');
  return lines.join('\n');
}

export function WhatsAppPreviewModal({
  open,
  preset,
  contactName,
  businessName,
  serviceInterest,
  painPoint,
  onContactNameChange,
  onBusinessNameChange,
  onClose,
  onEditFullForm
}: WhatsAppPreviewModalProps) {
  const [copied, setCopied] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) setPulseKey((k) => k + 1);
  }, [open, contactName, businessName, serviceInterest, painPoint]);

  if (!open || !preset) return null;

  const message = buildWhatsAppPreviewMessage({
    preset,
    contactName,
    businessName,
    serviceInterest,
    painPoint
  });
  const waUrl = `https://wa.me/${WHATSAPP_ADMIN}?text=${encodeURIComponent(message)}`;
  const isPersonalized = Boolean(contactName.trim() && businessName.trim());

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-preview-title"
      className="asa-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div data-lenis-prevent className="asa-modal-panel w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-5 sm:p-7 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
              Form Terisi Otomatis · {preset.sourceLabel}
            </p>
            <h3 id="wa-preview-title" className="text-xl sm:text-2xl font-bold tracking-tight">
              Pratinjau Pesan WhatsApp
            </h3>
          </div>
          <button
            type="button"
            aria-label="Tutup pratinjau pesan WhatsApp"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center hover:bg-light-interactive dark:hover:bg-dark-interactive shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* 2-Way Synced Quick Personalization Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-card bg-light-base dark:bg-dark-base border border-light-border-subtle dark:border-dark-border-subtle p-3.5">
          <div>
            <label htmlFor="wa-quick-name" className="block text-[11px] font-semibold mb-1 text-light-text-secondary dark:text-dark-text-secondary">
              Nama Kamu (Opsional)
            </label>
            <input
              id="wa-quick-name"
              type="text"
              value={contactName}
              onChange={(e) => onContactNameChange(e.target.value)}
              placeholder="Contoh: Rina"
              className="w-full min-h-[40px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface text-sm"
            />
          </div>
          <div>
            <label htmlFor="wa-quick-biz" className="block text-[11px] font-semibold mb-1 text-light-text-secondary dark:text-dark-text-secondary">
              Nama Usaha / Instansi (Opsional)
            </label>
            <input
              id="wa-quick-biz"
              type="text"
              value={businessName}
              onChange={(e) => onBusinessNameChange(e.target.value)}
              placeholder="Contoh: Kopi Pagi"
              className="w-full min-h-[40px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface text-sm"
            />
          </div>
        </div>

        {/* Interactive WhatsApp Chat Bubble Preview */}
        <div className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle overflow-hidden">
          <div className="asa-grain-surface px-4 py-2.5 bg-light-panel-dark dark:bg-dark-panel-dark text-white flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8F135]" aria-hidden="true" />
              <span className="font-semibold">Asa Media Digital</span>
              <span className="text-slate-300 font-mono hidden sm:inline">+62 858-6502-7189</span>
            </div>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>

          <div className="asa-wa-pattern p-4 bg-light-base dark:bg-dark-base">
            <div
              key={pulseKey}
              className="asa-bubble-pulse rounded-2xl rounded-tr-sm bg-light-surface dark:bg-dark-surface border border-light-primary/25 dark:border-dark-primary/30 p-4 text-xs sm:text-sm whitespace-pre-line leading-relaxed text-light-text-primary dark:text-dark-text-primary shadow-sm"
            >
              <div>{message}</div>
              <div className="mt-2 flex items-center justify-end gap-1 text-[10px] font-mono text-light-text-secondary dark:text-dark-text-secondary">
                <span>{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                <CheckCheck className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-light-text-secondary dark:text-dark-text-secondary">
              <span>
                {isPersonalized
                  ? 'Pesan sudah personal dan siap dikirim ke WhatsApp.'
                  : 'Tips: isi Nama & Usaha di atas agar sapaan lebih personal, atau langsung kirim.'}
              </span>
              <span className="font-mono shrink-0">Live Preview</span>
            </div>
          </div>
        </div>

        {/* Action Footer: Edit Form or OK to WhatsApp */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
          <button
            type="button"
            onClick={onEditFullForm}
            className="asa-btn-tactile min-h-[46px] px-4 rounded-full border border-light-border-subtle dark:border-dark-border-subtle hover:bg-light-interactive dark:hover:bg-dark-interactive text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Edit3 className="w-4 h-4" aria-hidden="true" />
            <span>Edit Form Lengkap</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            onClick={onClose}
            className="btn-asa asa-btn-tactile min-h-[46px] pl-5 pr-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold inline-flex items-center justify-center gap-2.5"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>OK, Lanjut ke WhatsApp</span>
            <span className="arr w-8 h-8 rounded-full bg-white/20 dark:bg-black/15 inline-flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
