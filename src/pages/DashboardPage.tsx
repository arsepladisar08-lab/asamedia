import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Briefcase,
  Clock,
  MessageCircle,
  Plus,
  RotateCcw,
  Users
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useToast } from '../contexts/ToastContext';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { gasRequest } from '../lib/gasClient';
import {
  SERVICE_PILLAR_LABELS,
  type LeadItem,
  type ProjectItem,
  type TaskItem
} from '../types/contract';

interface DashboardPageProps {
  onNavigate: (path: string) => void;
}

export default function DashboardPage({ onNavigate }: DashboardPageProps) {
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const loadAll = useCallback(async (forceFresh = false, showFeedback = false) => {
    if (forceFresh) setRefreshing(true);
    else setLoading(true);
    const [lRes, pRes, tRes] = await Promise.all([
      gasRequest<{ items: LeadItem[] }>('leads.list', {}, { forceFresh }),
      gasRequest<{ items: ProjectItem[] }>('projects.list', {}, { forceFresh }),
      gasRequest<{ items: TaskItem[] }>('tasks.list', {}, { forceFresh })
    ]);
    let anyOk = false;
    if (lRes.status === 'success' && lRes.data?.items) { setLeads(lRes.data.items); anyOk = true; }
    if (pRes.status === 'success' && pRes.data?.items) { setProjects(pRes.data.items); anyOk = true; }
    if (tRes.status === 'success' && tRes.data?.items) { setTasks(tRes.data.items); anyOk = true; }
    if (anyOk) {
      setLastSyncedAt(lRes.meta?.timestamp || new Date().toISOString());
      if (showFeedback) pushToast('Ringkasan terbaru berhasil disinkronkan dari database.', 'success');
    } else if (showFeedback) {
      pushToast(lRes.message || 'Gagal menyegarkan data. Menampilkan data terakhir.', 'error');
    }
    setLoading(false);
    setRefreshing(false);
  }, [pushToast]);

  useEffect(() => {
    void loadAll(false, false);
  }, [loadAll]);

  useAutoRefresh(() => {
    void loadAll(true, false);
  }, { cooldownMs: 60_000 });

  const kpis = useMemo(() => {
    const now = Date.now();
    const h3 = now + 3 * 86400000;
    const newLeads = leads.filter((l) => l.lead_status === 'BARU').length;
    const activeProjects = projects.filter((p) => ['BRIEFING', 'AKTIF', 'REVIEW_KLIEN'].includes(p.project_status)).length;
    const dueSoon = tasks.filter((t) => {
      if (t.stage === 'SELESAI' || !t.due_date) return false;
      const ms = new Date(t.due_date).getTime();
      return !isNaN(ms) && ms <= h3;
    }).length;
    const inRevision = tasks.filter((t) => t.stage === 'REVISI').length;
    return { newLeads, activeProjects, dueSoon, inRevision };
  }, [leads, projects, tasks]);

  const projectMap = useMemo(() => {
    const m = new Map<string, ProjectItem>();
    projects.forEach((p) => m.set(p.id, p));
    return m;
  }, [projects]);

  const priorityTasks = useMemo(
    () => tasks.filter((t) => t.stage !== 'SELESAI').slice(0, 6),
    [tasks]
  );

  const recentLeads = useMemo(() => leads.slice(0, 5), [leads]);

  return (
    <AppShell
      currentPath="/app"
      title="Dashboard"
      onNavigate={onNavigate}
      onRefresh={() => void loadAll(true, true)}
      refreshing={refreshing}
      lastSyncedAt={lastSyncedAt}
      primaryAction={
        <button
          type="button"
          onClick={() => onNavigate('/app/projects')}
          className="btn-asa min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Proyek Baru</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* 4 Bento KPI Strip (Live Computed) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-card bg-light-panel-dark dark:bg-dark-panel-dark text-light-on-panel-dark p-5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Prospek Baru</span>
              <span className="w-9 h-9 rounded-full bg-dark-primary/20 text-dark-primary inline-flex items-center justify-center">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <p className="text-4xl font-bold tabular-nums">{loading ? '—' : kpis.newLeads}</p>
            <p className="text-xs text-slate-400">Menunggu tindak lanjut tim</p>
          </div>

          <div className="rounded-card bg-light-surface dark:bg-dark-surface p-5 border border-light-border-subtle dark:border-dark-border-subtle space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary">Proyek Aktif</span>
              <span className="w-9 h-9 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft inline-flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </span>
            </div>
            <p className="text-4xl font-bold tabular-nums">{loading ? '—' : kpis.activeProjects}</p>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">Briefing, Aktif &amp; Review Klien</p>
          </div>

          <div className="rounded-card bg-light-surface dark:bg-dark-surface p-5 border border-light-border-subtle dark:border-dark-border-subtle space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary">Tenggat Dekat (H-3)</span>
              <span className="w-9 h-9 rounded-full bg-status-revision text-on-status-revision inline-flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </span>
            </div>
            <p className="text-4xl font-bold tabular-nums">{loading ? '—' : kpis.dueSoon}</p>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">Tugas belum selesai &le; 3 hari</p>
          </div>

          <div className="rounded-card bg-light-surface dark:bg-dark-surface p-5 border border-light-border-subtle dark:border-dark-border-subtle space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary">Antrean Revisi</span>
              <span className="w-9 h-9 rounded-full bg-status-cancelled text-on-status-cancelled inline-flex items-center justify-center">
                <RotateCcw className="w-4 h-4" />
              </span>
            </div>
            <p className="text-4xl font-bold tabular-nums">{loading ? '—' : kpis.inRevision}</p>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">Butuh penyesuaian segera</p>
          </div>
        </section>

        {/* 2-Column Operational Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Priority Tasks */}
          <div className="lg:col-span-7 rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Tugas Prioritas &amp; Tenggat Terdekat</h2>
              <button
                type="button"
                onClick={() => onNavigate('/app/tasks')}
                className="text-xs font-semibold text-light-primary dark:text-dark-primary inline-flex items-center gap-1 hover:underline"
              >
                Buka Board <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loading ? (
              <div className="space-y-2.5 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-light-interactive dark:bg-dark-interactive" />
                ))}
              </div>
            ) : priorityTasks.length === 0 ? (
              <div className="py-10 text-center space-y-2 text-sm text-light-text-secondary dark:text-dark-text-secondary">
                <AlertTriangle className="w-8 h-8 mx-auto opacity-40" />
                <p>Belum ada tugas aktif saat ini.</p>
              </div>
            ) : (
              <div className="divide-y divide-light-border-subtle dark:divide-dark-border-subtle">
                {priorityTasks.map((t) => {
                  const proj = projectMap.get(t.project_id);
                  return (
                    <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-light-primary dark:text-dark-primary">
                            {proj?.project_code || 'PROYEK'}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-light-interactive dark:bg-dark-interactive font-semibold">
                            {t.stage}
                          </span>
                        </div>
                        <p className="font-semibold text-sm truncate mt-0.5">{t.title}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono tabular-nums text-light-text-secondary dark:text-dark-text-secondary">
                          {t.due_date || '-'}
                        </p>
                        <p className="text-[11px] text-light-text-secondary dark:text-dark-text-secondary">{t.assignee_name}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Leads */}
          <div className="lg:col-span-5 rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Prospek Masuk Terbaru</h2>
              <button
                type="button"
                onClick={() => onNavigate('/app/leads')}
                className="text-xs font-semibold text-light-primary dark:text-dark-primary inline-flex items-center gap-1 hover:underline"
              >
                Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loading ? (
              <div className="space-y-2.5 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-light-interactive dark:bg-dark-interactive" />
                ))}
              </div>
            ) : recentLeads.length === 0 ? (
              <p className="py-10 text-center text-sm text-light-text-secondary dark:text-dark-text-secondary">
                Belum ada prospek masuk.
              </p>
            ) : (
              <div className="divide-y divide-light-border-subtle dark:divide-dark-border-subtle">
                {recentLeads.map((l) => (
                  <div key={l.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{l.business_name}</p>
                      <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary truncate">
                        {l.contact_name} · {SERVICE_PILLAR_LABELS[l.service_interest] || l.service_interest}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-status-new text-on-status-new">
                        {l.lead_status}
                      </span>
                      <a
                        href={`https://wa.me/${l.whatsapp_number}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Chat WhatsApp ${l.business_name}`}
                        className="min-w-[36px] min-h-[36px] rounded-full bg-status-deal text-on-status-deal inline-flex items-center justify-center"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
