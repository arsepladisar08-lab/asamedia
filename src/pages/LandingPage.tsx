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
    <div className="asa-kelana-page min-h-screen">
      <div ref={progressRef} className="kelana-scroll-progress" aria-hidden="true" />

      {/* 1. Floating Sticky Navbar (Kelana Warm Ivory Pill + Vivid Acid Lime CTA) */}
      <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3">
        <div
          className={`max-w-7xl mx-auto rounded-full border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6]/92 dark:bg-[#151D2B]/92 backdrop-blur-md px-4 sm:px-6 h-16 flex items-center justify-between gap-3 transition-all duration-300 ${
            isScrolled ? 'shadow-xl border-[#102B5C]/30 dark:border-[#D7F25C]/30' : 'shadow-sm'
          }`}
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#hero');
            }}
            className="text-xl sm:text-2xl font-bold tracking-tight text-[#102B5C] dark:text-[#F5F2EA]"
          >
            <LetterWaveText text="asa media" />
            <span className="text-[#1D63B8] dark:text-[#D7F25C]">.</span>
          </a>

          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3C4658] dark:text-[#C5CCDA]">
            <a href="#pilar" onClick={(e) => { e.preventDefault(); scrollToSection('#pilar'); }} className="asa-link-underline hover:text-[#102B5C] dark:hover:text-[#D7F25C] transition-colors">Layanan</a>
            <a href="#portofolio" onClick={(e) => { e.preventDefault(); scrollToSection('#portofolio'); }} className="asa-link-underline hover:text-[#102B5C] dark:hover:text-[#D7F25C] transition-colors">Portofolio</a>
            <a href="#paket" onClick={(e) => { e.preventDefault(); scrollToSection('#paket'); }} className="asa-link-underline hover:text-[#102B5C] dark:hover:text-[#D7F25C] transition-colors">Paket</a>
            <a href="#alur" onClick={(e) => { e.preventDefault(); scrollToSection('#alur'); }} className="asa-link-underline hover:text-[#102B5C] dark:hover:text-[#D7F25C] transition-colors">Alur</a>
            <a href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection('#faq'); }} className="asa-link-underline hover:text-[#102B5C] dark:hover:text-[#D7F25C] transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti mode terang atau gelap"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full border border-[#102B5C]/15 dark:border-white/15 hover:bg-[#102B5C]/10 dark:hover:bg-white/10 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/app/login')}
              className="hidden sm:inline-flex min-h-[40px] items-center px-3.5 rounded-full text-xs font-semibold border border-[#102B5C]/20 dark:border-white/15 hover:bg-[#102B5C]/10 dark:hover:bg-white/10 transition-colors"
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
              className="hidden sm:inline-flex asa-kbtn min-h-[42px] pl-4 pr-1.5 text-sm"
            >
              <span>Konsultasi Gratis</span>
              <span className="k-arr w-8 h-8">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full border border-[#102B5C]/15 dark:border-white/15"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 max-w-7xl mx-auto rounded-card border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] p-4 shadow-xl space-y-2">
            {['#pilar:Layanan', '#portofolio:Portofolio', '#paket:Paket', '#alur:Alur Kerja', '#faq:FAQ', '#kontak:Kontak'].map((entry) => {
              const [href, label] = entry.split(':');
              return (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-[#102B5C]/10 dark:hover:bg-white/10"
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
              className="w-full min-h-[42px] mt-2 rounded-full border border-[#102B5C]/20 dark:border-white/15 text-sm font-semibold"
            >
              Masuk Portal Tim
            </button>
          </div>
        )}
      </header>

      <main className="px-3 sm:px-6 space-y-12 sm:space-y-20 py-5 sm:py-8">
        {/* 2. Kelana Full-Bleed Dark Cobalt Hero Frame (.asa-hero-frame) + Crosshair Marks + Floating Cream Spotlight Card */}
        <section id="hero" className="max-w-7xl mx-auto">
          <div className="asa-hero-frame shadow-2xl p-6 sm:p-10 lg:p-14">
            <img
              src="/media/portfolio/unusa-kinddaycare.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity scale-105 pointer-events-none"
            />
            <div className="asa-hero-shade" aria-hidden="true" />
            <div className="asa-hero-grain" aria-hidden="true" />

            <div className="relative z-10 flex flex-col justify-between gap-8 lg:gap-10">
              {/* Top Brand Row & Eyebrow */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-5">
                <div>
                  <p className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.16em] text-[#D7F25C]">
                    <span className="w-2 h-2 rounded-full bg-[#D7F25C]" aria-hidden="true" />
                    <span>Partner Kreatif UMKM &amp; Institusi · @asamediaa.id</span>
                  </p>
                  <p className="text-[44px] sm:text-7xl lg:text-[92px] font-bold leading-[0.88] tracking-[-0.055em] text-[#F5F2EA] mt-2 select-none">
                    asa media<span className="text-[#D7F25C]">.</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-mono text-[#F5F2EA]/80">
                  <span className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15">Sidoarjo &amp; Surabaya</span>
                  <span className="px-3 py-1.5 rounded-full bg-[#D7F25C]/15 border border-[#D7F25C]/40 text-[#D7F25C] font-semibold">
                    Empowering Digital Growth
                  </span>
                </div>
              </div>

              {/* Kelana Crosshair Registration Marks */}
              <div className="asa-hero-marks" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </div>

              {/* Hero Bottom Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
                <div className="lg:col-span-7 space-y-5">
                  <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.04] tracking-[-0.04em] text-[#F5F2EA]">
                    Tumbuh rapi di era digital tanpa membuatmu kewalahan<span className="text-[#D7F25C]">.</span>
                  </h1>

                  <p className="text-sm sm:text-base font-medium text-[#F5F2EA]/90">
                    Fokus kami membantu UMKM di bidang{' '}
                    <TypewriterPhrase
                      phrases={['Brand Identity', 'Konten Sosmed', 'Video Reels', 'WebApp GASLY']}
                      className="font-bold text-[#D7F25C]"
                    />
                  </p>

                  <p className="text-sm sm:text-base text-[#E2E8F0]/85 max-w-xl leading-relaxed">
                    Produk dan layananmu sudah bagus, saatnya tampilan digitalmu ikut bercerita. Kami membantu UMKM merapikan identitas brand, konten media sosial, video, hingga website dan WebApp dalam satu alur kerja yang tenang.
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
                      className="asa-kbtn asa-kbtn--light min-h-[50px] pl-6 pr-2 text-sm"
                    >
                      <span>Mulai Cerita Bisnismu</span>
                      <span className="k-arr w-9 h-9">
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </button>
                    <a
                      href="#portofolio"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('#portofolio');
                      }}
                      className="inline-flex items-center gap-2 min-h-[50px] px-5 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-[#F5F2EA] text-sm font-semibold transition-colors"
                    >
                      <span>Lihat Karya Nyata</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Floating Warm Ivory Spotlight Card (.person style) */}
                <div className="lg:col-span-5">
                  <div className="rounded-[22px] bg-[#FFFCF6] text-[#141923] p-4 space-y-3.5 shadow-2xl border border-white/40">
                    <div ref={heroMediaBoxRef} className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#102B5C]">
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
                          {...({ fetchpriority: 'high' } as Record<string, string>)}
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#102B5C]/95 text-[#D7F25C]">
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
                              className="min-w-[34px] min-h-[34px] rounded-full bg-[#102B5C]/90 text-[#F5F2EA] inline-flex items-center justify-center hover:bg-[#D7F25C] hover:text-[#141923] transition-colors"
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
                            className="min-h-[34px] px-3 rounded-full bg-[#102B5C]/90 text-[#F5F2EA] text-[11px] font-semibold hover:bg-[#D7F25C] hover:text-[#141923] transition-colors"
                          >
                            {heroMediaMode === 'VIDEO' ? 'Lihat Foto' : 'Putar Showreel'}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-mono text-[#102B5C] font-bold">
                          UNUSA KindDaycare, Moms &amp; Baby Spa
                        </p>
                        <h2 className="text-base font-bold text-[#141923] mt-0.5">
                          Logo + Filosofi, Stationery &amp; Feed Instagram
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedPortfolio(featuredCase || VERIFIED_CLIENT_CASES[0])}
                        aria-label="Lihat detail UNUSA KindDaycare"
                        className="min-w-[40px] min-h-[40px] rounded-full bg-[#102B5C] text-[#D7F25C] inline-flex items-center justify-center hover:bg-[#D7F25C] hover:text-[#141923] transition-colors shrink-0"
                      >
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2B. Honest Infinite Ecosystem & Client Marquee (Vivid Cobalt + Lime Ribbon) */}
        <InfiniteEcosystemMarquee />

        {/* 3. Sticky 3-Folder Pillars (Kelana Multi-Tone: Deep Cobalt / Acid Lime / Soft Sky) */}
        <section id="pilar" className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] font-bold">
                3 Pilar Layanan Inti
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                <MaskedSlideText>Tiga map kerja yang saling melengkapi</MaskedSlideText>
              </h2>
            </div>
            <p className="text-sm text-[#4A5568] dark:text-[#CBD5E1] max-w-md">
              Pilih mulai dari satu kebutuhan dulu atau gabungkan ketiganya dalam satu alur kerja yang tenang.
            </p>
          </div>

          <div className="kelana-folders-stack">
            {[
              {
                num: '01',
                toneClass: 'tone-1',
                isDarkPlate: true,
                btnClass: 'asa-kbtn asa-kbtn--light',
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
                toneClass: 'tone-2',
                isDarkPlate: false,
                btnClass: 'asa-kbtn',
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
                toneClass: 'tone-3',
                isDarkPlate: false,
                btnClass: 'asa-kbtn',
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
                  style={{ '--folder-top': `${88 + idx * 24}px`, zIndex: idx + 1 } as React.CSSProperties}
                  className={`kelana-folder-card asa-kfolder ${card.toneClass}`}
                >
                  <div className="asa-kfolder-tab font-mono">
                    <span>{card.tabLabel}</span>
                    {card.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-sans font-bold bg-[#102B5C] text-[#D7F25C]">
                        {card.badge}
                      </span>
                    )}
                  </div>
                  <div className="asa-kfolder-body p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                    <div className="lg:col-span-7 space-y-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-12 h-12 rounded-2xl inline-flex items-center justify-center ${
                            card.isDarkPlate
                              ? 'bg-[#D7F25C] text-[#141923]'
                              : 'bg-[#102B5C] text-[#D7F25C]'
                          }`}
                        >
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs font-bold uppercase tracking-wider opacity-80">
                          PILAR {card.num}
                        </span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{card.title}</h3>
                      <p className="text-sm sm:text-base opacity-85 leading-relaxed max-w-xl">
                        {card.desc}
                      </p>
                      <div className="pt-1 max-w-md">
                        <PillarEditorialGraphic variant={card.graphicVariant} />
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                      <ul
                        className={`space-y-2.5 p-4 rounded-2xl border ${
                          card.isDarkPlate
                            ? 'bg-white/10 border-white/15'
                            : 'bg-[#FFFCF6]/80 dark:bg-black/20 border-black/10 dark:border-white/15'
                        }`}
                      >
                        {card.items.map((it) => (
                          <li key={it} className="flex items-center gap-2.5 text-sm font-semibold">
                            <Check
                              className={`w-4 h-4 shrink-0 ${
                                card.isDarkPlate ? 'text-[#D7F25C]' : 'text-[#102B5C] dark:text-[#D7F25C]'
                              }`}
                              aria-hidden="true"
                            />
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
                        className={`${card.btnClass} justify-between w-full min-h-[48px] pl-5 pr-2 text-sm`}
                      >
                        <span>Diskusikan layanan ini</span>
                        <span className="k-arr w-8 h-8">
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
          <div className="asa-dot-grid asa-warm-shadow rounded-frame border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] p-7 sm:p-12 space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#102B5C] dark:bg-[#D7F25C]" aria-hidden="true" />
              <span>Kenapa Asa Media Digital Hadir</span>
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
            <p className="text-base sm:text-lg text-[#4A5568] dark:text-[#CBD5E1] leading-relaxed max-w-3xl">
              Asa Media Digital hadir bukan untuk menambah daftar tugasmu, melainkan menjadi partner kreatif yang bekerja dengan{' '}
              <MarkerHighlight>alur jelas</MarkerHighlight>: mulai dari obrolan santai, brief terstruktur, produksi tepat waktu, hingga evaluasi yang jujur.
            </p>
          </div>
        </section>

        {/* 5. Portfolio Showcase & Visual Collage (Live GAS portfolio.list + 4 Real Clients) */}
        <section id="portofolio" className="kelana-reveal max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] font-bold">
                Portofolio &amp; Studi Kasus
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                Karya UMKM &amp; Institusi Terpilih
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-[#4A5568] dark:text-[#CBD5E1] max-w-sm">
                Menampilkan karya nyata klien Asa Media Digital (UNUSA KindDaycare, SemerbakTea, Sekolah SDM Indonesia, dan AQLC) yang tersinkron dengan Google Sheets.
              </p>
              <button
                type="button"
                onClick={() => void loadPortfolio(true, true)}
                disabled={portfolioRefreshing}
                aria-label="Muat ulang portofolio terbaru dari database"
                className="min-h-[40px] px-4 rounded-full border border-[#102B5C]/20 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] hover:bg-[#102B5C] hover:text-[#D7F25C] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 transition-colors shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${portfolioRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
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
                  className="rounded-card border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] p-4 space-y-3 animate-pulse"
                >
                  <div className="aspect-[16/10] rounded-xl bg-[#102B5C]/10 dark:bg-white/10" />
                  <div className="h-4 w-1/3 rounded bg-[#102B5C]/10 dark:bg-white/10" />
                  <div className="h-5 w-3/4 rounded bg-[#102B5C]/10 dark:bg-white/10" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {portfolioItems.map((item) => (
                <article
                  key={item.id}
                  className="group kelana-card-hover asa-warm-shadow rounded-card border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#102B5C] overflow-hidden">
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
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#102B5C]/95 text-[#D7F25C]">
                        {SERVICE_PILLAR_LABELS[item.category] || item.category}
                      </span>
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-xs font-mono font-bold text-[#102B5C] dark:text-[#D7F25C]">
                        {item.client_name}
                      </p>
                      <h3 className="text-lg font-bold leading-snug">{item.title}</h3>
                      <p className="text-sm text-[#4A5568] dark:text-[#CBD5E1] line-clamp-3">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => setSelectedPortfolio(item)}
                      className="asa-icon-react inline-flex items-center gap-1.5 min-h-[40px] text-sm font-bold text-[#102B5C] dark:text-[#D7F25C] hover:underline"
                    >
                      <span>Lihat Detail Studi Kasus</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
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
                  className="asa-stagger-item asa-warm-shadow group kelana-card-hover rounded-card border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#102B5C] overflow-hidden">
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
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#102B5C] to-[#0B1E42] text-[#F5F2EA]">
                          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D7F25C] font-bold">Klien Aktif</span>
                          <span className="text-2xl font-bold tracking-tight mt-1">{vc.client_name}</span>
                          <span className="text-[11px] text-[#CBE0F5] mt-1">Media Konten Promosi &amp; Setup Sosmed</span>
                        </div>
                      )}
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#102B5C]/95 text-[#D7F25C]">
                        {SERVICE_PILLAR_LABELS[vc.category] || vc.category}
                      </span>
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-xs font-mono font-bold text-[#102B5C] dark:text-[#D7F25C]">
                        {vc.client_name}
                      </p>
                      <h3 className="text-lg font-bold leading-snug">{vc.title}</h3>
                      <p className="text-sm text-[#4A5568] dark:text-[#CBD5E1] line-clamp-3">
                        {vc.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => setSelectedPortfolio(vc)}
                      className="asa-icon-react inline-flex items-center gap-1.5 min-h-[40px] text-sm font-bold text-[#102B5C] dark:text-[#D7F25C] hover:underline"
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

        {/* 6. Deep Cobalt Panel Services Accordion (.services) */}
        <section className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-frame bg-gradient-to-br from-[#102B5C] via-[#13336D] to-[#0B1E42] text-[#F5F2EA] p-6 sm:p-10 lg:p-14 shadow-2xl space-y-8">
            <div className="asa-hero-grain" aria-hidden="true" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#D7F25C] font-bold">
                  Detail Ruang Lingkup Jasa
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
                  Semua layanan inti dalam satu tempat<span className="text-[#D7F25C]">.</span>
                </h2>
              </div>
              <p className="text-sm text-[#CBE0F5] max-w-md">
                Klik tiap layanan untuk melihat ruang lingkupnya dan langsung jadwalkan diskusi tanpa komitmen awal.
              </p>
            </div>

            <div className="relative z-10 divide-y divide-white/15 border-t border-b border-white/15">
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
                        <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-full transition-colors ${isOpen ? 'bg-[#D7F25C] text-[#141923]' : 'bg-white/10 text-[#CBE0F5]'}`}>
                          {srv.code}
                        </span>
                        <span className="text-lg sm:text-xl font-semibold">{srv.title}</span>
                      </div>
                      <ChevronDown data-open={isOpen ? 'true' : 'false'} className="kelana-accordion-chevron w-5 h-5 text-[#D7F25C] shrink-0" />
                    </button>
                    <div className="kelana-accordion-body" data-open={isOpen ? 'true' : 'false'}>
                      <div className="kelana-accordion-inner">
                        <div className="pt-3 pb-1 pl-9 pr-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                          <div className="max-w-2xl">
                            <p className="text-sm text-[#E2E8F0] leading-relaxed">{srv.summary}</p>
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
                            className="asa-kbtn asa-kbtn--lime min-h-[42px] pl-4 pr-1.5 text-xs shrink-0"
                          >
                            <span>Diskusikan Layanan Ini</span>
                            <span className="k-arr w-7 h-7">
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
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

        {/* 7. Section Pricing / Estimasi Paket (Kelana .asa-plan-main + Popout Concave Tab) */}
        <section id="paket" className="kelana-reveal max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] font-bold">
                Transparansi Estimasi Biaya
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                Estimasi Paket Layanan
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Mode paket layanan"
              className="inline-flex flex-wrap p-1.5 rounded-full border border-[#102B5C]/20 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] self-start gap-1 shadow-sm"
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
                  className={`min-h-[40px] px-4 sm:px-5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    billingMode === tab.id
                      ? 'bg-[#102B5C] text-[#D7F25C] shadow-md'
                      : 'text-[#4A5568] dark:text-[#CBD5E1] hover:text-[#102B5C] dark:hover:text-[#F5F2EA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div key={billingMode} className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end kelana-fade-swap">
            {PRICING_PLANS[billingMode].map((plan, pIdx) => (
              <article
                key={plan.name}
                style={{ '--stagger-i': pIdx } as React.CSSProperties}
                className={`asa-stagger-item kelana-card-hover rounded-frame p-6 sm:p-7 flex flex-col justify-between gap-6 ${
                  plan.highlight
                    ? 'asa-plan-main shadow-2xl border border-[#1E448A]'
                    : 'asa-warm-shadow bg-[#FFFCF6] dark:bg-[#151D2B] border border-[#102B5C]/15 dark:border-white/15'
                }`}
              >
                {plan.highlight && (
                  <span className="asa-plan-tab font-mono">
                    {plan.subtitle}
                  </span>
                )}

                <div className="space-y-4">
                  {!plan.highlight && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#CBE0F5]/70 dark:bg-[#1D3557] text-[#102B5C] dark:text-[#CBE0F5]">
                        {plan.subtitle}
                      </span>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
                      <span className={`text-3xl font-bold tracking-tight ${plan.highlight ? 'text-[#D7F25C]' : 'text-[#102B5C] dark:text-[#F5F2EA]'}`}>
                        {plan.price}
                      </span>
                      <span className={`text-xs ${plan.highlight ? 'text-[#CBE0F5]' : 'text-[#4A5568] dark:text-[#CBD5E1]'}`}>
                        {plan.unit}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 pt-3 border-t border-current/15">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            plan.highlight ? 'text-[#D7F25C]' : 'text-[#102B5C] dark:text-[#D7F25C]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={plan.highlight ? 'text-[#F5F2EA]/90' : ''}>{f}</span>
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
                  className={`${plan.highlight ? 'asa-kbtn asa-kbtn--lime' : 'asa-kbtn'} w-full min-h-[48px] pl-5 pr-2 justify-between text-sm`}
                >
                  <span>Pilih &amp; Konsultasikan</span>
                  <span className="k-arr w-8 h-8">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              </article>
            ))}
          </div>

          <p className="text-xs text-center text-[#4A5568] dark:text-[#CBD5E1]">
            Catatan Transparansi: Seluruh nominal di atas adalah estimasi awal yang{' '}
            <RiseSquiggleText>fleksibel</RiseSquiggleText>{' '}
            dan dapat disesuaikan dengan kebutuhan serta skala UMKM saat konsultasi gratis.
          </p>
        </section>

        {/* 8. 4-Step Process Timeline (.steps) */}
        <section id="alur" className="kelana-reveal max-w-7xl mx-auto space-y-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] font-bold">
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
                className="asa-stagger-item asa-warm-shadow kelana-card-hover rounded-card border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] p-6 space-y-3"
              >
                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-[#102B5C] text-[#D7F25C] font-mono text-xs font-bold">
                  {s.no}
                </span>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="text-sm text-[#4A5568] dark:text-[#CBD5E1] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Factual Asa Media Process Counter Strip (Deep Cobalt + Acid Lime Counters) */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-2">
            {[
              { target: 3, suffix: ' Pilar', label: 'Branding, Konten & WebApp' },
              { target: 4, suffix: ' Langkah', label: 'Alur dari Obrolan ke Tayang' },
              { target: 5, suffix: ' Tahap', label: 'Pelacakan Revisi Terstruktur' }
            ].map((stat, idx) => (
              <div
                key={stat.label}
                style={{ '--stagger-i': idx } as React.CSSProperties}
                className="asa-stagger-item rounded-card bg-[#102B5C] text-[#F5F2EA] border border-[#1E448A]/50 p-4 sm:p-5 text-center shadow-lg"
              >
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#D7F25C]">
                  <CountUpNumber target={stat.target} suffix={stat.suffix} />
                </p>
                <p className="text-[11px] sm:text-xs text-[#CBE0F5] mt-1">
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
              <p className="text-xs font-mono uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] font-bold">
                Empowering Digital Growth · Creating Kindness Forever
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 dot">
                <MaskedSlideText>Tiga nilai inti di balik setiap karya</MaskedSlideText>
              </h2>
            </div>
            <p className="text-sm text-[#4A5568] dark:text-[#CBD5E1] max-w-md">
              Menggabungkan inovasi digital dan strategi pemasaran konvensional yang berpihak pada pertumbuhan UMKM.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                code: 'A',
                badgeStyle: 'bg-[#102B5C] text-[#D7F25C]',
                title: 'Agile',
                subtitle: 'Kelincahan dalam berpikir dan bertindak',
                traits: ['Kecepatan (Fast)', 'Kesesuaian (Adaptif)', 'Keluwesan (Fleksibel)']
              },
              {
                code: 'S',
                badgeStyle: 'bg-[#D7F25C] text-[#141923]',
                title: 'Synergy',
                subtitle: 'Keseimbangan harmonis untuk hasil optimal',
                traits: ['Kepercayaan (Trust)', 'Keterbukaan (Transparansi)', 'Keterpaduan (Kohesif)']
              },
              {
                code: 'A',
                badgeStyle: 'bg-[#CBE0F5] text-[#102B5C]',
                title: 'Achieve',
                subtitle: 'Stamina tinggi dalam meraih prestasi bersama klien',
                traits: ['Kegairahan (Antusias)', 'Ketahanan (Resilience)', 'Konsisten (Istiqomah)']
              }
            ].map((val, idx) => (
              <div
                key={val.title}
                style={{ '--stagger-i': idx } as React.CSSProperties}
                className="asa-stagger-item asa-dot-grid asa-warm-shadow kelana-card-hover rounded-card border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] p-6 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-12 h-12 rounded-2xl font-mono text-lg font-bold inline-flex items-center justify-center shadow-sm ${val.badgeStyle}`}>
                    {val.code}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold tracking-tight">{val.title}</h3>
                    <p className="text-xs text-[#4A5568] dark:text-[#CBD5E1]">{val.subtitle}</p>
                  </div>
                </div>
                <ul className="space-y-2 pt-3 border-t border-[#102B5C]/10 dark:border-white/10">
                  {val.traits.map((tr) => (
                    <li key={tr} className="flex items-center gap-2 text-sm font-medium">
                      <Check className="w-4 h-4 text-[#102B5C] dark:text-[#D7F25C] shrink-0" aria-hidden="true" />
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
          <div className="lg:col-span-5 rounded-frame bg-gradient-to-br from-[#102B5C] to-[#0B1E42] text-[#F5F2EA] p-7 flex flex-col justify-between gap-5 shadow-xl">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#D7F25C] text-[#141923]">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" /> Sorotan Klien Pembuka
              </span>
              <h3 className="text-2xl font-bold">UNUSA KindDaycare</h3>
              <p className="text-sm text-[#CBE0F5] leading-relaxed">
                Cakupan nyata yang dikerjakan meliputi perancangan identitas logo &amp; filosofi, materi stationery cetak, serta sistem template konten Instagram yang hangat bagi orang tua.
              </p>
            </div>
            <div className="rounded-xl border border-dashed border-white/25 bg-white/5 p-4 text-xs text-[#CBE0F5]/90">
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
                className="asa-warm-shadow rounded-card border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#CBE0F5]/70 dark:bg-[#1D3557] text-[11px] font-mono uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] font-bold">
                    Wawasan · {art.tag}
                  </span>
                  <h3 className="text-base font-bold leading-snug">{art.title}</h3>
                </div>
                <span className="text-xs text-[#4A5568] dark:text-[#CBD5E1]">
                  Catatan Edukasi UMKM · Asa Media
                </span>
              </article>
            ))}
          </div>
        </section>

        {/* 11. Sticky-Left FAQ Accordion (.faq) */}
        <section id="faq" className="kelana-reveal max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
            <p className="text-xs font-mono uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] font-bold">
              FAQ
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight dot">
              Pertanyaan yang sering ditanyakan
            </h2>
            <p className="text-sm text-[#4A5568] dark:text-[#CBD5E1]">
              Masih ada hal spesifik yang ingin ditanyakan? Langsung pilih topik WhatsApp di bawah.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-card border transition-colors px-5 py-4 ${
                    isOpen
                      ? 'border-[#102B5C]/40 dark:border-[#D7F25C]/40 bg-[#FFFCF6] dark:bg-[#151D2B] shadow-md'
                      : 'border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full min-h-[42px] flex items-center justify-between gap-4 text-left font-semibold text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      data-open={isOpen ? 'true' : 'false'}
                      className="kelana-accordion-chevron w-5 h-5 text-[#102B5C] dark:text-[#D7F25C] shrink-0"
                    />
                  </button>
                  <div className="kelana-accordion-body" data-open={isOpen ? 'true' : 'false'}>
                    <div className="kelana-accordion-inner">
                      <p className="pt-3 text-sm text-[#4A5568] dark:text-[#CBD5E1] leading-relaxed border-t border-[#102B5C]/10 dark:border-white/10 mt-3">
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
            {/* Left Deep Cobalt Panel with Quick-Topic WhatsApp Chips */}
            <div className="lg:col-span-5 relative overflow-hidden rounded-frame bg-gradient-to-br from-[#102B5C] via-[#13336D] to-[#0B1E42] text-[#F5F2EA] p-7 sm:p-9 shadow-2xl flex flex-col justify-between gap-8">
              <div className="asa-hero-grain" aria-hidden="true" />
              <div className="relative z-10 space-y-4">
                <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#D7F25C] font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#D7F25C]" aria-hidden="true" />
                  <span>Mulai dari Obrolan Santai</span>
                </p>
                <h2 className="text-3xl font-bold tracking-tight">
                  Ceritakan kebutuhan bisnismu sekarang<span className="text-[#D7F25C]">.</span>
                </h2>
                <p className="text-sm text-[#CBE0F5] leading-relaxed">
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
                      className="asa-btn-tactile min-h-[40px] px-3.5 py-2 rounded-full border border-white/20 bg-white/10 hover:bg-[#D7F25C] hover:text-[#141923] hover:border-[#D7F25C] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{chip.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative z-10 pt-5 border-t border-white/15 space-y-2 text-xs text-[#CBE0F5]">
                <p className="font-mono text-[#D7F25C] font-bold">WhatsApp: +62 858-6502-7189</p>
                <p>Email: asamedia.id@gmail.com</p>
                <p>Alamat: Wage, Taman, Kab. Sidoarjo 61257</p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href="https://www.instagram.com/asamediaa.id"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#D7F25C] transition-colors"
                  >
                    <Instagram className="w-4 h-4" aria-hidden="true" /> @asamediaa.id
                  </a>
                  <a
                    href="https://asamedia.pages.dev"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono hover:text-[#D7F25C] underline underline-offset-2 transition-colors"
                  >
                    asamedia.pages.dev
                  </a>
                </div>
              </div>
            </div>

            {/* Right Consultation Form (GAS leads.create) */}
            <div className={`lg:col-span-7 asa-warm-shadow rounded-frame border border-[#102B5C]/15 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] p-7 sm:p-9 transition-colors ${formHighlight ? 'asa-form-highlight' : ''}`}>
              {submittedOk ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#102B5C] text-[#D7F25C] flex items-center justify-center shadow-lg">
                    <Check className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="text-2xl font-bold">Terima kasih, {contactName}!</h3>
                  <p className="text-sm text-[#4A5568] dark:text-[#CBD5E1] max-w-md">
                    Detail kebutuhan <strong>{businessName}</strong> sudah masuk ke sistem Asa Media Digital. Kamu juga bisa langsung lanjut ngobrol di WhatsApp sekarang.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <a
                      href={waContinueUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="asa-kbtn min-h-[48px] pl-6 pr-2 text-sm"
                    >
                      <span>Lanjut Chat WhatsApp</span>
                      <span className="k-arr w-8 h-8">
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      </span>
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
                      className="min-h-[48px] px-5 rounded-full border border-[#102B5C]/20 dark:border-white/15 text-sm font-semibold"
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
                      <label htmlFor="lead-business" className="block text-xs font-semibold mb-1.5 text-[#4A5568] dark:text-[#CBD5E1]">
                        Nama Bisnis / Institusi *
                      </label>
                      <input
                        id="lead-business"
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Contoh: Kopi Pagi / UNUSA KindDaycare"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#102B5C]/20 dark:border-white/15 bg-[#F2EDE3]/60 dark:bg-[#0D121B] text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="lead-contact" className="block text-xs font-semibold mb-1.5 text-[#4A5568] dark:text-[#CBD5E1]">
                        Nama Kamu *
                      </label>
                      <input
                        id="lead-contact"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Nama panggilan / PIC"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#102B5C]/20 dark:border-white/15 bg-[#F2EDE3]/60 dark:bg-[#0D121B] text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="lead-wa" className="block text-xs font-semibold mb-1.5 text-[#4A5568] dark:text-[#CBD5E1]">
                        Nomor WhatsApp Aktif *
                      </label>
                      <input
                        id="lead-wa"
                        type="tel"
                        required
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#102B5C]/20 dark:border-white/15 bg-[#F2EDE3]/60 dark:bg-[#0D121B] text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="lead-ig" className="block text-xs font-semibold mb-1.5 text-[#4A5568] dark:text-[#CBD5E1]">
                        Akun Instagram (Opsional)
                      </label>
                      <input
                        id="lead-ig"
                        type="text"
                        value={instagramHandle}
                        onChange={(e) => setInstagramHandle(e.target.value)}
                        placeholder="@namausaha"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#102B5C]/20 dark:border-white/15 bg-[#F2EDE3]/60 dark:bg-[#0D121B] text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lead-service" className="block text-xs font-semibold mb-1.5 text-[#4A5568] dark:text-[#CBD5E1]">
                      Layanan yang Diminati *
                    </label>
                    <select
                      id="lead-service"
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value as ServicePillar)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#102B5C]/20 dark:border-white/15 bg-[#F2EDE3]/60 dark:bg-[#0D121B] text-base sm:text-sm"
                    >
                      {(Object.keys(SERVICE_PILLAR_LABELS) as ServicePillar[]).map((key) => (
                        <option key={key} value={key}>
                          {SERVICE_PILLAR_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="lead-pain" className="block text-xs font-semibold mb-1.5 text-[#4A5568] dark:text-[#CBD5E1]">
                      Ceritakan Singkat Kebutuhan atau Kendalamu *
                    </label>
                    <textarea
                      id="lead-pain"
                      required
                      rows={3}
                      value={painPoint}
                      onChange={(e) => setPainPoint(e.target.value)}
                      placeholder="Contoh: Ingin merapikan feed Instagram dan butuh 4 video Reels per bulan..."
                      className="w-full p-3.5 rounded-xl border border-[#102B5C]/20 dark:border-white/15 bg-[#F2EDE3]/60 dark:bg-[#0D121B] text-base sm:text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="asa-kbtn w-full min-h-[50px] pl-6 pr-2 justify-between text-sm disabled:opacity-60"
                  >
                    <span>{submitting ? 'Mengirim...' : 'Kirim & Jadwalkan Obrolan'}</span>
                    <span className="k-arr w-9 h-9">
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" aria-hidden="true" />}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* 13. Kelana Dashed Crosshatch Editorial Footer (.asa-footer-hatch) */}
      <footer className="asa-footer-hatch mt-10 px-3 sm:px-6 pt-10 pb-10">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
            <div>
              <p className="text-5xl sm:text-7xl lg:text-[96px] font-bold leading-[0.9] tracking-[-0.055em] text-[#102B5C] dark:text-[#F5F2EA]">
                <LetterWaveText text="asa media" />
                <span className="text-[#1D63B8] dark:text-[#D7F25C]">.</span>
              </p>
              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#CBD5E1] mt-3">
                Asa Media Digital · Empowering Digital Growth · Wage, Taman, Kab. Sidoarjo 61257
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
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
              <button
                type="button"
                onClick={() => onNavigate('/app/login')}
                className="px-3.5 py-1.5 rounded-full bg-[#102B5C] text-[#D7F25C] hover:bg-[#D7F25C] hover:text-[#141923] transition-colors"
              >
                Login Tim
              </button>
            </div>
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
          <div data-lenis-prevent className="asa-modal-panel w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-frame border border-[#102B5C]/20 dark:border-white/15 bg-[#FFFCF6] dark:bg-[#151D2B] p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono font-bold text-[#102B5C] dark:text-[#D7F25C]">
                  {selectedPortfolio.client_name} · {SERVICE_PILLAR_LABELS[selectedPortfolio.category]}
                </p>
                <h3 className="text-2xl font-bold mt-1">{selectedPortfolio.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Tutup detail studi kasus"
                onClick={() => setSelectedPortfolio(null)}
                className="min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center hover:bg-[#102B5C]/10 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="asa-dot-grid aspect-[16/10] rounded-xl overflow-hidden bg-[#102B5C] border border-[#102B5C]/15 dark:border-white/15">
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
                      className={`min-h-[34px] px-3 rounded-full text-xs font-bold transition-colors ${
                        modalGalleryIdx === gIdx
                          ? 'bg-[#102B5C] text-[#D7F25C]'
                          : 'bg-[#F2EDE3] dark:bg-[#0D121B] border border-[#102B5C]/15 dark:border-white/15 hover:bg-[#102B5C]/10'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-[#F2EDE3]/70 dark:bg-[#0D121B] p-4 space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C]">
                  Tantangan
                </p>
                <p>{selectedPortfolio.challenge || selectedPortfolio.summary}</p>
              </div>
              <div className="rounded-xl bg-[#F2EDE3]/70 dark:bg-[#0D121B] p-4 space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C]">
                  Solusi Asa Media
                </p>
                <p>{selectedPortfolio.solution || '-'}</p>
              </div>
            </div>

            {selectedPortfolio.deliverables && (
              <div className="text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#102B5C] dark:text-[#D7F25C] mb-1.5">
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
                className="asa-kbtn min-h-[46px] pl-5 pr-2 text-sm"
              >
                <span>Diskusikan Proyek Serupa</span>
                <span className="k-arr w-8 h-8">
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </span>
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
