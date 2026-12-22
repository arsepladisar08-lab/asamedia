import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
}

interface ToastContextValue {
  pushToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue>({ pushToast: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, variant, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismiss = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((t) => {
          const strip =
            t.variant === 'success'
              ? 'border-l-emerald-600'
              : t.variant === 'error'
              ? 'border-l-red-600'
              : 'border-l-light-primary dark:border-l-dark-primary';
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle border-l-4 ${strip} bg-light-surface dark:bg-dark-surface px-4 py-3 shadow-lg text-sm text-light-text-primary dark:text-dark-text-primary`}
            >
              {t.variant === 'success' && <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />}
              {t.variant === 'error' && <AlertCircle className="w-4 h-4 mt-0.5 text-red-600 shrink-0" />}
              {t.variant === 'info' && <Info className="w-4 h-4 mt-0.5 text-light-primary dark:text-dark-primary shrink-0" />}
              <p className="flex-1 leading-snug">{t.message}</p>
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => dismiss(t.id)}
                className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded-md text-light-text-secondary hover:text-light-text-primary dark:text-dark-text-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
