import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { SlideOverSheet } from '../components/SlideOverSheet';
import { StepUpPinModal } from '../components/StepUpPinModal';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { gasRequest } from '../lib/gasClient';
import {
  SERVICE_PILLAR_LABELS,
  type ProjectItem,
  type ProjectStatus,
  type ServicePillar
} from '../types/contract';

interface ProjectsPageProps {
  onNavigate: (path: string) => void;
}

const PROJECT_STATUSES: ProjectStatus[] = ['BRIEFING', 'AKTIF', 'REVIEW_KLIEN', 'SELESAI', 'DITUNDA'];

export default function ProjectsPage({ onNavigate }: ProjectsPageProps) {
  const { session } = useAuth();
  const { pushToast } = useToast();
  const isAdmin = session?.role === 'ADMIN';

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [clientName, setClientName] = useState('');
  const [projectName, setProjectName] = useState('');
  const [serviceType, setServiceType] = useState<ServicePillar>('BRANDING_DESAIN');
  const [picName, setPicName] = useState('Tim Asa Media');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>('BRIEFING');
  const [driveUrl, setDriveUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const loadProjects = useCallback(async (forceFresh = false, showFeedback = false) => {
    if (forceFresh) setRefreshing(true);
    else setLoading(true);
    const res = await gasRequest<{ items: ProjectItem[] }>('projects.list', {}, { forceFresh });
    if (res.status === 'success' && res.data?.items) {
      setProjects(res.data.items);
      setLastSyncedAt(res.meta?.timestamp || new Date().toISOString());
      if (showFeedback) pushToast('Daftar proyek terbaru berhasil dimuat dari database.', 'success');
    } else if (showFeedback) {
      pushToast(res.message || 'Gagal memuat ulang proyek.', 'error');
    }
    setLoading(false);
    setRefreshing(false);
  }, [pushToast]);

  useEffect(() => {
    void loadProjects(false, false);
  }, [loadProjects]);

  useAutoRefresh(() => {
    void loadProjects(true, false);
  }, { cooldownMs: 60_000 });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'ALL' && p.project_status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.client_name.toLowerCase().includes(q) ||
        p.project_name.toLowerCase().includes(q) ||
        p.project_code.toLowerCase().includes(q)
      );
    });
  }, [projects, search, statusFilter]);

  function openCreate() {
    setEditing(null);
    setClientName('');
    setProjectName('');
    setServiceType('BRANDING_DESAIN');
    setPicName('Tim Asa Media');
    setStartDate(new Date().toISOString().slice(0, 10));
    setDueDate('');
    setProjectStatus('BRIEFING');
    setDriveUrl('');
    setNotes('');
    setSheetOpen(true);
  }

  function openEdit(p: ProjectItem) {
    setEditing(p);
    setClientName(p.client_name);
    setProjectName(p.project_name);
    setServiceType(p.service_type);
    setPicName(p.pic_name);
    setStartDate(p.start_date || '');
    setDueDate(p.due_date || '');
    setProjectStatus(p.project_status);
    setDriveUrl(p.drive_folder_url || '');
    setNotes(p.notes || '');
    setSheetOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const payload = {
      id: editing?.id,
      expected_updated_at: editing?.updated_at,
      client_name: clientName,
      project_name: projectName,
      service_type: serviceType,
      pic_name: picName,
      start_date: startDate,
      due_date: dueDate,
      project_status: projectStatus,
      drive_folder_url: driveUrl,
      notes
    };
    const res = await gasRequest(editing ? 'projects.update' : 'projects.create', payload);
    setSaving(false);
    if (res.status === 'success' && res.code === 'OK') {
      pushToast(editing ? 'Proyek diperbarui.' : 'Proyek baru dibuat.', 'success');
      setSheetOpen(false);
      void loadProjects(true);
    } else {
      pushToast(res.message || 'Gagal menyimpan proyek.', 'error');
    }
  }

  return (
    <AppShell
      currentPath="/app/projects"
      title="Proyek"
      onNavigate={onNavigate}
      onRefresh={() => void loadProjects(true, true)}
      refreshing={refreshing}
      lastSyncedAt={lastSyncedAt}
      primaryAction={
        <button
          type="button"
          onClick={openCreate}
          className="btn-asa min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Proyek Baru</span>
        </button>
      }
    >
      <div className="space-y-4">
        <div className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-secondary dark:text-dark-text-secondary" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode proyek, klien, atau nama proyek..."
              className="w-full min-h-[42px] pl-10 pr-4 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {['ALL', ...PROJECT_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold shrink-0 ${
                  statusFilter === st
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-interactive dark:bg-dark-interactive text-light-text-secondary dark:text-dark-text-secondary'
                }`}
              >
                {st === 'ALL' ? 'Semua' : st}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-light-base/80 dark:bg-dark-base/80 border-b border-light-border-subtle dark:border-dark-border-subtle text-xs uppercase text-light-text-secondary dark:text-dark-text-secondary">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Kode &amp; Proyek</th>
                  <th className="py-3.5 px-4 font-semibold">Layanan &amp; PIC</th>
                  <th className="py-3.5 px-4 font-semibold">Progres Tugas</th>
                  <th className="py-3.5 px-4 font-semibold">Tenggat</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border-subtle dark:divide-dark-border-subtle">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-light-text-secondary">Memuat daftar proyek...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-light-text-secondary">Belum ada proyek ditemukan.</td>
                  </tr>
                ) : (
                  filtered.map((p) => {
                    const total = p.task_total_count || 0;
                    const done = p.task_done_count || 0;
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                    return (
                      <tr key={p.id} className="hover:bg-light-base/50 dark:hover:bg-dark-base/40">
                        <td className="py-3.5 px-4">
                          <span className="font-mono text-xs font-semibold text-light-primary dark:text-dark-primary">
                            {p.project_code}
                          </span>
                          <p className="font-semibold">{p.project_name}</p>
                          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{p.client_name}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-xs font-medium">{SERVICE_PILLAR_LABELS[p.service_type] || p.service_type}</p>
                          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{p.pic_name}</p>
                        </td>
                        <td className="py-3.5 px-4 min-w-[150px]">
                          <div className="flex items-center justify-between text-xs tabular-nums mb-1">
                            <span>{done}/{total} tugas</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-light-interactive dark:bg-dark-interactive overflow-hidden">
                            <div className="h-full bg-light-primary dark:bg-dark-primary rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums">{p.due_date || '-'}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft">
                            {p.project_status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            {p.drive_folder_url && (
                              <a
                                href={p.drive_folder_url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Buka folder Drive"
                                className="min-w-[36px] min-h-[36px] rounded-full bg-light-interactive dark:bg-dark-interactive inline-flex items-center justify-center"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              aria-label={`Edit ${p.project_name}`}
                              className="min-w-[36px] min-h-[36px] rounded-full bg-light-interactive dark:bg-dark-interactive inline-flex items-center justify-center"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="md:hidden space-y-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-light-primary dark:text-dark-primary">{p.project_code}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft">
                  {p.project_status}
                </span>
              </div>
              <h3 className="font-bold text-base">{p.project_name}</h3>
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
                {p.client_name} · Tenggat: {p.due_date || '-'}
              </p>
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="w-full min-h-[40px] rounded-full bg-light-interactive dark:bg-dark-interactive text-xs font-semibold"
              >
                Kelola Proyek
              </button>
            </div>
          ))}
        </div>
      </div>

      <SlideOverSheet
        open={sheetOpen}
        title={editing ? `Edit ${editing.project_code}` : 'Tambah Proyek Baru'}
        onClose={() => setSheetOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="proj-client" className="block text-xs font-semibold mb-1.5">Nama Klien *</label>
            <input
              id="proj-client"
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="proj-name" className="block text-xs font-semibold mb-1.5">Nama Proyek *</label>
            <input
              id="proj-name"
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="proj-service" className="block text-xs font-semibold mb-1.5">Pilar Layanan</label>
              <select
                id="proj-service"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value as ServicePillar)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              >
                {(Object.keys(SERVICE_PILLAR_LABELS) as ServicePillar[]).map((k) => (
                  <option key={k} value={k}>{SERVICE_PILLAR_LABELS[k]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="proj-status" className="block text-xs font-semibold mb-1.5">Status Proyek</label>
              <select
                id="proj-status"
                value={projectStatus}
                onChange={(e) => setProjectStatus(e.target.value as ProjectStatus)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="proj-start" className="block text-xs font-semibold mb-1.5">Tanggal Mulai</label>
              <input
                id="proj-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="proj-due" className="block text-xs font-semibold mb-1.5">Tenggat</label>
              <input
                id="proj-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="proj-pic" className="block text-xs font-semibold mb-1.5">PIC Proyek</label>
            <input
              id="proj-pic"
              type="text"
              value={picName}
              onChange={(e) => setPicName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="proj-drive" className="block text-xs font-semibold mb-1.5">Link Folder Google Drive</label>
            <input
              id="proj-drive"
              type="url"
              value={driveUrl}
              onChange={(e) => setDriveUrl(e.target.value)}
              placeholder="https://drive.google.com/drive/folders/..."
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="proj-notes" className="block text-xs font-semibold mb-1.5">Catatan Proyek</label>
            <textarea
              id="proj-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle">
            {editing && isAdmin ? (
              <button
                type="button"
                onClick={() => setDeleteTarget(editing)}
                className="min-h-[42px] px-3.5 rounded-full bg-status-cancelled text-on-status-cancelled text-xs font-semibold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Arsipkan
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Proyek'}
            </button>
          </div>
        </form>
      </SlideOverSheet>

      <StepUpPinModal
        open={Boolean(deleteTarget)}
        title="Arsipkan Proyek"
        description={`Proyek "${deleteTarget?.project_name || ''}" akan diarsipkan. Masukkan PIN Admin 6 digit.`}
        targetAction="projects.delete"
        confirmLabel="Arsipkan Proyek"
        onCancel={() => setDeleteTarget(null)}
        onVerified={async (stepUpToken) => {
          if (!deleteTarget) return;
          const res = await gasRequest('projects.delete', { id: deleteTarget.id, stepUpToken });
          if (res.status === 'success') {
            pushToast('Proyek berhasil diarsipkan.', 'success');
            setDeleteTarget(null);
            setSheetOpen(false);
            void loadProjects(true);
          } else {
            pushToast(res.message || 'Gagal mengarsipkan proyek.', 'error');
          }
        }}
      />
    </AppShell>
  );
}
