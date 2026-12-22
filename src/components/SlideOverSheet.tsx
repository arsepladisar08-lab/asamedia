import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface SlideOverSheetProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function SlideOverSheet({ open, title, subtitle, onClose, children }: SlideOverSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
      className="fixed inset-0 z-40 flex items-end sm:items-stretch sm:justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[90dvh] sm:max-h-none sm:h-full rounded-t-[24px] sm:rounded-none sm:rounded-l-[24px] bg-light-surface dark:bg-dark-surface border-t sm:border-t-0 sm:border-l border-light-border-subtle dark:border-dark-border-subtle shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-light-border-subtle dark:border-dark-border-subtle">
          <div>
            <h2 id="sheet-title" className="text-lg font-semibold text-light-text-primary dark:text-dark-text-primary">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full hover:bg-light-interactive dark:hover:bg-dark-interactive"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
