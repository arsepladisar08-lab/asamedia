import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Moon,
  RefreshCw,
  Sun,
  Users
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatRelativeSync } from '../hooks/useAutoRefresh';
import { isSimulationMode } from '../lib/gasClient';

export type AppRoute = '/app' | '/app/leads' | '/app/projects' | '/app/tasks' | '/app/portfolio';

interface AppShellProps {
  currentPath: AppRoute;
  title: string;
  onNavigate: (path: string) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  lastSyncedAt?: string | null;
  primaryAction?: React.ReactNode;
  children: React.ReactNode;
}

const NAV_ITEMS: { path: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { path: '/app', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/app/leads', label: 'Prospek', icon: Users },
  { path: '/app/projects', label: 'Proyek', icon: Briefcase },
  { path: '/app/tasks', label: 'Tugas', icon: FolderKanban },
  { path: '/app/portfolio', label: 'Portofolio', icon: ImageIcon }
];

export function AppShell({
  currentPath,
  title,
  onNavigate,
  onRefresh,
  refreshing = false,
  lastSyncedAt = null,
  primaryAction,
  children
}: AppShellProps) {
  const { session, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const simMode = isSimulationMode();
  const [, setTick] = useState(0);

  // Perbarui label relatif "Baru saja / 1 mnt lalu" setiap 30 detik tanpa memanggil API
  useEffect(() => {
    if (!lastSyncedAt) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 30_000);
    return () => window.clearInterval(id);
  }, [lastSyncedAt]);

  const relativeSync = formatRelativeSync(lastSyncedAt);

  return (
    <div className="min-h-screen flex bg-light-base dark:bg-dark-base text-light-text-primary dark:text-dark-text-primary">
      {/* Desktop Sidebar (Deep Navy Kelana x ASA) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-light-panel-dark dark:bg-dark-panel-dark text-light-on-panel-dark border-r border-white/10 p-5 justify-between">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-left group"
              title="Kembali ke Landing Page"
            >
              <span className="text-2xl font-bold tracking-tight dot-cyan">asa media</span>
              <span className="block text-[11px] font-medium text-slate-400 tracking-wide uppercase mt-0.5">
                Portal Tim Internal
              </span>
            </button>
          </div>

          <nav aria-label="Navigasi Portal Tim" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className={`w-full min-h-[42px] flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'bg-dark-primary text-dark-on-primary font-semibold shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-5 border-t border-white/10">
          <div className="rounded-2xl bg-white/5 px-3.5 py-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Peran Aktif</span>
              <span className="px-2 py-0.5 rounded-full font-semibold bg-dark-primary/20 text-dark-primary">
                {session?.role || 'STAFF'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <span className={`w-2 h-2 rounded-full ${simMode ? 'bg-amber-400' : 'bg-emerald-400'}`} />
              <span>{simMode ? 'Mode Simulasi Lokal' : 'GAS API Terhubung'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" /> Web Publik
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                onNavigate('/app/login');
              }}
              className="min-h-[40px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-full bg-red-500/15 text-red-200 hover:bg-red-500/25 text-xs font-medium transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-light-base/90 dark:bg-dark-base/90 backdrop-blur-md border-b border-light-border-subtle dark:border-dark-border-subtle px-4 sm:px-6 flex items-center justify-between gap-3 relative">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight dot truncate">{title}</h1>
            {simMode && (
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-status-revision text-on-status-revision shrink-0">
                Simulasi Lokal
              </span>
            )}
            {!refreshing && relativeSync && (
              <span
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-light-interactive dark:bg-dark-interactive text-light-text-secondary dark:text-dark-text-secondary shrink-0"
                title={`Sinkronisasi terakhir: ${lastSyncedAt}`}
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>Sinkron {relativeSync}</span>
              </span>
            )}
            {refreshing && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft shrink-0">
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Menyegarkan data...</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ubah tema terang atau gelap"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface hover:bg-light-interactive dark:hover:bg-dark-interactive transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                aria-label="Muat ulang data dari database"
                title="Muat ulang data terbaru langsung dari Google Sheets"
                className="min-w-[40px] min-h-[40px] px-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface hover:bg-light-interactive dark:hover:bg-dark-interactive disabled:opacity-60 transition-colors text-xs font-semibold"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-light-primary dark:text-dark-primary' : ''}`} />
                <span className="hidden sm:inline">{refreshing ? 'Memuat...' : 'Segarkan'}</span>
              </button>
            )}
            {primaryAction}
          </div>

          {refreshing && (
            <div className="sync-shimmer-track" aria-hidden="true">
              <div className="sync-shimmer-bar" />
            </div>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Floating Pill Bottom Navigation (< 1024px) */}
      <nav
        aria-label="Navigasi Mobile"
        className="lg:hidden fixed bottom-3 inset-x-3 z-30 rounded-full bg-light-panel-dark/95 dark:bg-dark-panel-dark/95 backdrop-blur-md border border-white/10 shadow-xl px-2 py-1.5 flex items-center justify-around"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentPath === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => onNavigate(item.path)}
              aria-label={item.label}
              className={`min-w-[44px] min-h-[44px] px-3 rounded-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                active ? 'bg-dark-primary text-dark-on-primary' : 'text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
