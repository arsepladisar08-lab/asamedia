import React, { useEffect, useRef, useState } from 'react';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function useInViewOnce<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, visible };
}

/* 1. Masked Slide-Up Text Reveal */
export function MaskedSlideText({
  children,
  className = ''
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, visible } = useInViewOnce<HTMLSpanElement>(0.2);
  return (
    <span ref={ref} className={`asa-masked-line inline-block overflow-hidden align-bottom ${className}`}>
      <span className={`asa-masked-inner inline-block ${visible ? 'is-visible' : ''}`}>
        {children}
      </span>
    </span>
  );
}

/* 2. Typewriter Effect with Blinking Cursor */
export function TypewriterPhrase({
  phrases,
  className = ''
}: {
  phrases: string[];
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(phrases[0]?.length || 0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced || phrases.length <= 1) return;
    const current = phrases[phraseIdx] || '';

    let delay = deleting ? 42 : 72;
    if (!deleting && charCount === current.length) delay = 1900;
    if (deleting && charCount === 0) delay = 260;

    const timer = window.setTimeout(() => {
      if (!deleting && charCount < current.length) {
        setCharCount((c) => c + 1);
      } else if (!deleting && charCount === current.length) {
        setDeleting(true);
      } else if (deleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setPhraseIdx((i) => (i + 1) % phrases.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, deleting, phraseIdx, phrases, reduced]);

  const activeText = reduced ? phrases[0] : (phrases[phraseIdx] || '').slice(0, charCount);

  return (
    <span className={`inline-flex items-baseline min-w-[14ch] ${className}`}>
      <span>{activeText}</span>
      {!reduced && (
        <span
          aria-hidden="true"
          className="asa-cursor-blink inline-block w-[2px] h-[0.95em] ml-0.5 bg-light-primary dark:bg-dark-primary translate-y-[0.08em]"
        />
      )}
    </span>
  );
}

/* 3. Marker Highlight Behind Text */
export function MarkerHighlight({
  children,
  className = ''
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, visible } = useInViewOnce<HTMLSpanElement>(0.35);
  return (
    <span
      ref={ref}
      className={`asa-marker-highlight px-1.5 py-0.5 rounded-md font-semibold text-light-text-primary dark:text-dark-text-primary ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </span>
  );
}

/* 4. Rise Squiggle Underline */
export function RiseSquiggleText({
  children,
  className = ''
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, visible } = useInViewOnce<HTMLSpanElement>(0.3);
  return (
    <span ref={ref} className={`relative inline-block font-semibold text-light-text-primary dark:text-dark-text-primary ${className}`}>
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`asa-squiggle-svg absolute left-0 -bottom-1 w-full h-[9px] text-light-primary dark:text-dark-primary pointer-events-none ${visible ? 'is-visible' : ''}`}
      >
        <path
          d="M2 8 C 18 2, 34 11, 50 6 C 66 1, 82 11, 98 5 C 106 2, 114 5, 118 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="asa-squiggle-path"
        />
      </svg>
    </span>
  );
}

/* 5. Number Counting Animation with Ease-Out (for Factual Numbers Only) */
export function CountUpNumber({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 900,
  className = ''
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}) {
  const { ref, visible } = useInViewOnce<HTMLSpanElement>(0.3);
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!visible) return;
    if (reduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3); // cubic ease-out
      setValue(target * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [visible, target, durationMs, reduced]);

  const formatted = decimals > 0
    ? value.toFixed(decimals).replace('.', ',')
    : String(Math.round(value));

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {visible ? formatted : decimals > 0 ? target.toFixed(decimals).replace('.', ',') : String(target)}
      {suffix}
    </span>
  );
}

/* 6. Per-Letter Stagger Wave Animation (Short Brand / Heading Phrases) */
export function LetterWaveText({
  text,
  className = ''
}: {
  text: string;
  className?: string;
}) {
  return (
    <span aria-label={text} className={`asa-letter-wave inline-flex ${className}`}>
      {Array.from(text).map((char, idx) => (
        <span
          key={`${idx}-${char}`}
          aria-hidden="true"
          style={{ '--char-i': idx } as React.CSSProperties}
          className="asa-wave-char inline-block"
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}

/* 7. Honest Infinite Ecosystem & Client Marquee */
const MARQUEE_ITEMS = [
  { label: 'UNUSA KindDaycare', tag: 'Klien' },
  { label: 'SemerbakTea', tag: 'Klien' },
  { label: 'Sekolah SDM Indonesia', tag: 'Klien' },
  { label: 'AQLC', tag: 'Klien' },
  { label: 'Kolaborasi GASLY', tag: 'WebApp Partner' },
  { label: 'Brand Identity & Logo', tag: 'Branding' },
  { label: 'Sosmed & Video Reels', tag: 'Konten' },
  { label: 'Marketplace Management', tag: 'Shopee & Tokopedia' },
  { label: 'Lynk.id & Setup Live', tag: 'Digital Setup' }
];

export function InfiniteEcosystemMarquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <section aria-label="Klien, Ekosistem, dan Kanal Digital Asa Media" className="max-w-7xl mx-auto">
      <div className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface py-4 overflow-hidden">
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-center text-light-text-secondary dark:text-dark-text-secondary mb-3 px-4">
          Klien, Ekosistem &amp; Kanal yang Kami Tangani
        </p>
        <div className="asa-marquee-mask overflow-hidden">
          <div className="asa-marquee-track flex items-center gap-3 w-max">
            {doubled.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                aria-hidden={idx >= MARQUEE_ITEMS.length ? 'true' : undefined}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base shrink-0"
              >
                <span className="w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-semibold tracking-tight">{item.label}</span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft">
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
