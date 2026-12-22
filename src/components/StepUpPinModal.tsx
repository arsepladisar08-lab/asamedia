import React, { useEffect, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { verifyStepUpPin } from '../lib/gasClient';
import type { StepUpAction } from '../types/contract';

interface StepUpPinModalProps {
  open: boolean;
  title: string;
  description: string;
  targetAction: StepUpAction;
  confirmLabel?: string;
  onCancel: () => void;
  onVerified: (stepUpToken: string) => Promise<void>;
}

export function StepUpPinModal({
  open,
  title,
  description,
  targetAction,
  confirmLabel = 'Verifikasi & Lanjutkan',
  onCancel,
  onVerified
}: StepUpPinModalProps) {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isBusy, onCancel]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isBusy) return;
    if (!/^\d{6}$/.test(pin.trim())) {
      setErrorMsg('Masukkan tepat 6 digit angka PIN Admin.');
      return;
    }
    setIsBusy(true);
    setErrorMsg(null);
    const res = await verifyStepUpPin(pin.trim(), targetAction);
    if (res.status !== 'success' || res.code !== 'OK' || !res.data?.stepUpToken) {
      setIsBusy(false);
      setErrorMsg(res.message || 'Verifikasi PIN gagal.');
      return;
    }
    try {
      await onVerified(res.data.stepUpToken);
      setPin('');
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stepup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-status-cancelled text-on-status-cancelled flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h2 id="stepup-modal-title" className="text-lg font-semibold text-light-text-primary dark:text-dark-text-primary">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Tutup dialog konfirmasi"
            disabled={isBusy}
            onClick={onCancel}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full hover:bg-light-interactive dark:hover:bg-dark-interactive"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">{description}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="stepup-pin-input"
              className="block text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary mb-1.5"
            >
              PIN Step-Up Admin (6 Digit Angka)
            </label>
            <input
              id="stepup-pin-input"
              type="password"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm font-mono tracking-[0.35em]"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-on-status-cancelled bg-status-cancelled px-3 py-2 rounded-lg">
              {errorMsg}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={isBusy}
              onClick={onCancel}
              className="min-h-[42px] px-4 py-2 rounded-full text-sm font-medium bg-light-interactive dark:bg-dark-interactive text-light-text-primary dark:text-dark-text-primary"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="min-h-[42px] px-5 py-2 rounded-full text-sm font-semibold bg-on-status-cancelled text-white disabled:opacity-50"
            >
              {isBusy ? 'Memverifikasi...' : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
