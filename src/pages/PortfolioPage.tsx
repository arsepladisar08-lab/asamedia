import React, { useCallback, useEffect, useState } from 'react';
import { Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { DriveUploadField } from '../components/DriveUploadField';
import { SlideOverSheet } from '../components/SlideOverSheet';
import { StepUpPinModal } from '../components/StepUpPinModal';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { driveImageFallbackUrl, driveImageUrl, PLACEHOLDER_STOCK_MEDIA, SVG_FALLBACK_IMAGE } from '../lib/driveImage';
import { gasRequest } from '../lib/gasClient';
import {
  SERVICE_PILLAR_LABELS,
  type PortfolioItem,
  type PortfolioStatus,
  type ServicePillar
} from '../types/contract';

interface PortfolioPageProps {
  onNavigate: (path: string) => void;
}

const PORT_STATUSES: PortfolioStatus[] = ['DRAFT', 'PUBLISHED', 'ARCHIVED'];

export default function PortfolioPage({ onNavigate }: PortfolioPageProps) {
  const { session } = useAuth();
  const { pushToast } = useToast();
  const isAdmin = session?.role === 'ADMIN';

  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [category, setCategory] = useState<ServicePillar>('BRANDING_DESAIN');
  const [summary, setSummary] = useState('');
  const [challenge, setChallenge] = useState('');
  const [solution, setSolution] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [status, setStatus] = useState<PortfolioStatus>('DRAFT');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PortfolioItem | null>(null);

  const loadPortfolio = useCallback(async (forceFresh = false, showFeedback = false) => {
    if (forceFresh) setRefreshing(true);
    else setLoading(true);
    const res = await gasRequest<{ items: PortfolioItem[] }>('portfolio.list', {}, { forceFresh });
    if (res.status === 'success' && res.data?.items) {
      setItems(res.data.items);
      setLastSyncedAt(res.meta?.timestamp || new Date().toISOString());
      if (showFeedback) pushToast('Daftar portofolio terbaru berhasil dimuat dari database.', 'success');
    } else if (showFeedback) {
      pushToast(res.message || 'Gagal memuat ulang portofolio.', 'error');
    }
    setLoading(false);
    setRefreshing(false);
  }, [pushToast]);

  useEffect(() => {
    void loadPortfolio(false, false);
  }, [loadPortfolio]);

  useAutoRefresh(() => {
    void loadPortfolio(true, false);
  }, { cooldownMs: 60_000 });

  function openCreate() {
    setEditing(null);
    setTitle('');
    setClientName('');
    setCategory('BRANDING_DESAIN');
    setSummary('');
    setChallenge('');
    setSolution('');
    setDeliverables('');
    setDisplayOrder(items.length + 1);
    setStatus('DRAFT');
    setSheetOpen(true);
  }

  function openEdit(item: PortfolioItem) {
    setEditing(item);
    setTitle(item.title);
    setClientName(item.client_name);
    setCategory(item.category);
    setSummary(item.summary);
    setChallenge(item.challenge);
    setSolution(item.solution);
    setDeliverables(item.deliverables);
    setDisplayOrder(Number(item.display_order) || 1);
    setStatus(item.status);
    setSheetOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin || saving) return;
    setSaving(true);
    const res = await gasRequest(editing ? 'portfolio.update' : 'portfolio.create', {
      id: editing?.id,
      expected_updated_at: editing?.updated_at,
      title,
      client_name: clientName,
      category,
      summary,
      challenge,
      solution,
      deliverables,
      display_order: displayOrder,
      status
    });
    setSaving(false);
    if (res.status === 'success' && res.code === 'OK') {
      pushToast(editing ? 'Portofolio diperbarui.' : 'Karya baru berhasil ditambahkan.', 'success');
      setSheetOpen(false);
      void loadPortfolio(true);
    } else {
      pushToast(res.message || 'Gagal menyimpan portofolio.', 'error');
    }
  }

  return (
    <AppShell
      currentPath="/app/portfolio"
      title="Portofolio"
      onNavigate={onNavigate}
      onRefresh={() => void loadPortfolio(true, true)}
      refreshing={refreshing}
      lastSyncedAt={lastSyncedAt}
      primaryAction={
        isAdmin ? (
          <button
            type="button"
            onClick={openCreate}
            className="btn-asa min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Karya</span>
          </button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {!isAdmin && (
          <div className="rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft px-4 py-3 text-xs flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0" />
            <span>Akun STAFF hanya dapat melihat daftar portofolio. Publikasi &amp; pengeditan khusus akun ADMIN.</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {loading ? (
            [1, 2, 3].map((n) => (
              <div key={n} className="h-72 rounded-card bg-light-surface dark:bg-dark-surface animate-pulse" />
            ))
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-light-panel-dark">
                    <img
                      src={item.file_id ? driveImageUrl(item.file_id, 800) : PLACEHOLDER_STOCK_MEDIA.portfolioBranding}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (item.file_id && !img.dataset.triedFallback) {
                          img.dataset.triedFallback = '1';
                          img.src = driveImageFallbackUrl(item.file_id, 800);
                        } else {
                          img.src = SVG_FALLBACK_IMAGE;
                        }
                      }}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-light-panel-dark/85 text-white">
                      {item.status}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-light-surface/90 text-light-text-primary">
                      #{item.display_order}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-xs font-mono text-light-primary dark:text-dark-primary font-semibold">
                      {item.client_name} · {SERVICE_PILLAR_LABELS[item.category]}
                    </p>
                    <h2 className="text-base font-bold leading-snug">{item.title}</h2>
                    <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary line-clamp-2">{item.summary}</p>
                  </div>
                </div>
                {isAdmin && (
                  <div className="px-4 pb-4 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="min-h-[38px] px-3.5 rounded-full bg-light-interactive dark:bg-dark-interactive text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit &amp; Gambar
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </div>

      <SlideOverSheet
        open={sheetOpen}
        title={editing ? 'Edit Karya Portofolio' : 'Tambah Karya Portofolio'}
        onClose={() => setSheetOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="port-title" className="block text-xs font-semibold mb-1.5">Judul Karya *</label>
            <input
              id="port-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="port-client" className="block text-xs font-semibold mb-1.5">Nama Klien *</label>
              <input
                id="port-client"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="port-cat" className="block text-xs font-semibold mb-1.5">Kategori Pilar</label>
              <select
                id="port-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ServicePillar)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              >
                {(Object.keys(SERVICE_PILLAR_LABELS) as ServicePillar[]).map((k) => (
                  <option key={k} value={k}>{SERVICE_PILLAR_LABELS[k]}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="port-summary" className="block text-xs font-semibold mb-1.5">Ringkasan Singkat</label>
            <textarea
              id="port-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full p-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="port-challenge" className="block text-xs font-semibold mb-1.5">Tantangan Klien</label>
            <textarea
              id="port-challenge"
              rows={2}
              value={challenge}
              onChange={(e) => setChallenge(e.target.value)}
              className="w-full p-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="port-solution" className="block text-xs font-semibold mb-1.5">Solusi Asa Media</label>
            <textarea
              id="port-solution"
              rows={2}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              className="w-full p-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="port-deliv" className="block text-xs font-semibold mb-1.5">Deliverables</label>
            <input
              id="port-deliv"
              type="text"
              value={deliverables}
              onChange={(e) => setDeliverables(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="port-order" className="block text-xs font-semibold mb-1.5">Urutan Tampil</label>
              <input
                id="port-order"
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value) || 1)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="port-status" className="block text-xs font-semibold mb-1.5">Status Publikasi</label>
              <select
                id="port-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PortfolioStatus)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              >
                {PORT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {editing && (
            <DriveUploadField
              entity="PORTFOLIO"
              entityId={editing.id}
              currentFileUrl={editing.file_url}
              label="Unggah Gambar Showcase (Drive Publik)"
              onUploaded={() => void loadPortfolio(true)}
            />
          )}

          <div className="flex items-center justify-between pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle">
            {editing ? (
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
              {saving ? 'Menyimpan...' : 'Simpan Karya'}
            </button>
          </div>
        </form>
      </SlideOverSheet>

      <StepUpPinModal
        open={Boolean(deleteTarget)}
        title="Arsipkan Portofolio"
        description={`Karya "${deleteTarget?.title || ''}" akan disembunyikan dari Landing Page (ARCHIVED). Masukkan PIN Admin 6 digit.`}
        targetAction="portfolio.delete"
        confirmLabel="Arsipkan Karya"
        onCancel={() => setDeleteTarget(null)}
        onVerified={async (stepUpToken) => {
          if (!deleteTarget) return;
          const res = await gasRequest('portfolio.delete', { id: deleteTarget.id, stepUpToken });
          if (res.status === 'success') {
            pushToast('Portofolio berhasil diarsipkan.', 'success');
            setDeleteTarget(null);
            setSheetOpen(false);
            void loadPortfolio(true);
          } else {
            pushToast(res.message || 'Gagal mengarsipkan portofolio.', 'error');
          }
        }}
      />
    </AppShell>
  );
}
