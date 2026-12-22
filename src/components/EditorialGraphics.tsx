import React from 'react';

interface PillarGraphicProps {
  variant: 'branding' | 'content' | 'webapp';
}

export function PillarEditorialGraphic({ variant }: PillarGraphicProps) {
  if (variant === 'branding') {
    return (
      <svg
        viewBox="0 0 260 110"
        fill="none"
        aria-hidden="true"
        className="w-full h-[96px] text-light-primary dark:text-dark-primary"
      >
        <rect x="1" y="1" width="258" height="108" rx="14" className="stroke-current opacity-20" strokeWidth="1.2" />
        <line x1="88" y1="12" x2="88" y2="98" className="stroke-current opacity-15" strokeDasharray="3 3" />
        <circle cx="46" cy="55" r="24" className="stroke-current opacity-75" strokeWidth="1.4" />
        <circle cx="46" cy="55" r="14" className="stroke-current opacity-40" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="22" y1="55" x2="70" y2="55" className="stroke-current opacity-30" strokeWidth="1" />
        <line x1="46" y1="31" x2="46" y2="79" className="stroke-current opacity-30" strokeWidth="1" />
        <text x="104" y="45" fill="currentColor" fontSize="22" fontWeight="700" fontFamily="Host Grotesk, sans-serif">
          Aa.
        </text>
        <rect x="104" y="60" width="38" height="18" rx="6" fill="currentColor" fillOpacity="0.9" />
        <rect x="148" y="60" width="38" height="18" rx="6" fill="currentColor" fillOpacity="0.45" />
        <rect x="192" y="60" width="38" height="18" rx="6" className="stroke-current opacity-40" strokeWidth="1.2" />
        <rect x="104" y="86" width="126" height="5" rx="2.5" fill="currentColor" fillOpacity="0.16" />
      </svg>
    );
  }

  if (variant === 'content') {
    return (
      <svg
        viewBox="0 0 260 110"
        fill="none"
        aria-hidden="true"
        className="w-full h-[96px] text-light-primary dark:text-dark-primary"
      >
        <rect x="1" y="1" width="258" height="108" rx="14" className="stroke-current opacity-20" strokeWidth="1.2" />
        {/* 3x2 Editorial Feed Grid */}
        <rect x="16" y="16" width="34" height="34" rx="6" fill="currentColor" fillOpacity="0.14" />
        <rect x="56" y="16" width="34" height="34" rx="6" fill="currentColor" fillOpacity="0.28" />
        <rect x="96" y="16" width="34" height="34" rx="6" fill="currentColor" fillOpacity="0.14" />
        <rect x="16" y="56" width="34" height="34" rx="6" fill="currentColor" fillOpacity="0.22" />
        <rect x="56" y="56" width="34" height="34" rx="6" fill="currentColor" fillOpacity="0.12" />
        <rect x="96" y="56" width="34" height="34" rx="6" fill="currentColor" fillOpacity="0.34" />
        {/* Vertical Reels Frame + Timeline */}
        <rect x="150" y="14" width="46" height="78" rx="9" className="stroke-current opacity-75" strokeWidth="1.4" />
        <polygon points="169,46 169,60 181,53" fill="currentColor" fillOpacity="0.85" />
        <rect x="208" y="24" width="36" height="6" rx="3" fill="currentColor" fillOpacity="0.55" />
        <rect x="208" y="38" width="28" height="5" rx="2.5" fill="currentColor" fillOpacity="0.25" />
        <rect x="208" y="60" width="36" height="10" rx="5" fill="currentColor" fillOpacity="0.16" />
        <rect x="208" y="76" width="24" height="10" rx="5" fill="currentColor" fillOpacity="0.35" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 260 110"
      fill="none"
      aria-hidden="true"
      className="w-full h-[96px] text-light-primary dark:text-dark-primary"
    >
      <rect x="1" y="1" width="258" height="108" rx="14" className="stroke-current opacity-20" strokeWidth="1.2" />
      {/* Browser Window */}
      <rect x="14" y="14" width="136" height="82" rx="10" className="stroke-current opacity-60" strokeWidth="1.3" />
      <line x1="14" y1="30" x2="150" y2="30" className="stroke-current opacity-25" strokeWidth="1" />
      <circle cx="24" cy="22" r="2.2" fill="currentColor" fillOpacity="0.6" />
      <circle cx="32" cy="22" r="2.2" fill="currentColor" fillOpacity="0.35" />
      <circle cx="40" cy="22" r="2.2" fill="currentColor" fillOpacity="0.2" />
      <rect x="24" y="40" width="52" height="8" rx="4" fill="currentColor" fillOpacity="0.7" />
      <rect x="24" y="54" width="94" height="5" rx="2.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="24" y="66" width="44" height="18" rx="6" fill="currentColor" fillOpacity="0.16" />
      <rect x="74" y="66" width="64" height="18" rx="6" fill="currentColor" fillOpacity="0.28" />
      {/* API Bridge to Sheets */}
      <line x1="150" y1="55" x2="178" y2="55" className="stroke-current opacity-70" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="164" cy="55" r="4" fill="currentColor" />
      <rect x="178" y="24" width="68" height="62" rx="9" className="stroke-current opacity-55" strokeWidth="1.3" />
      <line x1="178" y1="44" x2="246" y2="44" className="stroke-current opacity-25" />
      <line x1="178" y1="64" x2="246" y2="64" className="stroke-current opacity-25" />
      <line x1="208" y1="24" x2="208" y2="86" className="stroke-current opacity-25" />
    </svg>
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
