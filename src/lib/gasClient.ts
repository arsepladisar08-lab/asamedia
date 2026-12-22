import type {
  GasEnvelope,
  LeadItem,
  PortfolioItem,
  ProjectItem,
  SessionInfo,
  StepUpAction,
  TaskItem,
  UserRole
} from '../types/contract';

const EXEC_URL: string = (import.meta.env.VITE_GAS_EXEC_URL || '').trim();
const SESSION_KEY = 'ASA_MEDIA_SESSION_V1';
const REQUEST_TIMEOUT_MS = 20_000;
export const FRESH_TTL_MS = 45_000; // Sheets Quota Guard Lapis 4

let memorySession: SessionInfo | null = null;
let quotaCooldownUntil = 0;

interface CacheEntry {
  expiresAt: number;
  envelope: GasEnvelope<unknown>;
}

const readCache = new Map<string, CacheEntry>();
const inFlightReads = new Map<string, Promise<GasEnvelope<unknown>>>();
type MutationListener = (entityPrefix: string) => void;
const mutationListeners = new Set<MutationListener>();

export function subscribeGasMutation(listener: MutationListener): () => void {
  mutationListeners.add(listener);
  return () => {
    mutationListeners.delete(listener);
  };
}

function emitGasMutation(entityPrefix: string): void {
  mutationListeners.forEach((fn) => {
    try {
      fn(entityPrefix);
    } catch {
      // Abaikan error listener individual
    }
  });
}

export function getCachedRead<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {}
): GasEnvelope<T> | null {
  const cacheKey = `${action}:${JSON.stringify(payload)}`;
  const hit = readCache.get(cacheKey);
  return hit ? (hit.envelope as GasEnvelope<T>) : null;
}

export function isSimulationMode(): boolean {
  return !EXEC_URL || EXEC_URL.includes('REPLACE_WITH_DEPLOYMENT_ID');
}

export function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function getSessionInfo(): SessionInfo | null {
  if (memorySession) return memorySession;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SessionInfo;
      if (parsed?.token) {
        memorySession = parsed;
        return parsed;
      }
    }
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
  return null;
}

export function getSessionToken(): string | null {
  return getSessionInfo()?.token || null;
}

export function setSessionInfo(session: SessionInfo | null): void {
  memorySession = session;
  try {
    if (session) {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

export function clearSession(): void {
  setSessionInfo(null);
  readCache.clear();
}

export function invalidateReadCache(prefix?: string): void {
  if (!prefix) {
    readCache.clear();
    return;
  }
  for (const key of readCache.keys()) {
    if (key.startsWith(prefix)) {
      readCache.delete(key);
    }
  }
}

// ===== LOCAL SIMULATION STORE (Hanya aktif saat VITE_GAS_EXEC_URL kosong) =====
const nowIso = () => new Date().toISOString();

const simStore: {
  portfolio: PortfolioItem[];
  leads: LeadItem[];
  projects: ProjectItem[];
  tasks: TaskItem[];
} = {
  portfolio: [
    {
      id: 'SEED-PORT-20261222-0001',
      title: 'Identitas Visual, Stationery & Konten Instagram UNUSA KindDaycare',
      client_name: 'UNUSA KindDaycare',
      category: 'BRANDING_DESAIN',
      summary:
        'Perancangan ulang wajah brand layanan daycare ramah anak mulai dari logo filosofis, stationery cetak, hingga template feed Instagram yang seragam.',
      challenge:
        'Institusi membutuhkan identitas visual yang hangat, profesional, mudah dikenali orang tua, dan konsisten di media cetak maupun Instagram.',
      solution:
        'Asa Media menyusun logo bernuansa hijau-oranye yang ceria, brand kit lengkap, stationery operasional, serta sistem tata letak konten sosmed.',
      deliverables: 'Logo + Filosofi, Brand Kit, Stationery Mockup, Template Feed Instagram',
      file_id: '',
      file_url: '',
      is_featured: 'TRUE',
      display_order: 1,
      status: 'PUBLISHED',
      created_at: '2026-12-20T09:00:00+07:00',
      updated_at: '2026-12-20T09:00:00+07:00'
    }
  ],
  leads: [
    {
      id: 'SEED-LEAD-20261222-0001',
      business_name: 'UNUSA KindDaycare',
      contact_name: 'Tim Pengelola UNUSA KindDaycare',
      whatsapp_number: '6285865027189',
      instagram_handle: '@unusakinddaycare',
      service_interest: 'BUNDLING',
      pain_point: 'Membutuhkan identitas brand seragam untuk logo, stationery, dan tampilan feed Instagram.',
      notes: 'Studi kasus pembuka nyata Asa Media Digital.',
      lead_status: 'DEAL',
      source: 'INSTAGRAM',
      created_at: '2026-12-18T10:15:00+07:00',
      updated_at: '2026-12-18T10:15:00+07:00'
    },
    {
      id: 'SEED-LEAD-20261222-0002',
      business_name: 'Kopi Pagi Sidoarjo (Contoh)',
      contact_name: 'Raka Pratama',
      whatsapp_number: '6281234567890',
      instagram_handle: '@kopipagi.contoh',
      service_interest: 'KELOLA_SOSMED_KONTEN',
      pain_point: 'Jadwal posting sering bolong dan butuh shooting video Reels menu musiman.',
      notes: 'Data simulasi lokal — akan tergantikan data Google Sheets saat URL /exec aktif.',
      lead_status: 'BARU',
      source: 'LANDING_PAGE',
      created_at: '2026-12-22T08:30:00+07:00',
      updated_at: '2026-12-22T08:30:00+07:00'
    }
  ],
  projects: [
    {
      id: 'SEED-PROJ-20261222-0001',
      project_code: 'AMD-2026-001',
      lead_id: 'SEED-LEAD-20261222-0001',
      client_name: 'UNUSA KindDaycare',
      project_name: 'Brand Identity & Konten Sosmed Batch 1',
      service_type: 'BRANDING_DESAIN',
      pic_name: 'Tim Asa Media',
      start_date: '2026-12-18',
      due_date: '2026-12-29',
      project_status: 'AKTIF',
      drive_folder_url: 'https://drive.google.com',
      notes: 'Proyek pembuka berbasis studi kasus UNUSA KindDaycare.',
      created_at: '2026-12-18T11:00:00+07:00',
      updated_at: '2026-12-18T11:00:00+07:00'
    }
  ],
  tasks: [
    {
      id: 'SEED-TASK-20261222-0001',
      project_id: 'SEED-PROJ-20261222-0001',
      title: 'Finalisasi Brand Kit & Filosofi Logo',
      task_type: 'DESAIN',
      assignee_name: 'Tim Desain',
      priority: 'TINGGI',
      stage: 'SELESAI',
      revision_count: 1,
      due_date: '2026-12-21',
      file_id: '',
      file_url: '',
      notes: 'Aset utama sudah disetujui klien.',
      status: 'ACTIVE',
      created_at: '2026-12-18T12:00:00+07:00',
      updated_at: '2026-12-20T16:00:00+07:00'
    },
    {
      id: 'SEED-TASK-20261222-0002',
      project_id: 'SEED-PROJ-20261222-0001',
      title: 'Produksi 3 Konten Pengenalan Feed Instagram',
      task_type: 'KONTEN',
      assignee_name: 'Tim Sosmed',
      priority: 'SEDANG',
      stage: 'PRODUKSI',
      revision_count: 0,
      due_date: '2026-12-24',
      file_id: '',
      file_url: '',
      notes: 'Menyesuaikan palet warna brand kit.',
      status: 'ACTIVE',
      created_at: '2026-12-19T09:00:00+07:00',
      updated_at: '2026-12-21T10:00:00+07:00'
    },
    {
      id: 'SEED-TASK-20261222-0003',
      project_id: 'SEED-PROJ-20261222-0001',
      title: 'Editing Video Profil Singkat Fasilitas Daycare',
      task_type: 'VIDEO',
      assignee_name: 'Tim Video',
      priority: 'TINGGI',
      stage: 'REVISI',
      revision_count: 1,
      due_date: '2026-12-23',
      file_id: '',
      file_url: '',
      notes: 'Penyesuaian teks subtitle di 10 detik awal.',
      status: 'ACTIVE',
      created_at: '2026-12-20T09:00:00+07:00',
      updated_at: '2026-12-22T09:00:00+07:00'
    }
  ]
};

async function handleSimulationRequest<T>(
  action: string,
  payload: Record<string, unknown>
): Promise<GasEnvelope<T>> {
  await new Promise((r) => setTimeout(r, 180));
  const ok = <D,>(data: D, message = 'Berhasil (Mode Simulasi).'): GasEnvelope<T> => ({
    status: 'success',
    data: data as unknown as T,
    message,
    code: 'OK',
    meta: { schemaVersion: '1.1.0', timestamp: nowIso(), simulation: true }
  });
  const fail = (message: string, code = 'VALIDATION_ERROR'): GasEnvelope<T> => ({
    status: 'error',
    data: null,
    message,
    code,
    meta: { schemaVersion: '1.1.0', timestamp: nowIso(), simulation: true }
  });

  if (action === 'auth.login') {
    const acc = String(payload.account || 'admin').toLowerCase();
    const pass = String(payload.passphrase || '');
    if (pass.trim().length < 12) {
      return fail('Passphrase minimal 12 karakter (Simulasi: gunakan minimal 12 karakter apa saja).', 'FORBIDDEN');
    }
    const role: UserRole = acc === 'staff' ? 'STAFF' : 'ADMIN';
    const session: SessionInfo = {
      token: 'sim-token-' + generateUuidV4(),
      role,
      sub: acc,
      expiresAt: new Date(Date.now() + 7200 * 1000).toISOString()
    };
    setSessionInfo(session);
    return ok(session, `Login ${role} berhasil (Mode Simulasi).`);
  }

  if (action === 'auth.logout') {
    clearSession();
    return ok({ loggedOut: true }, 'Sesi diakhiri.');
  }

  if (action === 'auth.verifyPin') {
    const pin = String(payload.pin || '');
    if (!/^\d{6}$/.test(pin)) return fail('PIN wajib tepat 6 digit angka.');
    return ok({ stepUpToken: 'sim-pin-' + generateUuidV4(), targetAction: payload.targetAction, expiresInSeconds: 300 });
  }

  if (action === 'portfolio.list') {
    const isAuthed = Boolean(getSessionToken());
    const items = simStore.portfolio.filter((p) => (isAuthed ? true : p.status === 'PUBLISHED'));
    return ok({ items, total: items.length });
  }

  if (action === 'portfolio.create') {
    const item: PortfolioItem = {
      id: 'PORT-' + Date.now(),
      title: String(payload.title || ''),
      client_name: String(payload.client_name || ''),
      category: (payload.category as PortfolioItem['category']) || 'BRANDING_DESAIN',
      summary: String(payload.summary || ''),
      challenge: String(payload.challenge || ''),
      solution: String(payload.solution || ''),
      deliverables: String(payload.deliverables || ''),
      file_id: '',
      file_url: '',
      is_featured: Boolean(payload.is_featured) ? 'TRUE' : 'FALSE',
      display_order: Number(payload.display_order) || simStore.portfolio.length + 1,
      status: (payload.status as PortfolioItem['status']) || 'DRAFT',
      created_at: nowIso(),
      updated_at: nowIso()
    };
    simStore.portfolio.unshift(item);
    return ok(item, 'Karya portofolio ditambahkan.');
  }

  if (action === 'portfolio.update') {
    const idx = simStore.portfolio.findIndex((x) => x.id === payload.id);
    if (idx === -1) return fail('Portofolio tidak ditemukan.', 'NOT_FOUND');
    simStore.portfolio[idx] = { ...simStore.portfolio[idx], ...payload, updated_at: nowIso() } as PortfolioItem;
    return ok(simStore.portfolio[idx], 'Portofolio diperbarui.');
  }

  if (action === 'portfolio.delete') {
    const idx = simStore.portfolio.findIndex((x) => x.id === payload.id);
    if (idx === -1) return fail('Portofolio tidak ditemukan.', 'NOT_FOUND');
    simStore.portfolio[idx].status = 'ARCHIVED';
    return ok(simStore.portfolio[idx], 'Portofolio diarsipkan.');
  }

  if (action === 'leads.create') {
    const item: LeadItem = {
      id: 'LEAD-' + Date.now(),
      business_name: String(payload.business_name || ''),
      contact_name: String(payload.contact_name || ''),
      whatsapp_number: String(payload.whatsapp_number || ''),
      instagram_handle: String(payload.instagram_handle || ''),
      service_interest: (payload.service_interest as LeadItem['service_interest']) || 'KONSULTASI',
      pain_point: String(payload.pain_point || ''),
      notes: String(payload.notes || ''),
      lead_status: 'BARU',
      source: String(payload.source || 'LANDING_PAGE'),
      created_at: nowIso(),
      updated_at: nowIso()
    };
    simStore.leads.unshift(item);
    return ok(item, 'Permintaan konsultasi berhasil dikirim!');
  }

  if (action === 'leads.list') {
    const items = simStore.leads.filter((l) => l.lead_status !== 'ARCHIVED');
    return ok({ items, total: items.length });
  }

  if (action === 'leads.update') {
    const idx = simStore.leads.findIndex((x) => x.id === payload.id);
    if (idx === -1) return fail('Prospek tidak ditemukan.', 'NOT_FOUND');
    simStore.leads[idx] = { ...simStore.leads[idx], ...payload, updated_at: nowIso() } as LeadItem;
    return ok(simStore.leads[idx], 'Prospek diperbarui.');
  }

  if (action === 'leads.delete') {
    const idx = simStore.leads.findIndex((x) => x.id === payload.id);
    if (idx === -1) return fail('Prospek tidak ditemukan.', 'NOT_FOUND');
    simStore.leads[idx].lead_status = 'ARCHIVED';
    return ok(simStore.leads[idx], 'Prospek diarsipkan.');
  }

  if (action === 'projects.list') {
    const items = simStore.projects
      .filter((p) => p.project_status !== 'ARCHIVED')
      .map((p) => {
        const pt = simStore.tasks.filter((t) => t.project_id === p.id && t.status !== 'ARCHIVED');
        return {
          ...p,
          task_total_count: pt.length,
          task_done_count: pt.filter((t) => t.stage === 'SELESAI').length
        };
      });
    return ok({ items, total: items.length });
  }

  if (action === 'projects.create') {
    const nextNum = String(simStore.projects.length + 1).padStart(3, '0');
    const item: ProjectItem = {
      id: 'PROJ-' + Date.now(),
      project_code: `AMD-2026-${nextNum}`,
      lead_id: String(payload.lead_id || ''),
      client_name: String(payload.client_name || ''),
      project_name: String(payload.project_name || ''),
      service_type: (payload.service_type as ProjectItem['service_type']) || 'BRANDING_DESAIN',
      pic_name: String(payload.pic_name || 'Tim Asa Media'),
      start_date: String(payload.start_date || nowIso().slice(0, 10)),
      due_date: String(payload.due_date || ''),
      project_status: (payload.project_status as ProjectItem['project_status']) || 'BRIEFING',
      drive_folder_url: String(payload.drive_folder_url || ''),
      notes: String(payload.notes || ''),
      created_at: nowIso(),
      updated_at: nowIso()
    };
    simStore.projects.unshift(item);
    return ok(item, 'Proyek baru berhasil dibuat.');
  }

  if (action === 'projects.update') {
    const idx = simStore.projects.findIndex((x) => x.id === payload.id);
    if (idx === -1) return fail('Proyek tidak ditemukan.', 'NOT_FOUND');
    simStore.projects[idx] = { ...simStore.projects[idx], ...payload, updated_at: nowIso() } as ProjectItem;
    return ok(simStore.projects[idx], 'Proyek diperbarui.');
  }

  if (action === 'projects.delete') {
    const idx = simStore.projects.findIndex((x) => x.id === payload.id);
    if (idx === -1) return fail('Proyek tidak ditemukan.', 'NOT_FOUND');
    simStore.projects[idx].project_status = 'ARCHIVED';
    return ok(simStore.projects[idx], 'Proyek diarsipkan.');
  }

  if (action === 'tasks.list') {
    const items = simStore.tasks.filter((t) => t.status !== 'ARCHIVED');
    return ok({ items, total: items.length });
  }

  if (action === 'tasks.create') {
    const item: TaskItem = {
      id: 'TASK-' + Date.now(),
      project_id: String(payload.project_id || ''),
      title: String(payload.title || ''),
      task_type: (payload.task_type as TaskItem['task_type']) || 'KONTEN',
      assignee_name: String(payload.assignee_name || 'Tim Asa Media'),
      priority: (payload.priority as TaskItem['priority']) || 'SEDANG',
      stage: (payload.stage as TaskItem['stage']) || 'BRIEF',
      revision_count: Number(payload.revision_count) || 0,
      due_date: String(payload.due_date || ''),
      file_id: '',
      file_url: '',
      notes: String(payload.notes || ''),
      status: 'ACTIVE',
      created_at: nowIso(),
      updated_at: nowIso()
    };
    simStore.tasks.unshift(item);
    return ok(item, 'Tugas baru ditambahkan.');
  }

  if (action === 'tasks.update') {
    const idx = simStore.tasks.findIndex((x) => x.id === payload.id);
    if (idx === -1) return fail('Tugas tidak ditemukan.', 'NOT_FOUND');
    const prev = simStore.tasks[idx];
    const nextStage = (payload.stage as TaskItem['stage']) || prev.stage;
    const nextRev =
      nextStage === 'REVISI' && prev.stage !== 'REVISI' && payload.revision_count === undefined
        ? prev.revision_count + 1
        : Number(payload.revision_count ?? prev.revision_count);
    simStore.tasks[idx] = { ...prev, ...payload, stage: nextStage, revision_count: nextRev, updated_at: nowIso() } as TaskItem;
    return ok(simStore.tasks[idx], 'Tugas diperbarui.');
  }

  if (action === 'tasks.delete') {
    const idx = simStore.tasks.findIndex((x) => x.id === payload.id);
    if (idx === -1) return fail('Tugas tidak ditemukan.', 'NOT_FOUND');
    simStore.tasks[idx].status = 'ARCHIVED';
    return ok(simStore.tasks[idx], 'Tugas diarsipkan.');
  }

  if (action === 'file.ticket') {
    return ok({ ticket: 'sim-ticket-' + generateUuidV4(), expiresInSeconds: 300 });
  }

  if (action === 'file.upload' || action === 'file.replace') {
    const entity = String(payload.entity || '');
    const entityId = String(payload.entityId || '');
    const fakeUrl = 'https://drive.google.com/file/d/SIM_FILE_ID/view';
    if (entity === 'PORTFOLIO') {
      const p = simStore.portfolio.find((x) => x.id === entityId);
      if (p) p.file_url = fakeUrl;
    } else if (entity === 'TASKS') {
      const t = simStore.tasks.find((x) => x.id === entityId);
      if (t) t.file_url = fakeUrl;
    }
    return ok({
      entity,
      entityId,
      fileId: 'SIM_FILE_ID',
      fileUrl: fakeUrl,
      visibility: entity === 'PORTFOLIO' ? 'public' : 'private',
      updatedAt: nowIso()
    });
  }

  return fail(`Action tidak dikenali dalam simulasi: ${action}`, 'NOT_FOUND');
}

export async function gasRequest<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
  options: { idempotent?: boolean; forceFresh?: boolean; maxRetries?: number } = {}
): Promise<GasEnvelope<T>> {
  const isReadAction = /\.list$|\.get$/.test(action);
  const cacheKey = `${action}:${JSON.stringify(payload)}`;

  if (isReadAction && !options.forceFresh) {
    const hit = readCache.get(cacheKey);
    if (hit && Date.now() < hit.expiresAt) {
      return {
        ...(hit.envelope as GasEnvelope<T>),
        meta: { ...hit.envelope.meta, fromCache: true }
      };
    }
  }

  // Coalesce duplicate in-flight read calls to protect GAS quotas & prevent race conditions
  const flightKey = options.forceFresh ? `${cacheKey}:fresh` : cacheKey;
  if (isReadAction) {
    const existingFlight = inFlightReads.get(flightKey);
    if (existingFlight) {
      return existingFlight as Promise<GasEnvelope<T>>;
    }
  }

  if (!isReadAction) {
    const entityPrefix = action.split('.')[0];
    invalidateReadCache(`${entityPrefix}.`);
    if (entityPrefix === 'admin' || entityPrefix === 'file') {
      invalidateReadCache();
    }
  }

  const executeCall = async (): Promise<GasEnvelope<T>> => {
    if (isSimulationMode()) {
      const simRes = await handleSimulationRequest<T>(action, payload);
      if (isReadAction && simRes.status === 'success') {
        readCache.set(cacheKey, { expiresAt: Date.now() + FRESH_TTL_MS, envelope: simRes });
      }
      if (!isReadAction && simRes.status === 'success') {
        emitGasMutation(action.split('.')[0]);
      }
      return simRes;
    }

    // Quota Cooldown Fallback (Lapis 4) — tetap kembalikan data terakhir yang tersimpan
    if (isReadAction && !options.forceFresh && Date.now() < quotaCooldownUntil) {
      const stale = readCache.get(cacheKey);
      if (stale) {
        return {
          ...(stale.envelope as GasEnvelope<T>),
          meta: { ...stale.envelope.meta, fromCache: true }
        };
      }
    }

    const requiresIdem = options.idempotent !== undefined ? options.idempotent : !isReadAction;
    const idemKey = requiresIdem ? generateUuidV4() : null;
    const maxRetries = options.maxRetries !== undefined ? options.maxRetries : isReadAction || idemKey ? 2 : 0;

    // Kirim fresh: true ke backend saat pengguna klik Muat Ulang agar CacheService 25 dtk ikut dibypass
    const wirePayload = isReadAction && options.forceFresh ? { ...payload, fresh: true } : payload;

    const bodyStr = JSON.stringify({
      action,
      v: 1,
      auth: getSessionToken(),
      idem: idemKey,
      payload: wirePayload
    });

    let attempt = 0;
    while (true) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(EXEC_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          redirect: 'follow',
          signal: controller.signal,
          body: bodyStr
        });
        clearTimeout(timer);

        if (res.status === 429) {
          quotaCooldownUntil = Date.now() + 15_000;
          const stale = isReadAction ? readCache.get(cacheKey) : undefined;
          if (stale) {
            return {
              ...(stale.envelope as GasEnvelope<T>),
              message: 'Batas baca Google Sheets sementara penuh. Menampilkan data terakhir yang tersimpan.',
              meta: { ...stale.envelope.meta, fromCache: true }
            };
          }
          return {
            status: 'error',
            data: null,
            message: 'Batas baca Google Sheets sementara penuh. Tunggu beberapa detik lalu muat ulang.',
            code: 'ERR_SHEETS_QUOTA',
            meta: { timestamp: nowIso() }
          };
        }

        if (res.status >= 500 && attempt < maxRetries) {
          attempt += 1;
          const jitter = Math.floor(Math.random() * 180);
          await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt) + jitter));
          continue;
        }

        const rawText = await res.text();
        const envelope = JSON.parse(rawText) as GasEnvelope<T>;

        if (envelope.code === 'FORBIDDEN' && envelope.meta?.sessionExpired === true) {
          clearSession();
        }
        if (envelope.code === 'ERR_SHEETS_QUOTA') {
          quotaCooldownUntil = Date.now() + 15_000;
        }
        if (envelope.code === 'LOCK_TIMEOUT' && attempt < maxRetries) {
          attempt += 1;
          const jitter = Math.floor(Math.random() * 180);
          await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt) + jitter));
          continue;
        }
        if (isReadAction && envelope.status === 'success' && envelope.code === 'OK') {
          readCache.set(cacheKey, { expiresAt: Date.now() + FRESH_TTL_MS, envelope });
        }
        if (!isReadAction && envelope.status === 'success' && envelope.code === 'OK') {
          emitGasMutation(action.split('.')[0]);
        }
        return envelope;
      } catch (err) {
        clearTimeout(timer);
        if (attempt < maxRetries) {
          attempt += 1;
          const jitter = Math.floor(Math.random() * 180);
          await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt) + jitter));
          continue;
        }
        return {
          status: 'error',
          data: null,
          message:
            err instanceof DOMException && err.name === 'AbortError'
              ? 'Permintaan melewati batas waktu tunggu (20 detik). Silakan muat ulang.'
              : 'Gagal terhubung ke server Apps Script. Periksa koneksi internet Anda.',
          code: 'INTERNAL_ERROR',
          meta: { timestamp: nowIso() }
        };
      }
    }
  };

  if (isReadAction) {
    const promise = executeCall().finally(() => {
      inFlightReads.delete(flightKey);
    });
    inFlightReads.set(flightKey, promise as Promise<GasEnvelope<unknown>>);
    return promise;
  }
  return executeCall();
}

export async function verifyStepUpPin(pin: string, targetAction: StepUpAction) {
  return gasRequest<{ stepUpToken: string; targetAction: string; expiresInSeconds: number }>(
    'auth.verifyPin',
    { pin: pin.trim(), targetAction },
    { idempotent: false, maxRetries: 0 }
  );
}
