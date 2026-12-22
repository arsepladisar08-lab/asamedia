import { useEffect, useRef } from 'react';

/**
 * Menyegarkan data dari database secara otomatis saat tab browser kembali aktif
 * atau koneksi internet pulih, dengan cooldown 60 detik agar kuota Google Sheets tetap aman.
 */
export function useAutoRefresh(
  onRefresh: () => void,
  options: { cooldownMs?: number; enabled?: boolean } = {}
): void {
  const { cooldownMs = 60_000, enabled = true } = options;
  const lastAutoRunRef = useRef<number>(Date.now());
  const callbackRef = useRef(onRefresh);
  callbackRef.current = onRefresh;

  useEffect(() => {
    if (!enabled) return;

    const triggerIfDue = () => {
      const now = Date.now();
      if (now - lastAutoRunRef.current >= cooldownMs) {
        lastAutoRunRef.current = now;
        callbackRef.current();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerIfDue();
      }
    };

    const handleOnline = () => {
      lastAutoRunRef.current = 0;
      triggerIfDue();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
    };
  }, [cooldownMs, enabled]);
}

export function formatRelativeSync(isoString: string | null | undefined): string {
  if (!isoString) return '';
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 15) return 'Baru saja';
  if (diffSec < 60) return `${diffSec} dtk lalu`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr} jam lalu`;
}
