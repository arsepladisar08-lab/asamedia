import React from 'react';

interface PillarGraphicProps {
  variant: 'branding' | 'content' | 'webapp';
}

export function PillarEditorialGraphic({ variant }: PillarGraphicProps) {
  if (variant === 'branding') {
    return (
      <div
        aria-hidden="true"
        className="asa-dot-grid rounded-2xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base/90 dark:bg-dark-base/90 p-3.5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-light-text-secondary dark:text-dark-text-secondary">
          <span className="font-semibold text-light-primary dark:text-dark-primary">BRAND SPEC · ASA</span>
          <span>UNUSA KindDaycare</span>
        </div>
        <div className="grid grid-cols-12 gap-2.5 items-center">
          <div className="col-span-5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-border-subtle dark:border-dark-border-subtle p-2.5 flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl font-bold tracking-tight leading-none text-light-primary dark:text-dark-primary">Aa.</p>
              <p className="text-[9px] font-mono text-light-text-secondary dark:text-dark-text-secondary mt-1">Host Grotesk</p>
            </div>
          </div>
          <div className="col-span-7 space-y-2">
            <div className="grid grid-cols-4 gap-1.5">
              <span className="h-6 rounded-md bg-[#145388]" title="#145388" />
              <span className="h-6 rounded-md bg-[#1D63B8]" title="#1D63B8" />
              <span className="h-6 rounded-md bg-[#38BDF8]" title="#38BDF8" />
              <span className="h-6 rounded-md bg-[#C8F135] border border-black/10" title="#C8F135" />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-light-text-secondary dark:text-dark-text-secondary">
              <span>Logo + Filosofi</span>
              <span>.EPS · .PDF · .PNG</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'content') {
    return (
      <div
        aria-hidden="true"
        className="asa-dot-grid rounded-2xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base/90 dark:bg-dark-base/90 p-3.5 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-light-text-secondary dark:text-dark-text-secondary">
          <span className="font-semibold text-light-primary dark:text-dark-primary">@asamediaa.id · @semerbaktea_official</span>
          <span>10F · 10S · 3R</span>
        </div>
        <div className="grid grid-cols-12 gap-2.5 items-stretch">
          <div className="col-span-7 grid grid-cols-3 gap-1.5">
            {['Feed', 'Promo', 'Edu', 'Reels', 'Story', 'SKU'].map((lbl, idx) => (
              <div
                key={lbl}
                className={`rounded-lg py-2 text-center text-[9px] font-mono font-semibold border border-light-border-subtle dark:border-dark-border-subtle ${
                  idx % 2 === 0
                    ? 'bg-light-primary/12 dark:bg-dark-primary/18 text-light-primary dark:text-dark-primary'
                    : 'bg-light-surface dark:bg-dark-surface text-light-text-secondary dark:text-dark-text-secondary'
                }`}
              >
                {lbl}
              </div>
            ))}
          </div>
          <div className="col-span-5 rounded-xl bg-light-panel-dark text-white p-2.5 flex flex-col justify-between">
            <span className="inline-flex items-center gap-1 text-[9px] font-mono text-[#C8F135]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8F135]" />
              REELS · LIVE
            </span>
            <p className="text-[10px] leading-tight text-slate-200 font-medium">
              Shopee &amp; Tokopedia · 10-30 SKU
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="asa-dot-grid rounded-2xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base/90 dark:bg-dark-base/90 p-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
        <span className="px-2 py-0.5 rounded-full bg-light-surface dark:bg-dark-surface border border-light-border-subtle dark:border-dark-border-subtle text-light-text-primary dark:text-dark-text-primary">
          asamedia.pages.dev
        </span>
        <span className="inline-flex items-center gap-1 text-light-primary dark:text-dark-primary font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          GASLY Sync
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono">
        {['UNUSA KindDaycare', 'SemerbakTea', 'Sekolah SDM', 'AQLC'].map((client) => (
          <div
            key={client}
            className="px-2.5 py-1.5 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border-subtle dark:border-dark-border-subtle flex items-center justify-between gap-1"
          >
            <span className="truncate font-semibold text-light-text-primary dark:text-dark-text-primary">{client}</span>
            <span className="text-light-primary dark:text-dark-primary">OK</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const SERVICE_SCOPE_SPECS: Record<string, { badge: string; tags: string[] }> = {
  sosmed: {
    badge: 'UMKM & Superior',
    tags: ['10-30 Feed', 'Content Planner', 'Mood Board', 'Free 3 Story']
  },
  branding: {
    badge: 'Mulai Rp 300 rb',
    tags: ['Logo + Filosofi', 'Brand Guideline', 'Compro 12 Hal', '.EPS .PDF .PNG']
  },
  video: {
    badge: 'Mulai Rp 200 rb',
    tags: ['Short 30 dtk-2 mnt', 'Long 2-5 mnt', 'Reels & TikTok', 'Vertikal / Horizontal']
  },
  webapp: {
    badge: 'Kolaborasi GASLY',
    tags: ['asamedia.pages.dev', 'Google Sheets API', 'Form Prospek WA', 'Mobile-First']
  },
  marketplace: {
    badge: 'Basic & Premium',
    tags: ['10-30 SKU', 'Foto Produk', 'Etalase & Auto-Reply', 'Riset Keyword SEO']
  },
  setup: {
    badge: 'Cepat & Rapi',
    tags: ['Lynk.id Storefront', 'Banner Promo', 'Alur Siaran Live', 'Panduan Pakai']
  }
};

export function ServiceScopeMiniCard({ serviceId }: { serviceId: string }) {
  const spec = SERVICE_SCOPE_SPECS[serviceId];
  if (!spec) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5">
      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#C8F135] text-[#0F172A]">
        {spec.badge}
      </span>
      {spec.tags.map((tag) => (
        <span
          key={tag}
          className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-white/8 border border-white/15 text-slate-200"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export function WorkflowTrackGraphic() {
  return (
    <div className="hidden lg:block px-8 -mb-2" aria-hidden="true">
      <svg viewBox="0 0 1000 32" fill="none" className="w-full h-8 text-light-primary dark:text-dark-primary">
        <line x1="40" y1="16" x2="960" y2="16" className="stroke-current opacity-20" strokeWidth="2" strokeDasharray="6 6" />
        <line x1="40" y1="16" x2="960" y2="16" className="stroke-current asa-step-line" strokeWidth="2" />
        {[40, 346, 653, 960].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="16" r="7" className="fill-light-base dark:fill-dark-base stroke-current" strokeWidth="2" />
            <circle cx={cx} cy="16" r="2.8" fill="currentColor" />
          </g>
        ))}
      </svg>
    </div>
  );
}
