export function driveImageUrl(fileId: string, width = 800): string {
  if (!fileId) return '';
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${width}`;
}

export function driveImageFallbackUrl(fileId: string, width = 800): string {
  if (!fileId) return '';
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w${width}`;
}

export const SVG_FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
      <rect width="800" height="500" fill="#0F2544"/>
      <circle cx="660" cy="110" r="140" fill="#1D63B8" fill-opacity="0.35"/>
      <circle cx="140" cy="420" r="120" fill="#38BDF8" fill-opacity="0.2"/>
      <text x="56" y="235" fill="#F8FAFC" font-family="sans-serif" font-size="38" font-weight="700">asa media.</text>
      <text x="56" y="278" fill="#94A3B8" font-family="sans-serif" font-size="18">Slot Visual Portofolio — Siap Ganti Aset Asli</text>
    </svg>`
  );

export const PLACEHOLDER_STOCK_MEDIA = {
  heroStudio:
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
  portfolioBranding:
    'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1000&q=80',
  portfolioSosmed:
    'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1000&q=80',
  portfolioWebApp:
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
  teamBrand:
    'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
  teamVideo:
    'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80',
  teamWeb:
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80'
};
