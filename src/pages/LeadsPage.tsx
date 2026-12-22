import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, MessageCircle, Pencil, Search, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { SlideOverSheet } from '../components/SlideOverSheet';
import { StepUpPinModal } from '../components/StepUpPinModal';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { gasRequest } from '../lib/gasClient';
import {
  SERVICE_PILLAR_LABELS,
  type LeadItem,
  type LeadStatus
} from '../types/contract';

interface LeadsPageProps {
  onNavigate: (path: string) => void;
}

const LEAD_STATUSES: LeadStatus[] = ['BARU', 'DIHUBUNGI', 'PROPOSAL', 'DEAL', 'BATAL'];

const STATUS_BADGE: Record<string, string> = {
  BARU: 'bg-status-new text-on-status-new',
  DIHUBUNGI: 'bg-status-contacted text-on-status-contacted',
  PROPOSAL: 'bg-status-revision text-on-status-revision',
  DEAL: 'bg-status-deal text-on-status-deal',
  BATAL: 'bg-status-cancelled text-on-status-cancelled'
};

export default function LeadsPage({ onNavigate }: LeadsPageProps) {
  const { session } = useAuth();
  const { pushToast } = useToast();
  const isAdmin = session?.role === 'ADMIN';

  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [selected, setSelected] = useState<LeadItem | null>(null);
  const [editStatus, setEditStatus] = useState<LeadStatus>('BARU');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LeadItem | null>(null);

  const loadLeads = useCallback(async (forceFresh = false, showFeedback = false) => {
    if (forceFresh) setRefreshing(true);
    else setLoading(true);
    const res = await gasRequest<{ items: LeadItem[] }>('leads.list', {}, { forceFresh });
    if (res.status === 'success' && res.data?.items) {
      setLeads(res.data.items);
      setLastSyncedAt(res.meta?.timestamp || new Date().toISOString());
      if (showFeedback) pushToast('Data prospek terbaru berhasil dimuat dari database.', 'success');
    } else if (showFeedback) {
      pushToast(res.message || 'Gagal memuat ulang prospek.', 'error');
    }
    setLoading(false);
    setRefreshing(false);
  }, [pushToast]);

  useEffect(() => {
    void loadLeads(false, false);
  }, [loadLeads]);

  useAutoRefresh(() => {
    void loadLeads(true, false);
  }, { cooldownMs: 60_000 });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'ALL' && l.lead_status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.business_name.toLowerCase().includes(q) ||
        l.contact_name.toLowerCase().includes(q) ||
        l.pain_point.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  function openEdit(lead: LeadItem) {
    setSelected(lead);
    setEditStatus(lead.lead_status);
    setEditNotes(lead.notes || '');
    setConflictMsg(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    setConflictMsg(null);
    const res = await gasRequest<LeadItem>('leads.update', {
      id: selected.id,
      lead_status: editStatus,
      notes: editNotes,
      expected_updated_at: selected.updated_at
    });
    setSaving(false);
    if (res.status === 'success' && res.code === 'OK') {
      pushToast('Prospek berhasil diperbarui.', 'success');
      setSelected(null);
      void loadLeads(true);
    } else if (res.code === 'CONFLICT') {
      setConflictMsg(res.message);
    } else {
      pushToast(res.message || 'Gagal memperbarui prospek.', 'error');
    }
  }

  async function handleConvertToProject(lead: LeadItem) {
    const res = await gasRequest('projects.create', {
      lead_id: lead.id,
      client_name: lead.business_name,
      project_name: `Proyek ${SERVICE_PILLAR_LABELS[lead.service_interest] || lead.service_interest} — ${lead.business_name}`,
      service_type: lead.service_interest,
      project_status: 'BRIEFING',
      notes: `Dikonversi dari prospek ${lead.contact_name}. Kebutuhan: ${lead.pain_point}`
    });
    if (res.status === 'success' && res.code === 'OK') {
      pushToast(`Proyek baru untuk ${lead.business_name} berhasil dibuat!`, 'success');
      setSelected(null);
      onNavigate('/app/projects');
    } else {
      pushToast(res.message || 'Gagal mengonversi ke proyek.', 'error');
    }
  }

  return (
    <AppShell currentPath="/app/leads" title="Prospek" onNavigate={onNavigate} onRefresh={() => void loadLeads(true, true)} refreshing={refreshing} lastSyncedAt={lastSyncedAt}>
      <div className="space-y-4">
        {/* Unified Toolbar */}
        <div className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-secondary dark:text-dark-text-secondary" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama bisnis, kontak, atau kebutuhan..."
              className="w-full min-h-[42px] pl-10 pr-4 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {['ALL', ...LEAD_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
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
                  <th className="py-3.5 px-4 font-semibold">Bisnis &amp; Kontak</th>
                  <th className="py-3.5 px-4 font-semibold">Layanan Diminati</th>
                  <th className="py-3.5 px-4 font-semibold">Ringkasan Kebutuhan</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border-subtle dark:divide-dark-border-subtle">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-light-text-secondary">
                      Memuat daftar prospek...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-light-text-secondary">
                      Tidak ada prospek yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((lead) => (
                    <tr key={lead.id} className="hover:bg-light-base/50 dark:hover:bg-dark-base/40">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold">{lead.business_name}</p>
                        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
                          {lead.contact_name} {lead.instagram_handle ? `· ${lead.instagram_handle}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium">
                        {SERVICE_PILLAR_LABELS[lead.service_interest] || lead.service_interest}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs truncate text-light-text-secondary dark:text-dark-text-secondary">
                        {lead.pain_point}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_BADGE[lead.lead_status] || ''}`}>
                          {lead.lead_status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`https://wa.me/${lead.whatsapp_number}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`WhatsApp ${lead.business_name}`}
                            className="min-w-[36px] min-h-[36px] rounded-full bg-status-deal text-on-status-deal inline-flex items-center justify-center"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => openEdit(lead)}
                            aria-label={`Edit ${lead.business_name}`}
                            className="min-w-[36px] min-h-[36px] rounded-full bg-light-interactive dark:bg-dark-interactive inline-flex items-center justify-center"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {lead.lead_status === 'DEAL' && (
                            <button
                              type="button"
                              onClick={() => void handleConvertToProject(lead)}
                              className="min-h-[36px] px-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <Briefcase className="w-3.5 h-3.5" /> Buat Proyek
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="md:hidden space-y-3">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base">{lead.business_name}</h3>
                  <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{lead.contact_name}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_BADGE[lead.lead_status] || ''}`}>
                  {lead.lead_status}
                </span>
              </div>
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary line-clamp-2">{lead.pain_point}</p>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={`https://wa.me/${lead.whatsapp_number}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 min-h-[40px] rounded-full bg-status-deal text-on-status-deal text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => openEdit(lead)}
                  className="flex-1 min-h-[40px] rounded-full bg-light-interactive dark:bg-dark-interactive text-xs font-semibold"
                >
                  Ubah Status
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Slide-Over Detail & Edit Lead */}
      <SlideOverSheet
        open={Boolean(selected)}
        title={selected?.business_name || 'Detail Prospek'}
        subtitle={selected ? `${selected.contact_name} · ${selected.whatsapp_number}` : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <form onSubmit={handleSave} className="space-y-4">
            {conflictMsg && (
              <div className="rounded-xl bg-status-revision text-on-status-revision p-3 text-xs space-y-2">
                <p>{conflictMsg}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    void loadLeads(true);
                  }}
                  className="underline font-semibold"
                >
                  Muat Ulang Data Terbaru
                </button>
              </div>
            )}

            <div className="rounded-xl bg-light-base dark:bg-dark-base p-3.5 text-sm space-y-1">
              <p className="text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary">Kebutuhan Klien</p>
              <p>{selected.pain_point}</p>
            </div>

            <div>
              <label htmlFor="edit-lead-status" className="block text-xs font-semibold mb-1.5">
                Status Prospek
              </label>
              <select
                id="edit-lead-status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-lead-notes" className="block text-xs font-semibold mb-1.5">
                Catatan Internal Tim
              </label>
              <textarea
                id="edit-lead-notes"
                rows={4}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Ringkasan hasil follow-up, estimasi budget, atau jadwal meeting..."
                className="w-full p-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleConvertToProject(selected)}
                  className="min-h-[42px] px-4 rounded-full border border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Briefcase className="w-3.5 h-3.5" /> Konversi ke Proyek
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="min-h-[42px] px-3.5 rounded-full bg-status-cancelled text-on-status-cancelled text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Arsipkan
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </SlideOverSheet>

      <StepUpPinModal
        open={Boolean(deleteTarget)}
        title="Arsipkan Prospek"
        description={`Prospek "${deleteTarget?.business_name || ''}" akan dipindahkan ke status ARCHIVED. Masukkan PIN Admin 6 digit untuk melanjutkan.`}
        targetAction="leads.delete"
        confirmLabel="Arsipkan Prospek"
        onCancel={() => setDeleteTarget(null)}
        onVerified={async (stepUpToken) => {
          if (!deleteTarget) return;
          const res = await gasRequest('leads.delete', { id: deleteTarget.id, stepUpToken });
          if (res.status === 'success') {
            pushToast('Prospek berhasil diarsipkan.', 'success');
            setDeleteTarget(null);
            setSelected(null);
            void loadLeads(true);
          } else {
            pushToast(res.message || 'Gagal mengarsipkan prospek.', 'error');
          }
        }}
      />
    </AppShell>
  );
}
