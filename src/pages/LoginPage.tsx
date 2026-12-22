import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Loader2, Lock, Moon, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { isSimulationMode } from '../lib/gasClient';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export default function LoginPage({ onNavigate }: LoginPageProps) {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [account, setAccount] = useState<'admin' | 'staff'>('admin');
  const [passphrase, setPassphrase] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || countdown > 0) return;
    setBusy(true);
    setErrorMsg(null);
    const res = await login(account, passphrase);
    setBusy(false);
    if (res.ok) {
      onNavigate('/app');
    } else {
      setErrorMsg(res.message);
      if (res.retryAfterSeconds) {
        setCountdown(res.retryAfterSeconds);
      }
    }
  }

  const simMode = isSimulationMode();

  return (
    <div className="min-h-screen bg-light-base dark:bg-dark-base text-light-text-primary dark:text-dark-text-primary flex flex-col items-center justify-center p-4 relative">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Ubah tema"
        className="absolute top-5 right-5 min-w-[42px] min-h-[42px] rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface inline-flex items-center justify-center"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="w-full max-w-md rounded-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-7 sm:p-9 shadow-xl space-y-6">
        <div className="space-y-2">
          <p className="text-xl font-bold tracking-tight dot">asa media</p>
          <h1 className="text-3xl font-bold tracking-tight dot">Portal Tim</h1>
          <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
            Masuk untuk mengelola prospek, proyek klien, papan tugas, dan portofolio.
          </p>
        </div>

        {simMode && (
          <div className="rounded-xl bg-status-revision text-on-status-revision px-3.5 py-2.5 text-xs leading-relaxed">
            <strong>Mode Simulasi Lokal:</strong> URL <code>VITE_GAS_EXEC_URL</code> belum diisi. Gunakan passphrase minimal 12 karakter apa saja untuk mencoba Portal Tim.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="block text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary mb-1.5">
              Pilih Peran Akun
            </span>
            <div className="grid grid-cols-2 p-1 rounded-full bg-light-base dark:bg-dark-base border border-light-border-subtle dark:border-dark-border-subtle">
              <button
                type="button"
                onClick={() => setAccount('admin')}
                className={`min-h-[40px] rounded-full text-sm font-semibold transition-colors ${
                  account === 'admin'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-text-secondary dark:text-dark-text-secondary'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => setAccount('staff')}
                className={`min-h-[40px] rounded-full text-sm font-semibold transition-colors ${
                  account === 'staff'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-text-secondary dark:text-dark-text-secondary'
                }`}
              >
                Staff
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="login-passphrase"
              className="block text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary mb-1.5"
            >
              Passphrase (Minimal 12 Karakter)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-secondary dark:text-dark-text-secondary" />
              <input
                id="login-passphrase"
                type={showPass ? 'text' : 'password'}
                required
                minLength={12}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Masukkan passphrase tim..."
                className="w-full min-h-[44px] pl-10 pr-12 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              />
              <button
                type="button"
                aria-label={showPass ? 'Sembunyikan passphrase' : 'Tampilkan passphrase'}
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-light-text-secondary dark:text-dark-text-secondary"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div role="alert" className="rounded-xl bg-status-cancelled text-on-status-cancelled px-3.5 py-2.5 text-xs font-medium">
              {errorMsg}
              {countdown > 0 && (
                <span className="block font-mono mt-1">
                  Coba lagi dalam {Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')}
                </span>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={busy || countdown > 0}
            className="btn-asa w-full min-h-[48px] px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{busy ? 'Memverifikasi...' : 'Masuk ke Portal'}</span>
            {!busy && <ArrowUpRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle text-center">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Halaman Utama
          </button>
        </div>
      </div>
    </div>
  );
}
