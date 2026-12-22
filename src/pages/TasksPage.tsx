import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Paperclip, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { DriveUploadField } from '../components/DriveUploadField';
import { SlideOverSheet } from '../components/SlideOverSheet';
import { StepUpPinModal } from '../components/StepUpPinModal';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { gasRequest } from '../lib/gasClient';
import type { ProjectItem, TaskItem, TaskPriority, TaskStage, TaskType } from '../types/contract';

interface TasksPageProps {
  onNavigate: (path: string) => void;
}

const STAGES: TaskStage[] = ['BRIEF', 'PRODUKSI', 'REVIEW', 'REVISI', 'SELESAI'];
const TASK_TYPES: TaskType[] = ['KONTEN', 'DESAIN', 'VIDEO', 'WEB_APP', 'DIGITAL_SETUP', 'ADMIN'];
const PRIORITIES: TaskPriority[] = ['RENDAH', 'SEDANG', 'TINGGI'];

export default function TasksPage({ onNavigate }: TasksPageProps) {
  const { session } = useAuth();
  const { pushToast } = useToast();
  const isAdmin = session?.role === 'ADMIN';

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [filterProject, setFilterProject] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [mobileStage, setMobileStage] = useState<TaskStage>('PRODUKSI');

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<TaskItem | null>(null);
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [taskType, setTaskType] = useState<TaskType>('KONTEN');
  const [assignee, setAssignee] = useState('Tim Asa Media');
  const [priority, setPriority] = useState<TaskPriority>('SEDANG');
  const [stage, setStage] = useState<TaskStage>('BRIEF');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaskItem | null>(null);

  const loadData = useCallback(async (forceFresh = false, showFeedback = false) => {
    if (forceFresh) setRefreshing(true);
    else setLoading(true);
    const [tRes, pRes] = await Promise.all([
      gasRequest<{ items: TaskItem[] }>('tasks.list', {}, { forceFresh }),
      gasRequest<{ items: ProjectItem[] }>('projects.list', {}, { forceFresh })
    ]);
    let anyOk = false;
    if (tRes.status === 'success' && tRes.data?.items) { setTasks(tRes.data.items); anyOk = true; }
    if (pRes.status === 'success' && pRes.data?.items) { setProjects(pRes.data.items); anyOk = true; }
    if (anyOk) {
      setLastSyncedAt(tRes.meta?.timestamp || new Date().toISOString());
      if (showFeedback) pushToast('Board tugas terbaru berhasil disinkronkan dari database.', 'success');
    } else if (showFeedback) {
      pushToast(tRes.message || 'Gagal memuat ulang tugas.', 'error');
    }
    setLoading(false);
    setRefreshing(false);
  }, [pushToast]);

  useEffect(() => {
    void loadData(false, false);
  }, [loadData]);

  useAutoRefresh(() => {
    void loadData(true, false);
  }, { cooldownMs: 60_000 });

  const projectMap = useMemo(() => {
    const m = new Map<string, ProjectItem>();
    projects.forEach((p) => m.set(p.id, p));
    return m;
  }, [projects]);

  const tasksByStage = useMemo(() => {
    const grouped: Record<TaskStage, TaskItem[]> = {
      BRIEF: [],
      PRODUKSI: [],
      REVIEW: [],
      REVISI: [],
      SELESAI: []
    };
    for (const t of tasks) {
      if (filterProject !== 'ALL' && t.project_id !== filterProject) continue;
      if (filterType !== 'ALL' && t.task_type !== filterType) continue;
      grouped[t.stage]?.push(t);
    }
    return grouped;
  }, [tasks, filterProject, filterType]);

  function openCreate() {
    setEditing(null);
    setProjectId(projects[0]?.id || '');
    setTitle('');
    setTaskType('KONTEN');
    setAssignee('Tim Asa Media');
    setPriority('SEDANG');
    setStage('BRIEF');
    setDueDate('');
    setNotes('');
    setConflictMsg(null);
    setSheetOpen(true);
  }

  function openEdit(t: TaskItem) {
    setEditing(t);
    setProjectId(t.project_id);
    setTitle(t.title);
    setTaskType(t.task_type);
    setAssignee(t.assignee_name);
    setPriority(t.priority);
    setStage(t.stage);
    setDueDate(t.due_date || '');
    setNotes(t.notes || '');
    setConflictMsg(null);
    setSheetOpen(true);
  }

  async function quickMoveStage(task: TaskItem, nextStage: TaskStage) {
    const res = await gasRequest('tasks.update', {
      id: task.id,
      stage: nextStage,
      expected_updated_at: task.updated_at
    });
    if (res.status === 'success') {
      pushToast(`Tugas dipindahkan ke ${nextStage}.`, 'success');
      void loadData(true);
    } else {
      pushToast(res.message || 'Gagal memindahkan tahap tugas.', 'error');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setConflictMsg(null);
    const res = await gasRequest(editing ? 'tasks.update' : 'tasks.create', {
      id: editing?.id,
      expected_updated_at: editing?.updated_at,
      project_id: projectId,
      title,
      task_type: taskType,
      assignee_name: assignee,
      priority,
      stage,
      due_date: dueDate,
      notes
    });
    setSaving(false);
    if (res.status === 'success' && res.code === 'OK') {
      pushToast(editing ? 'Tugas diperbarui.' : 'Tugas baru ditambahkan.', 'success');
      setSheetOpen(false);
      void loadData(true);
    } else if (res.code === 'CONFLICT') {
      setConflictMsg(res.message);
    } else {
      pushToast(res.message || 'Gagal menyimpan tugas.', 'error');
    }
  }

  const renderTaskCard = (t: TaskItem) => {
    const proj = projectMap.get(t.project_id);
    return (
      <div
        key={t.id}
        className="rounded-[18px] border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-3.5 space-y-2.5 shadow-sm"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-light-primary dark:text-dark-primary">
            {proj?.project_code || 'PROYEK'}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-light-interactive dark:bg-dark-interactive">
            {t.task_type}
          </span>
        </div>

        <button
          type="button"
          onClick={() => openEdit(t)}
          className="text-left font-semibold text-sm leading-snug hover:text-light-primary dark:hover:text-dark-primary block w-full"
        >
          {t.title}
        </button>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-light-text-secondary dark:text-dark-text-secondary">
          <span className="font-mono tabular-nums">{t.due_date || '-'}</span>
          {t.revision_count > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-revision text-on-status-revision font-semibold tabular-nums">
              <RotateCcw className="w-3 h-3" /> Rev: {t.revision_count}
            </span>
          )}
          {t.file_url && <Paperclip className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" />}
        </div>

        <div className="pt-2 border-t border-light-border-subtle dark:border-dark-border-subtle flex items-center justify-between gap-2">
          <span className="text-[11px] truncate text-light-text-secondary dark:text-dark-text-secondary">{t.assignee_name}</span>
          <select
            aria-label={`Ubah tahap ${t.title}`}
            value={t.stage}
            onChange={(e) => void quickMoveStage(t, e.target.value as TaskStage)}
            className="min-h-[32px] text-[11px] font-semibold rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base px-2"
          >
            {STAGES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>
    );
  };

  return (
    <AppShell
      currentPath="/app/tasks"
      title="Board Tugas"
      onNavigate={onNavigate}
      onRefresh={() => void loadData(true, true)}
      refreshing={refreshing}
      lastSyncedAt={lastSyncedAt}
      primaryAction={
        <button
          type="button"
          onClick={openCreate}
          className="btn-asa min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Tugas Baru</span>
        </button>
      }
    >
      <div className="space-y-4">
        {/* Filter Bar */}
        <div className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-4 flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter berdasarkan proyek"
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="min-h-[40px] px-3.5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-xs font-semibold"
          >
            <option value="ALL">Semua Proyek</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.project_code} — {p.client_name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter berdasarkan tipe tugas"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="min-h-[40px] px-3.5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-xs font-semibold"
          >
            <option value="ALL">Semua Tipe Tugas</option>
            {TASK_TYPES.map((tt) => (
              <option key={tt} value={tt}>{tt}</option>
            ))}
          </select>
        </div>

        {/* Desktop 5-Column Kanban (>= 1024px) */}
        <div className="hidden lg:grid lg:grid-cols-5 gap-3.5 items-start">
          {STAGES.map((st) => {
            const colTasks = tasksByStage[st];
            return (
              <div
                key={st}
                className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-base/70 dark:bg-dark-surface/50 p-3 space-y-3 min-h-[320px]"
              >
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider">{st}</h2>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-light-surface dark:bg-dark-base tabular-nums">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {loading ? (
                    <div className="h-24 rounded-xl bg-light-interactive dark:bg-dark-interactive animate-pulse" />
                  ) : (
                    colTasks.map(renderTaskCard)
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Stage Pills + Stacked Cards (< 1024px) */}
        <div className="lg:hidden space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {STAGES.map((st) => {
              const count = tasksByStage[st].length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setMobileStage(st)}
                  className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold shrink-0 inline-flex items-center gap-1.5 ${
                    mobileStage === st
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface dark:bg-dark-surface border border-light-border-subtle dark:border-dark-border-subtle'
                  }`}
                >
                  <span>{st}</span>
                  <span className="font-mono tabular-nums opacity-80">({count})</span>
                </button>
              );
            })}
          </div>
          <div className="space-y-2.5">
            {tasksByStage[mobileStage].map(renderTaskCard)}
          </div>
        </div>
      </div>

      {/* Slide-Over Task Detail & Private Drive Upload */}
      <SlideOverSheet
        open={sheetOpen}
        title={editing ? 'Detail & Edit Tugas' : 'Tambah Tugas Baru'}
        onClose={() => setSheetOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {conflictMsg && (
            <div className="rounded-xl bg-status-revision text-on-status-revision p-3 text-xs space-y-2">
              <p>{conflictMsg}</p>
              <button
                type="button"
                onClick={() => {
                  setSheetOpen(false);
                  void loadData(true);
                }}
                className="underline font-semibold"
              >
                Muat Ulang Data Terbaru
              </button>
            </div>
          )}

          <div>
            <label htmlFor="task-proj" className="block text-xs font-semibold mb-1.5">Proyek *</label>
            <select
              id="task-proj"
              required
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            >
              <option value="">Pilih Proyek...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.project_code} — {p.client_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold mb-1.5">Judul Tugas *</label>
            <input
              id="task-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-type" className="block text-xs font-semibold mb-1.5">Tipe Tugas</label>
              <select
                id="task-type"
                value={taskType}
                onChange={(e) => setTaskType(e.target.value as TaskType)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              >
                {TASK_TYPES.map((tt) => (
                  <option key={tt} value={tt}>{tt}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-stage" className="block text-xs font-semibold mb-1.5">Tahap</label>
              <select
                id="task-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as TaskStage)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-priority" className="block text-xs font-semibold mb-1.5">Prioritas</label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              >
                {PRIORITIES.map((pr) => (
                  <option key={pr} value={pr}>{pr}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-due" className="block text-xs font-semibold mb-1.5">Tenggat</label>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="task-assignee" className="block text-xs font-semibold mb-1.5">Penanggung Jawab (PIC)</label>
            <input
              id="task-assignee"
              type="text"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="task-notes" className="block text-xs font-semibold mb-1.5">Catatan &amp; Brief</label>
            <textarea
              id="task-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
            />
          </div>

          {editing && (
            <DriveUploadField
              entity="TASKS"
              entityId={editing.id}
              currentFileUrl={editing.file_url}
              label="Unggah Lampiran Kerja (Drive Private)"
              onUploaded={() => void loadData(true)}
            />
          )}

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
              {saving ? 'Menyimpan...' : 'Simpan Tugas'}
            </button>
          </div>
        </form>
      </SlideOverSheet>

      <StepUpPinModal
        open={Boolean(deleteTarget)}
        title="Arsipkan Tugas"
        description={`Tugas "${deleteTarget?.title || ''}" akan diarsipkan. Masukkan PIN Admin 6 digit.`}
        targetAction="tasks.delete"
        confirmLabel="Arsipkan Tugas"
        onCancel={() => setDeleteTarget(null)}
        onVerified={async (stepUpToken) => {
          if (!deleteTarget) return;
          const res = await gasRequest('tasks.delete', { id: deleteTarget.id, stepUpToken });
          if (res.status === 'success') {
            pushToast('Tugas berhasil diarsipkan.', 'success');
            setDeleteTarget(null);
            setSheetOpen(false);
            void loadData(true);
          } else {
            pushToast(res.message || 'Gagal mengarsipkan tugas.', 'error');
          }
        }}
      />
    </AppShell>
  );
}
