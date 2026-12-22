export type UserRole = 'ADMIN' | 'STAFF';

export type ServicePillar =
  | 'BRANDING_DESAIN'
  | 'KELOLA_SOSMED_KONTEN'
  | 'WEB_APP_DIGITAL_SETUP'
  | 'BUNDLING'
  | 'KONSULTASI';

export type PortfolioStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type LeadStatus = 'BARU' | 'DIHUBUNGI' | 'PROPOSAL' | 'DEAL' | 'BATAL' | 'ARCHIVED';
export type ProjectStatus = 'BRIEFING' | 'AKTIF' | 'REVIEW_KLIEN' | 'SELESAI' | 'DITUNDA' | 'ARCHIVED';
export type TaskType = 'KONTEN' | 'DESAIN' | 'VIDEO' | 'WEB_APP' | 'DIGITAL_SETUP' | 'ADMIN';
export type TaskStage = 'BRIEF' | 'PRODUKSI' | 'REVIEW' | 'REVISI' | 'SELESAI';
export type TaskPriority = 'RENDAH' | 'SEDANG' | 'TINGGI';

export type StepUpAction =
  | 'portfolio.delete'
  | 'leads.delete'
  | 'projects.delete'
  | 'tasks.delete'
  | 'file.delete'
  | 'admin.purgeSeed'
  | 'auth.setCredentials';

export interface GasEnvelope<T = unknown> {
  status: 'success' | 'error';
  data: T | null;
  message: string;
  code: string;
  meta: {
    schemaVersion?: string;
    timestamp: string;
    sessionExpired?: boolean;
    retryAfterSeconds?: number;
    idempotentReplay?: boolean;
    fromCache?: boolean;
    simulation?: boolean;
  };
}

export interface SessionInfo {
  token: string;
  role: UserRole;
  sub: string;
  expiresAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  client_name: string;
  category: ServicePillar;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string;
  file_id: string;
  file_url: string;
  is_featured: string | boolean;
  display_order: number;
  status: PortfolioStatus;
  created_at: string;
  updated_at: string;
}

export interface LeadItem {
  id: string;
  business_name: string;
  contact_name: string;
  whatsapp_number: string;
  instagram_handle: string;
  service_interest: ServicePillar;
  pain_point: string;
  notes: string;
  lead_status: LeadStatus;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectItem {
  id: string;
  project_code: string;
  lead_id: string;
  client_name: string;
  project_name: string;
  service_type: ServicePillar;
  pic_name: string;
  start_date: string;
  due_date: string;
  project_status: ProjectStatus;
  drive_folder_url: string;
  notes: string;
  task_total_count?: number;
  task_done_count?: number;
  created_at: string;
  updated_at: string;
}

export interface TaskItem {
  id: string;
  project_id: string;
  title: string;
  task_type: TaskType;
  assignee_name: string;
  priority: TaskPriority;
  stage: TaskStage;
  revision_count: number;
  due_date: string;
  file_id: string;
  file_url: string;
  notes: string;
  status?: string;
  created_at: string;
  updated_at: string;
}

export const SERVICE_PILLAR_LABELS: Record<ServicePillar, string> = {
  BRANDING_DESAIN: 'Brand Identity & Desain',
  KELOLA_SOSMED_KONTEN: 'Kelola Sosmed & Video',
  WEB_APP_DIGITAL_SETUP: 'Website, WebApp & Setup Digital',
  BUNDLING: 'Paket Bundling / Partner Penuh',
  KONSULTASI: 'Konsultasi Umum'
};

export const WHATSAPP_ADMIN = '6285865027189';
