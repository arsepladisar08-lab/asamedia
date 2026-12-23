import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Film,
  Instagram,
  Layers,
  Loader2,
  Menu,
  MessageCircle,
  Moon,
  Palette,
  Pause,
  Play,
  RefreshCw,
  Send,
  Sun,
  X
} from 'lucide-react';
import { PillarEditorialGraphic, ServiceScopeMiniCard, WorkflowTrackGraphic } from '../components/EditorialGraphics';
import {
  CountUpNumber,
  InfiniteEcosystemMarquee,
  LetterWaveText,
  MarkerHighlight,
  MaskedSlideText,
  RiseSquiggleText,
  TypewriterPhrase
} from '../components/KineticText';
import { WhatsAppPreviewModal, type CtaPresetContext } from '../components/WhatsAppPreviewModal';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import {
  driveImageFallbackUrl,
  driveImageUrl,
  PLACEHOLDER_STOCK_MEDIA,
  SVG_FALLBACK_IMAGE
} from '../lib/driveImage';
import { gasRequest } from '../lib/gasClient';
import {
  SERVICE_PILLAR_LABELS,
  WHATSAPP_ADMIN,
  type PortfolioItem,
  type ServicePillar
} from '../types/contract';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

const SERVICE_ACCORDION = [
  {
    id: 'sosmed',
    pillar: 'KELOLA_SOSMED_KONTEN' as ServicePillar,
    code: '01',
    title: 'Kelola Media Sosial & Perencanaan Konten',
    summary: 'Kalender editorial bulanan, desain feed/carousel & story konsisten, copywriting caption hangat, hingga evaluasi performa rutin.'
  },
  {
    id: 'branding',
    pillar: 'BRANDING_DESAIN' as ServicePillar,
    code: '02',
    title: 'Desain Logo + Filosofi, Brand Kit & Stationery',
    summary: 'Identitas visual dari nol atau rebranding: logo bermakna, panduan warna & tipografi, kartu nama, kop surat, hingga template promosi.'
  },
  {
    id: 'video',
    pillar: 'KELOLA_SOSMED_KONTEN' as ServicePillar,
    code: '03',
    title: 'Shooting Konten & Editing Video Pendek (Reels / TikTok)',
    summary: 'Produksi video produk, profil usaha, atau suasana operasional, mulai dari skrip ringkas, pengambilan gambar, hingga editing rapi siap tayang.'
  },
  {
    id: 'webapp',
    pillar: 'WEB_APP_DIGITAL_SETUP' as ServicePillar,
    code: '04',
    title: 'Website Profil, Landing Page & WebApp Bisnis (Kolaborasi GASLY)',
    summary: 'Halaman penawaran high-conversion (AIDA+PAS), profil usaha, atau aplikasi kerja internal berbasis Google Sheets & Apps Script.'
  },
  {
    id: 'marketplace',
    pillar: 'KELOLA_SOSMED_KONTEN' as ServicePillar,
    code: '05',
    title: 'Marketplace Management (Shopee, Tokopedia & Katalog Produk)',
    summary: 'Foto produk, desain katalog & banner e-commerce, penataan etalase, setting auto-reply, hingga optimasi deskripsi dan riset keyword SEO.'
  },
  {
    id: 'setup',
    pillar: 'WEB_APP_DIGITAL_SETUP' as ServicePillar,
    code: '06',
    title: 'Setup Live Commerce, Setup Lynk.id & Kanal Digital Lainnya',
    summary: 'Penataan halaman katalog Lynk.id / bio link rapi, desain banner promo, hingga setup alur & visual siaran Live UMKM.'
  }
];

const PRICING_PLANS = {
  UMKM: [
    {
      name: 'Desain Logo Paket UMKM',
      subtitle: 'Identitas Awal Usaha',
      price: 'Mulai Rp 300 rb',
      unit: '/ paket',
      pillar: 'BRANDING_DESAIN' as ServicePillar,
      highlight: false,
      features: [
        'Paket 1 (Rp 300 rb): 1 konsep, 2x revisi, file master lengkap',
        'Paket 2 (Rp 500 rb): 2 konsep, filosofi, presentasi & 2 mockup',
        'Paket 3 (Rp 800 rb): termasuk Logo Guideline & 3 mockup',
        'Estimasi pengerjaan 7 hari kerja + sesi meeting brief'
      ]
    },
    {
      name: 'Kelola Sosmed UMKM',
      subtitle: 'Paling Diminati UMKM',
      price: 'Mulai Rp 650 rb',
      unit: '/ bulan',
      pillar: 'KELOLA_SOSMED_KONTEN' as ServicePillar,
      highlight: true,
      features: [
        'Opsi Feed: 12 Feed (Rp 360 rb), 24 Feed (Rp 650 rb), 30 Feed (Rp 750 rb)',
        'Opsi Reels & Bundling: 6F+6R (Rp 750 rb) hingga 12F+12R (Rp 1,4 jt)',
        'Sudah termasuk Caption, Content Planner, Mood Board & Upload',
        'Free 3 Story dan ide konten bisa menyesuaikan request'
      ]
    },
    {
      name: 'Desain Satuan & Setup Digital',
      subtitle: 'Promosi, Compro & Lynk.id',
      price: 'Mulai Rp 50 rb',
      unit: '/ item',
      pillar: 'WEB_APP_DIGITAL_SETUP' as ServicePillar,
      highlight: false,
      features: [
        'Desain Media Promosi (Banner, Flyer, Poster): mulai Rp 50 rb',
        'Desain Company Profile: mulai Rp 50 rb / halaman (file siap cetak)',
        'Desain Merchandise: mulai Rp 75 rb (1 item + mockup)',
        'Tersedia juga Setup Lynk.id, Bio Link & Setup Live UMKM'
      ]
    }
  ],
  BISNIS: [
    {
      name: 'Marketplace Management',
      subtitle: 'Shopee & Tokopedia',
      price: 'Mulai Rp 1 jt',
      unit: '/ paket',
      pillar: 'KELOLA_SOSMED_KONTEN' as ServicePillar,
      highlight: false,
      features: [
        'Paket Basic (Rp 1 jt): maks 10 SKU, foto produk, katalog, etalase & auto-reply',
        'Paket Premium (Rp 4 jt): maks 30 SKU + banner e-commerce',
        'Optimasi deskripsi toko & caption SEO friendly',
        'Riset keyword marketplace untuk mendorong visibilitas produk'
      ]
    },
    {
      name: 'Sosmed Management Superior',
      subtitle: 'Skala Bisnis & Institusi',
      price: 'Rp 3,35 jt',
      unit: '/ paket',
      pillar: 'KELOLA_SOSMED_KONTEN' as ServicePillar,
      highlight: true,
      features: [
        'Superior (Rp 3,35 jt): 10 Feed, 10 Story, 3 Reels + foto produk',
        'Tersedia Deluxe (Rp 4,15 jt · 7 Reels) & Suite (Rp 5,75 jt · 10 Reels + 1 Ads)',
        'Content Planner, copywriting caption & admin posting penuh',
        'Revisi minor 2x dan bonus cover highlight Instagram'
      ]
    },
    {
      name: 'Branding & Company Profile',
      subtitle: 'Korporat & Rebranding',
      price: 'Mulai Rp 2,3 jt',
      unit: '/ proyek',
      pillar: 'BRANDING_DESAIN' as ServicePillar,
      highlight: false,
      features: [
        'Logo Design Package (Rp 2,3 jt): 2 proposal konsep, 2 alternatif, mini guideline',
        'All-in Logo + Company Profile 12 halaman + moodboard (Rp 6 jt)',
        'All Design Needed (menu, brosur, booklet, kartu nama): mulai Rp 150 rb',
        'File digital master siap pakai (opsi cetak sesuai permintaan)'
      ]
    }
  ],
  DIGITAL: [
    {
      name: 'Editing Video Konten',
      subtitle: 'Reels, TikTok & Compro',
      price: 'Mulai Rp 200 rb',
      unit: '/ video',
      pillar: 'KELOLA_SOSMED_KONTEN' as ServicePillar,
      highlight: false,
      features: [
        'Short Video 30 detik sampai 2 menit (Reels/TikTok/Shorts): mulai Rp 200 rb',
        'Long Video 2 sampai 5 menit (Company Profile, Motion): mulai Rp 950 rb',
        'Mendukung format vertikal maupun horizontal (material dari klien)',
        'Tersedia paket tambahan sesi shooting langsung sesuai jadwal'
      ]
    },
    {
      name: 'Website, Landing Page & WebApp',
      subtitle: 'Kolaborasi GASLY',
      price: 'Mulai Rp 1,5 jt',
      unit: '/ proyek',
      pillar: 'WEB_APP_DIGITAL_SETUP' as ServicePillar,
      highlight: true,
      features: [
        'Landing Page AIDA+PAS mobile-first dan website profil usaha',
        'WebApp operasional bisnis berbasis Google Sheets & Apps Script',
        'Terhubung ke form prospek dan alur konfirmasi WhatsApp otomatis',
        'Dibantu deployment hingga online rapi seperti asamedia.pages.dev'
      ]
    },
    {
      name: 'Partner Kreatif Custom',
      subtitle: 'All-in Sesuai Target Usaha',
      price: 'Custom',
      unit: 'sesuai scope',
      pillar: 'BUNDLING' as ServicePillar,
      highlight: false,
      features: [
        'Kombinasi fleksibel Branding, Sosmed, Video, Marketplace & WebApp',
        'Cocok untuk peluncuran brand baru atau program kemitraan',
        'Pendampingan koordinasi langsung dan evaluasi berkala',
        'Estimasi disusun transparan setelah sesi diskusi kebutuhan'
      ]
    }
  ]
};

interface VerifiedCaseItem extends PortfolioItem {
  localImage?: string;
  galleryImages?: Array<{ label: string; src: string }>;
  imagePosition?: 'center' | 'top';
}

const VERIFIED_CLIENT_CASES: VerifiedCaseItem[] = [
  {
    id: 'local-unusa',
    client_name: 'UNUSA KindDaycare, Moms & Baby Spa',
    title: 'Identitas Logo, Stationery Lengkap & Feed Instagram',
    category: 'BRANDING_DESAIN',
    summary: 'Pengasuhan dan perawatan berbasis keilmuan dengan fokus tumbuh kembang anak dan kesehatan ibu. Membangun identitas visual hangat sekaligus rapi di materi cetak dan Instagram.',
    challenge: 'Menyatukan citra layanan pengasuhan berbasis keilmuan yang terpercaya dengan nuansa visual yang ramah bagi orang tua dan anak.',
    solution: 'Merancang logo utama beserta filosofi, paket stationery lengkap (kop surat, map, kartu nama, amplop), dan sistem desain feed edukasi Instagram @unusakinddaycare.id.',
    deliverables: 'Logo + Filosofi, Stationery Kit, Template & Desain Feed Instagram',
    file_id: '',
    file_url: '',
    is_featured: true,
    display_order: 1,
    localImage: '/media/portfolio/unusa-kinddaycare.jpg',
    status: 'PUBLISHED',
    created_at: '2025-01-01',
    updated_at: '2025-01-01'
  },
  {
    id: 'local-semerbaktea',
    client_name: 'SemerbakTea',
    title: 'Materi Promosi Kemitraan & Konten Media Sosial',
    category: 'KELOLA_SOSMED_KONTEN',
    summary: 'Brand minuman teh kemitraan "Teh Satu Kali Penyaringan". Merancang poster promo paket kemitraan (Starter & Ekonomis) serta konten informasi di @semerbaktea_official.',
    challenge: 'Menyampaikan rincian peralatan, bahan baku ratusan porsi, dan promo cashback paket kemitraan secara padat namun tetap mudah dibaca di layar HP.',
    solution: 'Menyusun visual poster promosi berhierarki kontras tinggi dengan warna segar khas teh serta carousel langkah mudah bergabung untuk Instagram & TikTok.',
    deliverables: 'Poster Promo Paket Kemitraan, Carousel Edukasi Sosmed, Desain Feed @semerbaktea_official',
    file_id: '',
    file_url: '',
    is_featured: false,
    display_order: 2,
    localImage: '/media/portfolio/semerbaktea-starter.jpg',
    imagePosition: 'top',
    galleryImages: [
      { label: 'Paket Starter (Rp 1,9 jt)', src: '/media/portfolio/semerbaktea-starter.jpg' },
      { label: 'Paket Ekonomis 2 (Rp 2,95 jt)', src: '/media/portfolio/semerbaktea-ekonomis.jpg' }
    ],
    status: 'PUBLISHED',
    created_at: '2025-01-01',
    updated_at: '2025-01-01'
  },
  {
    id: 'local-sekolah-sdm',
    client_name: 'Sekolah SDM Indonesia',
    title: 'Desain Banner Web & Materi Program Training HRD',
    category: 'BRANDING_DESAIN',
    summary: 'Pusat pelatihan pengembangan diri (People Development) dan organisasi (Organization Development). Visualisasi hero banner web untuk program Training HRD for School.',
    challenge: 'Menyajikan informasi program pelatihan manajemen SDM untuk sekolah, kampus, dan yayasan secara profesional dan langsung terbaca di halaman utama.',
    solution: 'Merancang hero visual bersih dengan penekanan tipografi tegas, struktur value proposition (Educate, Expose, Engage, Experiences), dan kontak yang jelas.',
    deliverables: 'Hero Banner Website & Materi Visual Program Pelatihan',
    file_id: '',
    file_url: '',
    is_featured: false,
    display_order: 3,
    localImage: '/media/portfolio/sekolah-sdm-indonesia.jpg',
    status: 'PUBLISHED',
    created_at: '2025-01-01',
    updated_at: '2025-01-01'
  },
  {
    id: 'local-aqlc',
    client_name: 'AQLC',
    title: 'Media Konten Promosi & Setup Akun Media Sosial',
    category: 'KELOLA_SOSMED_KONTEN',
    summary: 'Pendampingan awal kanal digital AQLC meliputi penataan profil akun media sosial agar rapi serta produksi materi konten promosi yang konsisten.',
    challenge: 'Menyiapkan fondasi akun media sosial dan tampilan konten promosi yang seragam agar audiens langsung menangkap pesan utama lembaga.',
    solution: 'Melakukan setup struktur akun media sosial (bio, tampilan profil, alur konten) disertai perancangan aset visual promosi siap tayang.',
    deliverables: 'Setup Akun Media Sosial & Desain Media Konten Promosi',
    file_id: '',
    file_url: '',
    is_featured: false,
    display_order: 4,
    status: 'PUBLISHED',
    created_at: '2025-12-01',
    updated_at: '2025-12-01'
  }
];

const FAQ_ITEMS = [
  {
    q: 'Apakah harga paket di atas bersifat mengikat?',
    a: 'Tidak. Nominal di atas adalah estimasi awal agar kamu punya gambaran sejak awal. Saat konsultasi gratis, ruang lingkup dan budget bisa disesuaikan dengan tahap usaha saat ini.'
  },
  {
    q: 'Usaha saya baru merintis dan belum punya logo atau foto produk, bisa dibantu?',
    a: 'Bisa banget. Kami sering memulai dari tahap paling dasar: merapikan identitas logo dan brand kit dulu, baru bertahap ke konten sosmed, video, atau halaman penawaran.'
  },
  {
    q: 'Bagaimana alur revisi selama pengerjaan berlangsung?',
    a: 'Setiap tugas dicatat rapi dalam 5 tahap (Brief, Produksi, Review, Revisi, Selesai). Kamu bisa memberi masukan terarah di tahap Review tanpa pesan tercecer di chat.'
  },
  {
    q: 'Apa maksud layanan Website & WebApp Kolaborasi GASLY?',
    a: 'Selain desain dan konten, Asa Media berkolaborasi dengan ekosistem GASLY untuk membangun website profil, landing page, maupun WebApp operasional (kasir, stok, booking, manajemen tugas) yang terhubung ke Google Sheets.'
  },
  {
    q: 'Apakah bisa order satuan seperti Setup Lynk.id atau Editing Video saja?',
    a: 'Tentu bisa. Pilih mode Proyek Satuan atau langsung kirim topik lewat chip WhatsApp di bawah agar kami bantu hitung kebutuhan paling efisien.'
  }
];

const QUICK_WA_CHIPS: Array<{ label: string; pillar: ServicePillar; greeting: string; note: string }> = [
  {
    label: 'Tanya Kelola Sosmed',
    pillar: 'KELOLA_SOSMED_KONTEN',
    greeting: 'Halo Asa Media Digital, saya ingin mendiskusikan layanan Kelola Media Sosial untuk usaha kami.',
    note: 'Butuh bantuan perencanaan kalender konten, desain feed/story rutin, dan copywriting sosmed.'
  },
  {
    label: 'Buat Logo & Brand Kit',
    pillar: 'BRANDING_DESAIN',
    greeting: 'Halo Asa Media Digital, saya tertarik membuat Desain Logo + Filosofi dan Brand Kit.',
    note: 'Ingin merapikan identitas brand (logo, warna, tipografi, dan materi promosi dasar).'
  },
  {
    label: 'Shooting & Editing Video',
    pillar: 'KELOLA_SOSMED_KONTEN',
    greeting: 'Halo Asa Media Digital, saya butuh bantuan shooting konten dan editing video pendek.',
    note: 'Membutuhkan produksi dan editing video Reels/TikTok untuk promosi produk atau profil usaha.'
  },
  {
    label: 'Website / WebApp GASLY',
    pillar: 'WEB_APP_DIGITAL_SETUP',
    greeting: 'Halo Asa Media Digital, saya ingin konsultasi Website, Landing Page, atau WebApp kolaborasi GASLY.',
    note: 'Ingin membangun landing page penawaran atau WebApp operasional berbasis Google Sheets.'
  },
  {
    label: 'Setup Lynk.id / Live',
    pillar: 'WEB_APP_DIGITAL_SETUP',
    greeting: 'Halo Asa Media Digital, saya ingin dibantu Setup Lynk.id atau Setup Live UMKM.',
    note: 'Butuh penataan halaman katalog Lynk.id / bio link atau setup visual siaran Live.'
  }
];

const PAS_MANIFESTO_WORDS = (
  'Mengurus produk, stok, dan pelanggan saja sudah menyita seluruh energi, apalagi harus memikirkan desain feed, jadwal shooting video, sampai halaman link bio yang rapi setiap minggu.'
).split(' ');

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const { theme, toggleTheme } = useTheme();
  const { pushToast } = useToast();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [portfolioLoading, setPortfolioLoading] = useState(true);
  const [portfolioRefreshing, setPortfolioRefreshing] = useState(false);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState<VerifiedCaseItem | null>(null);
  const [modalGalleryIdx, setModalGalleryIdx] = useState(0);

  useEffect(() => {
    setModalGalleryIdx(0);
    if (!selectedPortfolio) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPortfolio(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPortfolio]);
  const [openServiceId, setOpenServiceId] = useState<string>('sosmed');
  const [billingMode, setBillingMode] = useState<'UMKM' | 'BISNIS' | 'DIGITAL'>('UMKM');
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [inkLitCount, setInkLitCount] = useState<number>(PAS_MANIFESTO_WORDS.length);

  const lenisRef = useRef<Lenis | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const manifestoRef = useRef<HTMLElement | null>(null);
  const folderCardRefs = useRef<(HTMLElement | null)[]>([]);

  // Consultation Form State
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [serviceInterest, setServiceInterest] = useState<ServicePillar>('KELOLA_SOSMED_KONTEN');
  const [painPoint, setPainPoint] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [activeCtaPreset, setActiveCtaPreset] = useState<CtaPresetContext | null>(null);
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [formHighlight, setFormHighlight] = useState(false);
  const [heroMediaMode, setHeroMediaMode] = useState<'VIDEO' | 'PHOTO'>('PHOTO');
  const [heroVideoPlaying, setHeroVideoPlaying] = useState(true);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const heroMediaBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (selectedPortfolio || waModalOpen) lenis.stop();
    else lenis.start();
  }, [selectedPortfolio, waModalOpen]);

  // Lenis Smooth Scroll + Kelana Scroll-Driven Stack (Progress, PAS Ink Reveal, Sticky Folder Depth)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateScrollEffects = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 24);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      if (progressRef.current) {
        progressRef.current.style.setProperty('--scroll-progress', String(ratio));
      }

      if (prefersReduced) {
        setInkLitCount(PAS_MANIFESTO_WORDS.length);
        return;
      }

      // PAS Ink Scroll-Reveal (.about / data-ink)
      if (manifestoRef.current) {
        const rect = manifestoRef.current.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.88;
        const end = vh * 0.24;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - end + rect.height * 0.45)));
        const count = Math.max(4, Math.round(progress * PAS_MANIFESTO_WORDS.length));
        setInkLitCount(count);
      }

      // Sticky Stacked Folder subtle depth scale on desktop (>= 768px)
      if (window.innerWidth >= 768) {
        folderCardRefs.current.forEach((card, idx) => {
          if (!card) return;
          const nextCard = folderCardRefs.current[idx + 1];
          if (!nextCard) {
            card.style.setProperty('--folder-scale', '1');
            return;
          }
          const cardRect = card.getBoundingClientRect();
          const nextRect = nextCard.getBoundingClientRect();
          const overlap = Math.max(0, cardRect.bottom - nextRect.top);
          const factor = Math.min(1, overlap / Math.max(1, cardRect.height));
          const scale = (1 - factor * 0.045).toFixed(4);
          card.style.setProperty('--folder-scale', scale);
        });
      }
    };

    updateScrollEffects();

    const revealEls = document.querySelectorAll('.kelana-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => {
      if (prefersReduced) el.classList.add('is-visible');
      else io.observe(el);
    });

    if (prefersReduced) {
      window.addEventListener('scroll', updateScrollEffects, { passive: true });
      return () => {
        io.disconnect();
        window.removeEventListener('scroll', updateScrollEffects);
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.085,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5
    });
    lenisRef.current = lenis;
    lenis.on('scroll', updateScrollEffects);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const cleanId = id.replace(/^#/, '');
    const el = document.getElementById(cleanId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -84, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Load Published Portfolio from GAS API (with explicit cache-busting refresh & retry)
  const loadPortfolio = useCallback(async (forceFresh = false, showFeedback = false) => {
    if (forceFresh) setPortfolioRefreshing(true);
    else setPortfolioLoading(true);
    setPortfolioError(null);
    const res = await gasRequest<{ items: PortfolioItem[] }>('portfolio.list', {}, { forceFresh });
    if (res.status === 'success' && res.data?.items) {
      setPortfolioItems(res.data.items);
      if (showFeedback) pushToast('Portofolio terbaru berhasil dimuat dari database.', 'success');
    } else {
      setPortfolioError(res.message || 'Gagal memuat portofolio dari database.');
      if (showFeedback) pushToast(res.message || 'Gagal menyegarkan portofolio.', 'error');
    }
    setPortfolioLoading(false);
    setPortfolioRefreshing(false);
  }, [pushToast]);

  useEffect(() => {
    void loadPortfolio(false, false);
  }, [loadPortfolio]);

  useAutoRefresh(() => {
    void loadPortfolio(true, false);
  }, { cooldownMs: 60_000 });

  useEffect(() => {
    const video = heroVideoRef.current;
    const box = heroMediaBoxRef.current;
    if (!video || !box || heroMediaMode !== 'VIDEO') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || selectedPortfolio || waModalOpen || !heroVideoPlaying) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0]?.isIntersecting;
        if (isVisible && heroVideoPlaying && !selectedPortfolio && !waModalOpen) {
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, [heroMediaMode, heroVideoPlaying, selectedPortfolio, waModalOpen]);

  function triggerCtaPreset(preset: CtaPresetContext) {
    setSubmittedOk(false);
    setServiceInterest(preset.pillar);
    setPainPoint(preset.noteSeed);
    setActiveCtaPreset(preset);
    setWaModalOpen(true);
  }

  function handleEditFullForm() {
    setWaModalOpen(false);
    scrollToSection('kontak');
    setFormHighlight(true);
    window.setTimeout(() => setFormHighlight(false), 1600);
    window.setTimeout(() => {
      const target = document.getElementById(businessName ? 'lead-pain' : 'lead-business');
      target?.focus();
    }, 450);
  }

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const res = await gasRequest('leads.create', {
      business_name: businessName,
      contact_name: contactName,
      whatsapp_number: whatsappNumber,
      instagram_handle: instagramHandle,
      service_interest: serviceInterest,
      pain_point: painPoint,
      source: 'LANDING_PAGE'
    });
    setSubmitting(false);
    if (res.status === 'success' && res.code === 'OK') {
      setSubmittedOk(true);
      pushToast('Permintaan konsultasi berhasil dikirim!', 'success');
    } else {
      pushToast(res.message || 'Gagal mengirim form. Silakan coba lagi.', 'error');
    }
  }

  const featuredCase = portfolioItems[0] || null;
  const waContinueUrl = `https://wa.me/${WHATSAPP_ADMIN}?text=${encodeURIComponent(
    `Halo Asa Media Digital, saya ${contactName || 'calon klien'} dari ${businessName || 'usaha saya'}. Saya baru saja mengisi form konsultasi untuk layanan ${SERVICE_PILLAR_LABELS[serviceInterest]}.`
  )}`;

  return (
    <div className="min-h-screen bg-light-base dark:bg-dark-base text-light-text-primary dark:text-dark-text-primary">
      <div ref={progressRef} className="kelana-scroll-progress" aria-hidden="true" />
      {/* 1. Floating Sticky Navbar */}
      <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3">
        <div className={`max-w-7xl mx-auto rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md px-4 sm:px-6 h-16 flex items-center justify-between gap-3 transition-all duration-300 ${isScrolled ? 'shadow-lg border-light-primary/25 dark:border-dark-primary/25' : 'shadow-sm'}`}>
          <a href="#hero" onClick={(e) => { e.preventDefault(); scrollToSection('#hero'); }} className="text-xl sm:text-2xl font-bold tracking-tight dot">
            <LetterWaveText text="asa media" />
          </a>

          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-6 text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">
            <a href="#pilar" onClick={(e) => { e.preventDefault(); scrollToSection('#pilar'); }} className="asa-link-underline hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors">Layanan</a>
            <a href="#portofolio" onClick={(e) => { e.preventDefault(); scrollToSection('#portofolio'); }} className="asa-link-underline hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors">Portofolio</a>
            <a href="#paket" onClick={(e) => { e.preventDefault(); scrollToSection('#paket'); }} className="asa-link-underline hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors">Paket</a>
            <a href="#alur" onClick={(e) => { e.preventDefault(); scrollToSection('#alur'); }} className="asa-link-underline hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors">Alur</a>
            <a href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection('#faq'); }} className="asa-link-underline hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti mode terang atau gelap"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full border border-light-border-subtle dark:border-dark-border-subtle hover:bg-light-interactive dark:hover:bg-dark-interactive"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/app/login')}
              className="hidden sm:inline-flex min-h-[40px] items-center px-3.5 rounded-full text-xs font-semibold border border-light-border-subtle dark:border-dark-border-subtle hover:bg-light-interactive dark:hover:bg-dark-interactive"
            >
              Portal Tim
            </button>

            <button
              type="button"
              onClick={() =>
                triggerCtaPreset({
                  sourceLabel: 'Navbar · Konsultasi Gratis',
                  pillar: 'KELOLA_SOSMED_KONTEN',
                  greetingLine: 'Halo Asa Media Digital, saya ingin menjadwalkan sesi konsultasi gratis untuk usaha kami.',
                  noteSeed: 'Ingin ngobrol santai dulu mengenai kebutuhan konten, desain, atau kanal digital usaha kami.'
                })
              }
              className="hidden sm:inline-flex btn-asa asa-btn-tactile items-center gap-2 min-h-[42px] pl-4 pr-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
            >
              <span>Konsultasi Gratis</span>
              <span className="arr w-8 h-8 rounded-full bg-white/20 dark:bg-black/15 inline-flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full border border-light-border-subtle dark:border-dark-border-subtle"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 max-w-7xl mx-auto rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-4 shadow-xl space-y-2">
            {['#pilar:Layanan', '#portofolio:Portofolio', '#paket:Paket', '#alur:Alur Kerja', '#faq:FAQ', '#kontak:Kontak'].map((entry) => {
              const [href, label] = entry.split(':');
              return (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-light-interactive dark:hover:bg-dark-interactive"
                >
                  {label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('/app/login');
              }}
              className="w-full min-h-[42px] mt-2 rounded-full border border-light-border-subtle dark:border-dark-border-subtle text-sm font-semibold"
            >
              Masuk Portal Tim
            </button>
          </div>
        )}
      </header>

      <main className="px-3 sm:px-6 space-y-12 sm:space-y-20 py-6 sm:py-10">
        {/* 2. Framed 30px Hero (Attention) + Spotlight UNUSA KindDaycare */}
        <section id="hero" className="max-w-7xl mx-auto">
          <div className="asa-ambient-mesh asa-grain-surface asa-warm-shadow rounded-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-mono font-semibold uppercase tracking-[0.12em] text-light-primary dark:text-dark-primary">
                Partner Kreatif UMKM &amp; Institusi · @asamediaa.id
              </p>

              <h1 className="text-[42px] sm:text-6xl lg:text-[76px] font-bold leading-[0.98] tracking-[-0.05em] dot">
                tumbuh rapi di era digital
              </h1>

              <p className="text-sm sm:text-base font-medium text-light-text-primary dark:text-dark-text-primary">
                Fokus kami membantu UMKM di bidang{' '}
                <TypewriterPhrase
                  phrases={['Brand Identity', 'Konten Sosmed', 'Video Reels', 'WebApp GASLY']}
                  className="font-bold text-light-primary dark:text-dark-primary"
                />
              </p>

              <p className="text-base sm:text-lg text-light-text-secondary dark:text-dark-text-secondary max-w-xl leading-relaxed">
                Produk dan layananmu sudah bagus, saatnya tampilan digitalmu ikut bercerita. Kami membantu UMKM merapikan identitas brand, konten media sosial, video, hingga website dan WebApp tanpa membuatmu kewalahan.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    triggerCtaPreset({
                      sourceLabel: 'Hero Utama · Mulai Cerita Bisnismu',
                      pillar: 'BUNDLING',
                      greetingLine: 'Halo Asa Media Digital, saya baru melihat halaman utama dan ingin mulai mendiskusikan tampilan digital usaha kami.',
                      noteSeed: 'Ingin merapikan identitas brand, konten media sosial, video, atau website/WebApp secara bertahap sesuai skala usaha.'
                    })
                  }
                  className="btn-asa asa-btn-tactile inline-flex items-center gap-2.5 min-h-[48px] pl-6 pr-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
                >
                  <span>Mulai Cerita Bisnismu</span>
                  <span className="arr w-9 h-9 rounded-full bg-white/20 dark:bg-black/15 inline-flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
                <a
                  href="#portofolio"
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle hover:bg-light-interactive dark:hover:bg-dark-interactive text-sm font-semibold"
                >
                  <span>Lihat Karya</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Floating Spotlight Card (.person style) */}
            <div className="lg:col-span-5">
              <div className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base p-4 space-y-3.5 shadow-sm">
                <div ref={heroMediaBoxRef} className="relative aspect-[16/10] rounded-xl overflow-hidden bg-light-panel-dark">
                  {heroMediaMode === 'VIDEO' && !featuredCase?.file_id ? (
                    <video
                      ref={heroVideoRef}
                      src="/media/asa-showreel-preview.mp4"
                      poster="/media/portfolio/unusa-kinddaycare.jpg"
                      width={900}
                      height={563}
                      muted
                      loop
                      playsInline
                      autoPlay
                      preload="metadata"
                      aria-label="Cuplikan visual studio Asa Media Digital"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={
                        featuredCase?.file_id
                          ? driveImageUrl(featuredCase.file_id, 900)
                          : '/media/portfolio/unusa-kinddaycare.jpg'
                      }
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (featuredCase?.file_id && !img.dataset.triedFallback) {
                          img.dataset.triedFallback = '1';
                          img.src = driveImageFallbackUrl(featuredCase.file_id, 900);
                        } else {
                          img.src = SVG_FALLBACK_IMAGE;
                        }
                      }}
                      alt="Studi Kasus UNUSA KindDaycare oleh Asa Media Digital"
                      width={900}
                      height={563}
                      fetchPriority="high"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-light-panel-dark/95 text-white">
                    {heroMediaMode === 'VIDEO' && !featuredCase?.file_id
                      ? 'Showreel Preview · Siap Ganti Video Asli'
                      : 'Studi Kasus Nyata · UNUSA KindDaycare'}
                  </span>
                  {!featuredCase?.file_id && (
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                      {heroMediaMode === 'VIDEO' && (
                        <button
                          type="button"
                          aria-label={heroVideoPlaying ? 'Jeda video showreel' : 'Putar video showreel'}
                          onClick={() => setHeroVideoPlaying((v) => !v)}
                          className="min-w-[34px] min-h-[34px] rounded-full bg-light-panel-dark/90 text-white inline-flex items-center justify-center hover:bg-light-primary transition-colors"
                        >
                          {heroVideoPlaying ? (
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setHeroMediaMode((m) => (m === 'VIDEO' ? 'PHOTO' : 'VIDEO'))}
                        className="min-h-[34px] px-3 rounded-full bg-light-panel-dark/90 text-white text-[11px] font-semibold hover:bg-light-primary transition-colors"
                      >
                        {heroMediaMode === 'VIDEO' ? 'Lihat Foto' : 'Putar Showreel'}
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-light-primary dark:text-dark-primary font-semibold">
                      UNUSA KindDaycare, Moms &amp; Baby Spa
                    </p>
                    <h2 className="text-base font-semibold mt-0.5">
                      Logo + Filosofi, Stationery &amp; Feed Instagram
                    </h2>
                  </div>
                  {(
                    <button
                      type="button"
                      onClick={() => setSelectedPortfolio(featuredCase || VERIFIED_CLIENT_CASES[0])}
                      aria-label="Lihat detail UNUSA KindDaycare"
                      className="min-w-[40px] min-h-[40px] rounded-full bg-light-surface dark:bg-dark-surface border border-light-border-subtle dark:border-dark-border-subtle inline-flex items-center justify-center hover:bg-light-interactive dark:hover:bg-dark-interactive shrink-0"
                    >
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2B. Honest Infinite Ecosystem & Client Marquee */}
        <InfiniteEcosystemMarquee />

        {/* 3. Sticky 3-Folder Pillars (.folders) */}
        <section id="pilar" className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
                3 Pilar Layanan Inti
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                <MaskedSlideText>Tiga map kerja yang saling melengkapi</MaskedSlideText>
              </h2>
            </div>
            <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary max-w-md">
              Pilih mulai dari satu kebutuhan dulu atau gabungkan ketiganya dalam satu alur kerja yang tenang.
            </p>
          </div>

          <div className="kelana-folders-stack">
            {[
              {
                num: '01',
                tabLabel: 'Map 01 · Identitas',
                graphicVariant: 'branding' as const,
                icon: Palette,
                pillar: 'BRANDING_DESAIN' as ServicePillar,
                title: 'Brand Identity & Desain Kreatif',
                desc: 'Membangun wajah usaha yang langsung dikenali dan memberi rasa percaya sejak pandangan pertama.',
                items: ['Desain Logo + Filosofi', 'Brand Kit (Warna & Tipografi)', 'Stationery & Materi Promosi'],
                greeting: 'Halo Asa Media Digital, saya ingin mendiskusikan Pilar 01: Brand Identity & Desain Kreatif.'
              },
              {
                num: '02',
                tabLabel: 'Map 02 · Konten & Video',
                graphicVariant: 'content' as const,
                icon: Film,
                pillar: 'KELOLA_SOSMED_KONTEN' as ServicePillar,
                title: 'Kelola Sosmed & Produksi Konten',
                desc: 'Hadir konsisten di Instagram & TikTok tanpa menyita waktu pemilik usaha mengurus operasional.',
                items: ['Social Media Management', 'Kalender & Copywriting Konten', 'Shooting Konten & Editing Video'],
                greeting: 'Halo Asa Media Digital, saya ingin mendiskusikan Pilar 02: Kelola Sosmed & Produksi Konten Video.'
              },
              {
                num: '03',
                tabLabel: 'Map 03 · Web & GASLY',
                graphicVariant: 'webapp' as const,
                icon: Code2,
                pillar: 'WEB_APP_DIGITAL_SETUP' as ServicePillar,
                title: 'Website, WebApp & Setup Digital',
                badge: 'Kolaborasi GASLY',
                desc: 'Rumah digital cepat, rapi, dan siap menerima pelanggan maupun membantu operasional harian tim.',
                items: ['Landing Page AIDA+PAS & Website', 'WebApp Bisnis (Google Sheets)', 'Setup Lynk.id & Setup Live UMKM'],
                greeting: 'Halo Asa Media Digital, saya ingin mendiskusikan Pilar 03: Website, WebApp GASLY & Setup Digital.'
              }
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.num}
                  ref={(el) => {
                    folderCardRefs.current[idx] = el;
                  }}
                  style={{ '--folder-top': `${92 + idx * 24}px`, zIndex: idx + 1 } as React.CSSProperties}
                  className="kelana-folder-card"
                >
                  <div className="kelana-folder-tab bg-light-surface dark:bg-dark-surface border border-b-0 border-light-border-subtle dark:border-dark-border-subtle text-light-primary dark:text-dark-primary font-mono">
                    <span>{card.tabLabel}</span>
                    {card.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-sans font-semibold bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft">
                        {card.badge}
                      </span>
                    )}
                  </div>
                  <div className="asa-warm-shadow rounded-b-frame rounded-tr-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                    <div className="lg:col-span-7 space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="w-12 h-12 rounded-2xl bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft inline-flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="font-mono text-xs text-light-text-secondary dark:text-dark-text-secondary">
                          PILAR {card.num}
                        </span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{card.title}</h3>
                      <p className="text-sm sm:text-base text-light-text-secondary dark:text-dark-text-secondary leading-relaxed max-w-xl">
                        {card.desc}
                      </p>
                      <div className="pt-1 max-w-md">
                        <PillarEditorialGraphic variant={card.graphicVariant} />
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                      <ul className="space-y-2.5 p-4 rounded-card bg-light-base dark:bg-dark-base border border-light-border-subtle dark:border-dark-border-subtle">
                        {card.items.map((it) => (
                          <li key={it} className="flex items-center gap-2.5 text-sm font-medium">
                            <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() =>
                          triggerCtaPreset({
                            sourceLabel: `${card.tabLabel}`,
                            pillar: card.pillar,
                            greetingLine: card.greeting,
                            noteSeed: `Tertarik membahas ruang lingkup ${card.title}: ${card.items.join(', ')}.`
                          })
                        }
                        className="btn-asa asa-btn-tactile inline-flex items-center justify-between w-full min-h-[44px] pl-5 pr-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
                      >
                        <span>Diskusikan layanan ini</span>
                        <span className="arr w-8 h-8 rounded-full bg-white/20 dark:bg-black/15 inline-flex items-center justify-center">
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. PAS Scroll-Reveal Manifesto (.about / data-ink) */}
        <section id="tentang" ref={manifestoRef} className="max-w-5xl mx-auto py-4 sm:py-8 kelana-reveal">
          <div className="asa-dot-grid asa-warm-shadow rounded-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-7 sm:p-12 space-y-5">
            <p className="text-xs font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
              Kenapa Asa Media Digital Hadir
            </p>
            <p data-ink="true" className="text-2xl sm:text-4xl font-semibold leading-[1.24] tracking-tight">
              {PAS_MANIFESTO_WORDS.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className={`kelana-ink-word ${idx < inkLitCount ? 'is-lit' : ''}`}
                >
                  {word}
                </span>
              ))}
            </p>
            <p className="text-base sm:text-lg text-light-text-secondary dark:text-dark-text-secondary leading-relaxed max-w-3xl">
              Asa Media Digital hadir bukan untuk menambah daftar tugasmu, melainkan menjadi partner kreatif yang bekerja dengan{' '}
              <MarkerHighlight>alur jelas</MarkerHighlight>: mulai dari obrolan santai, brief terstruktur, produksi tepat waktu, hingga evaluasi yang jujur.
            </p>
          </div>
        </section>

        {/* 5. Portfolio Showcase & Visual Collage (Live GAS portfolio.list + Labeled Placeholders) */}
        <section id="portofolio" className="kelana-reveal max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
                Portofolio &amp; Studi Kasus
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                Karya UMKM &amp; Institusi Terpilih
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary max-w-sm">
                Menampilkan karya nyata klien Asa Media Digital (UNUSA KindDaycare, SemerbakTea, Sekolah SDM Indonesia, dan AQLC) yang tersinkron dengan Google Sheets.
              </p>
              <button
                type="button"
                onClick={() => void loadPortfolio(true, true)}
                disabled={portfolioRefreshing}
                aria-label="Muat ulang portofolio terbaru dari database"
                className="min-h-[40px] px-3.5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface hover:bg-light-interactive dark:hover:bg-dark-interactive text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 transition-colors shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${portfolioRefreshing ? 'animate-spin text-light-primary dark:text-dark-primary' : ''}`} aria-hidden="true" />
                <span>{portfolioRefreshing ? 'Menyegarkan...' : 'Segarkan'}</span>
              </button>
            </div>
          </div>

          {portfolioError && (
            <div className="rounded-card border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="text-red-800 dark:text-red-200">{portfolioError}</span>
              <button
                type="button"
                onClick={() => void loadPortfolio(true, true)}
                className="min-h-[36px] px-3.5 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {portfolioLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-4 space-y-3 animate-pulse"
                >
                  <div className="aspect-[16/10] rounded-xl bg-light-interactive dark:bg-dark-interactive" />
                  <div className="h-4 w-1/3 rounded bg-light-interactive dark:bg-dark-interactive" />
                  <div className="h-5 w-3/4 rounded bg-light-interactive dark:bg-dark-interactive" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {portfolioItems.map((item) => (
                <article
                  key={item.id}
                  className="group kelana-card-hover rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-light-panel-dark overflow-hidden">
                      <img
                        src={
                          item.file_id
                            ? driveImageUrl(item.file_id, 800)
                            : PLACEHOLDER_STOCK_MEDIA.portfolioBranding
                        }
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
                        width={800}
                        height={500}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover kelana-media-zoom"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-light-surface/90 text-light-text-primary">
                        {SERVICE_PILLAR_LABELS[item.category] || item.category}
                      </span>
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-xs font-mono font-semibold text-light-primary dark:text-dark-primary">
                        {item.client_name}
                      </p>
                      <h3 className="text-lg font-bold leading-snug">{item.title}</h3>
                      <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary line-clamp-3">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => setSelectedPortfolio(item)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-light-primary dark:text-dark-primary hover:underline"
                    >
                      <span>Lihat Detail Studi Kasus</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}

              {/* Verified Real Client Portfolio Cards (UNUSA, SemerbakTea, Sekolah SDM, AQLC) */}
              {VERIFIED_CLIENT_CASES.filter(
                (vc) => !portfolioItems.some((pi) => pi.client_name.toLowerCase().includes(vc.client_name.split(' ')[0].toLowerCase()))
              ).map((vc, vIdx) => (
                <article
                  key={vc.id}
                  style={{ '--stagger-i': vIdx } as React.CSSProperties}
                  className="asa-stagger-item asa-warm-shadow group kelana-card-hover rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-light-panel-dark overflow-hidden">
                      {vc.localImage ? (
                        <img
                          src={vc.localImage}
                          alt={`${vc.client_name} - ${vc.title}`}
                          width={800}
                          height={500}
                          loading="lazy"
                          decoding="async"
                          className={`w-full h-full object-cover kelana-media-zoom ${vc.imagePosition === 'top' ? 'object-top' : 'object-center'}`}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-light-panel-dark to-[#1D3B66] text-white">
                          <span className="font-mono text-xs uppercase tracking-[0.2em] text-dark-primary">Klien Aktif</span>
                          <span className="text-2xl font-bold tracking-tight mt-1">{vc.client_name}</span>
                          <span className="text-[11px] text-slate-300 mt-1">Aset Visual Segera Diunggah</span>
                        </div>
                      )}
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-light-surface/95 text-light-text-primary">
                        {SERVICE_PILLAR_LABELS[vc.category] || vc.category}
                      </span>
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-xs font-mono font-semibold text-light-primary dark:text-dark-primary">
                        {vc.client_name}
                      </p>
                      <h3 className="text-lg font-bold leading-snug">{vc.title}</h3>
                      <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary line-clamp-3">
                        {vc.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => setSelectedPortfolio(vc)}
                      className="asa-icon-react inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-light-primary dark:text-dark-primary hover:underline"
                    >
                      <span>Lihat Detail Studi Kasus</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 6. Dark Navy Panel Services Accordion (.services) */}
        <section className="max-w-7xl mx-auto">
          <div className="dark-panel asa-grain-surface asa-warm-shadow rounded-frame bg-light-panel-dark dark:bg-dark-panel-dark text-light-on-panel-dark p-6 sm:p-10 lg:p-14 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-dark-primary font-semibold">
                  Detail Ruang Lingkup Jasa
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                  Semua layanan inti dalam satu tempat
                </h2>
              </div>
              <p className="text-sm text-slate-300 max-w-md">
                Klik tiap layanan untuk melihat ruang lingkupnya dan langsung jadwalkan diskusi tanpa komitmen awal.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-t border-b border-white/10">
              {SERVICE_ACCORDION.map((srv) => {
                const isOpen = openServiceId === srv.id;
                return (
                  <div key={srv.id} className="py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenServiceId(isOpen ? '' : srv.id)}
                      className="w-full min-h-[48px] flex items-center justify-between gap-4 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <span className={`font-mono text-xs font-bold transition-colors ${isOpen ? 'text-[#C8F135]' : 'text-dark-primary'}`}>{srv.code}</span>
                        <span className="text-lg sm:text-xl font-semibold">{srv.title}</span>
                      </div>
                      <ChevronDown data-open={isOpen ? 'true' : 'false'} className="kelana-accordion-chevron w-5 h-5 text-dark-primary shrink-0" />
                    </button>
                    <div className="kelana-accordion-body" data-open={isOpen ? 'true' : 'false'}>
                      <div className="kelana-accordion-inner">
                        <div className="pt-3 pb-1 pl-9 pr-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                          <div className="max-w-2xl">
                            <p className="text-sm text-slate-300 leading-relaxed">{srv.summary}</p>
                            <ServiceScopeMiniCard serviceId={srv.id} />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              triggerCtaPreset({
                                sourceLabel: `Ruang Lingkup ${srv.code}`,
                                pillar: srv.pillar,
                                greetingLine: `Halo Asa Media Digital, saya ingin bertanya detail layanan ${srv.title}.`,
                                noteSeed: `Fokus kebutuhan pada ${srv.title} (${srv.summary})`
                              })
                            }
                            className="btn-asa asa-btn-tactile min-h-[40px] px-4 rounded-full bg-dark-primary text-dark-on-primary text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                          >
                            <span>Diskusikan Layanan Ini</span>
                            <ArrowUpRight className="w-3.5 h-3.5 arr" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Section Pricing / Estimasi Paket (2 Mode Toggle) */}
        <section id="paket" className="kelana-reveal max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
                Transparansi Estimasi Biaya
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                Estimasi Paket Layanan
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Mode paket layanan"
              className="inline-flex flex-wrap p-1.5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface self-start gap-1"
            >
              {(
                [
                  { id: 'UMKM', label: 'Paket UMKM' },
                  { id: 'BISNIS', label: 'Bisnis & Marketplace' },
                  { id: 'DIGITAL', label: 'Video & WebApp' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={billingMode === tab.id}
                  onClick={() => setBillingMode(tab.id)}
                  className={`min-h-[40px] px-4 sm:px-5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                    billingMode === tab.id
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div key={billingMode} className="grid grid-cols-1 md:grid-cols-3 gap-5 kelana-fade-swap">
            {PRICING_PLANS[billingMode].map((plan, pIdx) => (
              <article
                key={plan.name}
                style={{ '--stagger-i': pIdx } as React.CSSProperties}
                className={`asa-stagger-item kelana-card-hover rounded-frame p-6 sm:p-7 border flex flex-col justify-between gap-6 ${
                  plan.highlight
                    ? 'asa-grain-surface bg-light-panel-dark dark:bg-dark-panel-dark text-light-on-panel-dark border-light-panel-dark dark:border-dark-primary/40 shadow-xl'
                    : 'asa-warm-shadow bg-light-surface dark:bg-dark-surface border-light-border-subtle dark:border-dark-border-subtle'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        plan.highlight
                          ? 'bg-[#C8F135] text-[#0F172A]'
                          : 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                      }`}
                    >
                      {plan.subtitle}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-3xl font-bold tracking-tight">{plan.price}</span>
                      <span className={`text-xs ${plan.highlight ? 'text-slate-300' : 'text-light-text-secondary dark:text-dark-text-secondary'}`}>
                        {plan.unit}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 pt-3 border-t border-current/10">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            plan.highlight ? 'text-dark-primary' : 'text-light-primary dark:text-dark-primary'
                          }`}
                        />
                        <span className={plan.highlight ? 'text-slate-200' : ''}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    triggerCtaPreset({
                      sourceLabel: `Paket ${billingMode === 'UMKM' ? 'UMKM' : billingMode === 'BISNIS' ? 'Bisnis' : 'Video & WebApp'} · ${plan.name}`,
                      pillar: plan.pillar,
                      packageName: `${plan.name} (${plan.price} ${plan.unit})`,
                      greetingLine: `Halo Asa Media Digital, saya tertarik memilih ${plan.name} untuk usaha kami.`,
                      noteSeed: `Mohon bantu diskusi penyesuaian ruang lingkup untuk ${plan.name} (${plan.price} ${plan.unit}).`
                    })
                  }
                  className={`btn-asa asa-btn-tactile asa-icon-react w-full min-h-[46px] px-5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                    plan.highlight
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  }`}
                >
                  <span>Pilih &amp; Konsultasikan</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>

          <p className="text-xs text-center text-light-text-secondary dark:text-dark-text-secondary">
            Catatan Transparansi: Seluruh nominal di atas adalah estimasi awal yang{' '}
            <RiseSquiggleText>fleksibel</RiseSquiggleText>{' '}
            dan dapat disesuaikan dengan kebutuhan serta skala UMKM saat konsultasi gratis.
          </p>
        </section>

        {/* 8. 4-Step Process Timeline (.steps) */}
        <section id="alur" className="kelana-reveal max-w-7xl mx-auto space-y-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
              Cara Kami Bekerja
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
              <MaskedSlideText>Empat langkah sederhana dari obrolan hingga tayang</MaskedSlideText>
            </h2>
          </div>

          <WorkflowTrackGraphic />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { no: '01', title: 'Ngobrol Santai', desc: 'Ceritakan kondisi usahamu lewat WhatsApp atau form. Tanpa istilah rumit, tanpa paksaan langsung deal.' },
              { no: '02', title: 'Rencana & Brief', desc: 'Kami susun ruang lingkup, estimasi waktu, dan daftar deliverables agar ekspektasi jelas sejak awal.' },
              { no: '03', title: 'Produksi & Review', desc: 'Tim mengerjakan desain, konten, video, atau WebApp dengan progres terpantau dan ruang revisi terarah.' },
              { no: '04', title: 'Tayang Rapi & Evaluasi', desc: 'Aset siap pakai diserahkan rapi lewat Google Drive dan dievaluasi bersama untuk langkah berikutnya.' }
            ].map((s, sIdx) => (
              <div
                key={s.no}
                style={{ '--stagger-i': sIdx } as React.CSSProperties}
                className="asa-stagger-item asa-warm-shadow kelana-card-hover rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-6 space-y-3"
              >
                <span className="font-mono text-sm font-bold text-light-primary dark:text-dark-primary">{s.no}</span>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Factual Asa Media Process Counter Strip (Zero Fake Metrics) */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-2">
            {[
              { target: 3, suffix: ' Pilar', label: 'Branding, Konten & WebApp' },
              { target: 4, suffix: ' Langkah', label: 'Alur dari Obrolan ke Tayang' },
              { target: 5, suffix: ' Tahap', label: 'Pelacakan Revisi Terstruktur' }
            ].map((stat, idx) => (
              <div
                key={stat.label}
                style={{ '--stagger-i': idx } as React.CSSProperties}
                className="asa-stagger-item rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-4 sm:p-5 text-center"
              >
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-light-primary dark:text-dark-primary">
                  <CountUpNumber target={stat.target} suffix={stat.suffix} />
                </p>
                <p className="text-[11px] sm:text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Core Values ASA (Tim inti disembunyikan sementara sesuai penyesuaian) */}
        <section id="nilai" className="kelana-reveal max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
                Empowering Digital Growth · Creating Kindness Forever
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                <MaskedSlideText>Tiga nilai inti di balik setiap karya</MaskedSlideText>
              </h2>
            </div>
            <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary max-w-md">
              Menggabungkan inovasi digital dan strategi pemasaran konvensional yang berpihak pada pertumbuhan UMKM.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                code: 'A',
                title: 'Agile',
                subtitle: 'Kelincahan dalam berpikir dan bertindak',
                traits: ['Kecepatan (Fast)', 'Kesesuaian (Adaptif)', 'Keluwesan (Fleksibel)']
              },
              {
                code: 'S',
                title: 'Synergy',
                subtitle: 'Keseimbangan harmonis untuk hasil optimal',
                traits: ['Kepercayaan (Trust)', 'Keterbukaan (Transparansi)', 'Keterpaduan (Kohesif)']
              },
              {
                code: 'A',
                title: 'Achieve',
                subtitle: 'Stamina tinggi dalam meraih prestasi bersama klien',
                traits: ['Kegairahan (Antusias)', 'Ketahanan (Resilience)', 'Konsisten (Istiqomah)']
              }
            ].map((val, idx) => (
              <div
                key={val.title}
                style={{ '--stagger-i': idx } as React.CSSProperties}
                className="asa-stagger-item asa-dot-grid asa-warm-shadow kelana-card-hover rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-6 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-mono text-lg font-bold inline-flex items-center justify-center">
                    {val.code}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold tracking-tight">{val.title}</h3>
                    <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{val.subtitle}</p>
                  </div>
                </div>
                <ul className="space-y-2 pt-3 border-t border-light-border-subtle dark:border-dark-border-subtle">
                  {val.traits.map((tr) => (
                    <li key={tr} className="flex items-center gap-2 text-sm font-medium">
                      <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                      <span>{tr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 10. Cerita Klien & Wawasan UMKM (Honest Slot, Zero Fake Quotes/Stars) */}
        <section id="cerita" className="kelana-reveal max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft">
                <Layers className="w-3.5 h-3.5" /> Sorotan Klien Pembuka
              </span>
              <h3 className="text-2xl font-bold">UNUSA KindDaycare</h3>
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                Cakupan nyata yang dikerjakan meliputi perancangan identitas logo &amp; filosofi, materi stationery cetak, serta sistem template konten Instagram yang hangat bagi orang tua.
              </p>
            </div>
            <div className="rounded-xl border border-dashed border-light-border-subtle dark:border-dark-border-subtle p-4 text-xs text-light-text-secondary dark:text-dark-text-secondary">
              [Slot Testimoni Resmi Klien: Menunggu kutipan tertulis langsung dari pihak UNUSA KindDaycare agar 100% autentik tanpa kutipan fiktif.]
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { tag: 'Branding', title: 'Kenapa logo yang rapi membantu UMKM lebih cepat dipercaya?' },
              { tag: 'Konten Video', title: 'Format video 30 detik yang cocok untuk promosi produk harian' },
              { tag: 'Digital Setup', title: 'Memaksimalkan bio Instagram + Lynk.id + Landing Page AIDA' }
            ].map((art) => (
              <article
                key={art.title}
                className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
                    Wawasan · {art.tag}
                  </span>
                  <h3 className="text-base font-bold leading-snug">{art.title}</h3>
                </div>
                <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
                  Catatan Edukasi UMKM · Asa Media
                </span>
              </article>
            ))}
          </div>
        </section>

        {/* 11. Sticky-Left FAQ Accordion (.faq) */}
        <section id="faq" className="kelana-reveal max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
            <p className="text-xs font-mono uppercase tracking-wider text-light-primary dark:text-dark-primary font-semibold">
              FAQ
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight dot">
              Pertanyaan yang sering ditanyakan
            </h2>
            <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
              Masih ada hal spesifik yang ingin ditanyakan? Langsung pilih topik WhatsApp di bawah.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-card border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface px-5 py-4"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full min-h-[42px] flex items-center justify-between gap-4 text-left font-semibold text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown data-open={isOpen ? 'true' : 'false'} className="kelana-accordion-chevron w-5 h-5 shrink-0" />
                  </button>
                  <div className="kelana-accordion-body" data-open={isOpen ? 'true' : 'false'}>
                    <div className="kelana-accordion-inner">
                      <p className="pt-3 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed border-t border-light-border-subtle dark:border-dark-border-subtle mt-3">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 12. Contact Panel + Quick-Topic WA Chips & Consultation Form */}
        <section id="kontak" className="kelana-reveal max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Dark Panel with Quick-Topic WhatsApp Chips */}
            <div className="lg:col-span-5 dark-panel asa-grain-surface asa-warm-shadow rounded-frame bg-light-panel-dark dark:bg-dark-panel-dark text-light-on-panel-dark p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#C8F135] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#C8F135]" aria-hidden="true" />
                  <span>Mulai dari Obrolan Santai</span>
                </p>
                <h2 className="text-3xl font-bold tracking-tight dot">
                  Ceritakan kebutuhan bisnismu sekarang
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Belum yakin harus mulai dari mana? Klik salah satu topik di bawah untuk mengisi form otomatis dan meninjau draf pesan WhatsApp sebelum dikirim.
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {QUICK_WA_CHIPS.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() =>
                        triggerCtaPreset({
                          sourceLabel: `Topik Cepat · ${chip.label}`,
                          pillar: chip.pillar,
                          greetingLine: chip.greeting,
                          noteSeed: chip.note
                        })
                      }
                      className="asa-btn-tactile min-h-[40px] px-3.5 py-2 rounded-full border border-white/15 bg-white/5 hover:bg-dark-primary hover:text-dark-on-primary text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{chip.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-white/10 space-y-2 text-xs text-slate-300">
                <p className="font-mono text-dark-primary">WhatsApp: +62 858-6502-7189</p>
                <p>Email: asamedia.id@gmail.com</p>
                <p>Alamat: Wage, Taman, Kab. Sidoarjo 61257</p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href="https://www.instagram.com/asamediaa.id"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <Instagram className="w-4 h-4" aria-hidden="true" /> @asamediaa.id
                  </a>
                  <a
                    href="https://asamedia.pages.dev"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono hover:text-white underline underline-offset-2"
                  >
                    asamedia.pages.dev
                  </a>
                </div>
              </div>
            </div>

            {/* Right Consultation Form (GAS leads.create) */}
            <div className={`lg:col-span-7 rounded-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-7 sm:p-9 transition-colors ${formHighlight ? 'asa-form-highlight' : ''}`}>
              {submittedOk ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-status-deal text-on-status-deal flex items-center justify-center">
                    <Check className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-bold">Terima kasih, {contactName}!</h3>
                  <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary max-w-md">
                    Detail kebutuhan <strong>{businessName}</strong> sudah masuk ke sistem Asa Media Digital. Kamu juga bisa langsung lanjut ngobrol di WhatsApp sekarang.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <a
                      href={waContinueUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-asa min-h-[46px] px-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Lanjut Chat WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedOk(false);
                        setBusinessName('');
                        setContactName('');
                        setWhatsappNumber('');
                        setInstagramHandle('');
                        setPainPoint('');
                      }}
                      className="min-h-[46px] px-5 rounded-full border border-light-border-subtle dark:border-dark-border-subtle text-sm font-semibold"
                    >
                      Kirim Form Lain
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <h3 className="text-xl font-bold">Form Konsultasi Singkat</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="lead-business" className="block text-xs font-semibold mb-1.5 text-light-text-secondary dark:text-dark-text-secondary">
                        Nama Bisnis / Institusi *
                      </label>
                      <input
                        id="lead-business"
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Contoh: Kopi Pagi / UNUSA KindDaycare"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="lead-contact" className="block text-xs font-semibold mb-1.5 text-light-text-secondary dark:text-dark-text-secondary">
                        Nama Kamu *
                      </label>
                      <input
                        id="lead-contact"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Nama panggilan / PIC"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="lead-wa" className="block text-xs font-semibold mb-1.5 text-light-text-secondary dark:text-dark-text-secondary">
                        Nomor WhatsApp Aktif *
                      </label>
                      <input
                        id="lead-wa"
                        type="tel"
                        required
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="lead-ig" className="block text-xs font-semibold mb-1.5 text-light-text-secondary dark:text-dark-text-secondary">
                        Akun Instagram (Opsional)
                      </label>
                      <input
                        id="lead-ig"
                        type="text"
                        value={instagramHandle}
                        onChange={(e) => setInstagramHandle(e.target.value)}
                        placeholder="@namausaha"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lead-service" className="block text-xs font-semibold mb-1.5 text-light-text-secondary dark:text-dark-text-secondary">
                      Layanan yang Diminati *
                    </label>
                    <select
                      id="lead-service"
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value as ServicePillar)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
                    >
                      {(Object.keys(SERVICE_PILLAR_LABELS) as ServicePillar[]).map((key) => (
                        <option key={key} value={key}>
                          {SERVICE_PILLAR_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="lead-pain" className="block text-xs font-semibold mb-1.5 text-light-text-secondary dark:text-dark-text-secondary">
                      Ceritakan Singkat Kebutuhan atau Kendalamu *
                    </label>
                    <textarea
                      id="lead-pain"
                      required
                      rows={3}
                      value={painPoint}
                      onChange={(e) => setPainPoint(e.target.value)}
                      placeholder="Contoh: Ingin merapikan feed Instagram dan butuh 4 video Reels per bulan..."
                      className="w-full p-3.5 rounded-xl border border-light-border-subtle dark:border-dark-border-subtle bg-light-base dark:bg-dark-base text-base sm:text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-asa w-full min-h-[48px] px-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{submitting ? 'Mengirim...' : 'Kirim & Jadwalkan Obrolan'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* 13. Framed Editorial Footer */}
      <footer className="px-3 sm:px-6 pb-8 pt-6">
        <div className="asa-ambient-mesh asa-grain-surface asa-warm-shadow max-w-7xl mx-auto rounded-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-7 sm:p-10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
          <div>
            <p className="text-4xl sm:text-6xl font-bold tracking-tight dot">
              <LetterWaveText text="asa media" />
            </p>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-2">
              Asa Media Digital · Empowering Digital Growth · Wage, Taman, Sidoarjo 61257
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <a href="https://asamedia.pages.dev" target="_blank" rel="noreferrer" className="font-mono hover:underline">
              asamedia.pages.dev
            </a>
            <a href="mailto:asamedia.id@gmail.com" className="hover:underline">
              asamedia.id@gmail.com
            </a>
            <a href="https://www.instagram.com/asamediaa.id" target="_blank" rel="noreferrer" className="hover:underline">
              @asamediaa.id
            </a>
            <a href={`https://wa.me/${WHATSAPP_ADMIN}`} target="_blank" rel="noreferrer" className="hover:underline">
              WhatsApp
            </a>
            <button type="button" onClick={() => onNavigate('/app/login')} className="text-light-primary dark:text-dark-primary hover:underline">
              Login Tim
            </button>
          </div>
        </div>
      </footer>

      {/* Portfolio Detail Modal */}
      {selectedPortfolio && (
        <div
          role="dialog"
          aria-modal="true"
          className="asa-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedPortfolio(null);
          }}
        >
          <div data-lenis-prevent className="asa-modal-panel w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-frame border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono font-semibold text-light-primary dark:text-dark-primary">
                  {selectedPortfolio.client_name} · {SERVICE_PILLAR_LABELS[selectedPortfolio.category]}
                </p>
                <h3 className="text-2xl font-bold mt-1">{selectedPortfolio.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Tutup detail studi kasus"
                onClick={() => setSelectedPortfolio(null)}
                className="min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center hover:bg-light-interactive dark:hover:bg-dark-interactive"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="asa-dot-grid aspect-[16/10] rounded-xl overflow-hidden bg-light-panel-dark border border-light-border-subtle dark:border-dark-border-subtle">
                <img
                  src={
                    selectedPortfolio.file_id
                      ? driveImageUrl(selectedPortfolio.file_id, 1000)
                      : selectedPortfolio.galleryImages?.[modalGalleryIdx]?.src ||
                        selectedPortfolio.localImage ||
                        '/media/portfolio/unusa-kinddaycare.jpg'
                  }
                  onError={(e) => {
                    e.currentTarget.src = SVG_FALLBACK_IMAGE;
                  }}
                  alt={selectedPortfolio.title}
                  width={1000}
                  height={625}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full ${selectedPortfolio.imagePosition === 'top' ? 'object-contain bg-[#141413]' : 'object-cover'}`}
                />
              </div>
              {selectedPortfolio.galleryImages && selectedPortfolio.galleryImages.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  {selectedPortfolio.galleryImages.map((g, gIdx) => (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => setModalGalleryIdx(gIdx)}
                      className={`min-h-[34px] px-3 rounded-full text-xs font-semibold transition-colors ${
                        modalGalleryIdx === gIdx
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-base dark:bg-dark-base border border-light-border-subtle dark:border-dark-border-subtle hover:bg-light-interactive dark:hover:bg-dark-interactive'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-light-base dark:bg-dark-base p-4 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">
                  Tantangan
                </p>
                <p>{selectedPortfolio.challenge || selectedPortfolio.summary}</p>
              </div>
              <div className="rounded-xl bg-light-base dark:bg-dark-base p-4 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">
                  Solusi Asa Media
                </p>
                <p>{selectedPortfolio.solution || '-'}</p>
              </div>
            </div>

            {selectedPortfolio.deliverables && (
              <div className="text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary mb-1.5">
                  Deliverables
                </p>
                <p>{selectedPortfolio.deliverables}</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  const cat = selectedPortfolio.category;
                  const title = selectedPortfolio.title;
                  const client = selectedPortfolio.client_name;
                  setSelectedPortfolio(null);
                  triggerCtaPreset({
                    sourceLabel: `Studi Kasus · ${client}`,
                    pillar: cat,
                    packageName: `Referensi Proyek: ${title}`,
                    greetingLine: `Halo Asa Media Digital, saya melihat studi kasus "${title}" (${client}) dan tertarik membuat proyek serupa.`,
                    noteSeed: `Tertarik dengan pendekatan visual dan hasil kerja seperti "${title}" untuk usaha kami.`
                  });
                }}
                className="btn-asa asa-btn-tactile min-h-[44px] px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>Diskusikan Proyek Serupa</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive WhatsApp Message Preview & Confirmation Modal */}
      <WhatsAppPreviewModal
        open={waModalOpen}
        preset={activeCtaPreset}
        contactName={contactName}
        businessName={businessName}
        serviceInterest={serviceInterest}
        painPoint={painPoint}
        onContactNameChange={setContactName}
        onBusinessNameChange={setBusinessName}
        onClose={() => setWaModalOpen(false)}
        onEditFullForm={handleEditFullForm}
      />
    </div>
  );
}
