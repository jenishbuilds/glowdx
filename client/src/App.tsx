import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import ReportPage from './pages/ReportPage';
import LegalPage from './pages/LegalPage';
import HistoryPage from './pages/HistoryPage';
import SkinTypePage from './pages/SkinTypePage';
import IngredientsPage from './pages/IngredientsPage';
import RoutinePage from './pages/RoutinePage';
import AboutPage from './pages/AboutPage';
import ReportSkeleton from './components/ReportSkeleton';
import {
  type Analysis,
  type HistoryItem,
  getHistory,
  saveToHistory,
  fileToThumbnail,
} from './state/storage';
import { readPageFromUrl, pathForPage } from './state/router';

const MARQUEE_ITEMS = [
  'Acne & Papule Mapping',
  'Barrier Hydration Index',
  'Post-Blemish Erythema',
  'Sebum & Pore Density',
  'Melanin & Tone Uniformity',
  'Fine Line Elasticity',
  'Periorbital Texture',
  'Clinical Ingredient Matching',
];

const CONCERN_BENTO = [
  {
    num: '01',
    title: 'Acne & Congestion',
    tag: 'Most Common',
    desc: 'Detects inflammatory papules, pustules, comedones, and active breakout clusters across T-zone and cheeks.',
    span: 'lg:col-span-2',
    stat: '94% detection consistency',
  },
  {
    num: '02',
    title: 'Barrier & Hydration',
    tag: 'Core Metric',
    desc: 'Identifies dullness, flakiness, tightness, and transepidermal water-loss signals.',
    span: 'lg:col-span-1',
    stat: 'Morning + Night care',
  },
  {
    num: '03',
    title: 'Redness & Sensitivity',
    tag: 'Inflammation',
    desc: 'Maps lingering erythema, flushing zones, and reactive skin patches before they worsen.',
    span: 'lg:col-span-1',
    stat: 'Soothe-first protocol',
  },
  {
    num: '04',
    title: 'Tone & Dark Marks',
    tag: 'Pigmentation',
    desc: 'Evaluates post-inflammatory hyperpigmentation, uneven melanin distribution, and sun spots.',
    span: 'lg:col-span-2',
    stat: 'Targeted brightening actives',
  },
];

const ACTIVES_LIBRARY = [
  {
    id: 'salicylic',
    name: 'Salicylic Acid 2%',
    strength: 'BHA Exfoliant',
    target: 'Acne, Breakouts & Oiliness',
    role: 'Oil-soluble beta-hydroxy acid that penetrates pores to dissolve sebum, clear dead skin cells, and reduce visible congestion without stripping the barrier.',
    timing: 'PM · 2–3x per week',
    ph: 'pH 3.2 – 3.8',
    pairsWith: ['Niacinamide', 'Vitamin B5 & Ceramides'],
    avoidWith: 'Retinoids / Benzoyl Peroxide in the same layer',
    image:
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'niacinamide',
    name: 'Niacinamide 10%',
    strength: 'Multi-Action Active',
    target: 'Acne Marks, Redness & Oily Skin',
    role: 'Vitamin B3 derivative that regulates sebum, strengthens the skin barrier, reduces redness, and gradually fades post-blemish dark spots.',
    timing: 'AM / PM · Daily',
    ph: 'pH 5.0 – 6.5',
    pairsWith: ['SPF 50', 'Salicylic Acid (alternate)', 'Ceramides'],
    avoidWith: 'High-strength Vitamin C (can be layered 15 min apart)',
    image:
      'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'b5',
    name: 'Vitamin B5 & Ceramides',
    strength: 'Barrier Repair',
    target: 'Damaged Barrier & Dehydration',
    role: 'Replenishes intercellular lipids and binds moisture deeply to calm flakiness, tightness, and post-treatment sensitivity without feeling heavy.',
    timing: 'AM / PM · Daily',
    ph: 'pH 5.0 – 5.8',
    pairsWith: ['Niacinamide', 'SPF 50', 'All actives as recovery base'],
    avoidWith: 'Strong physical scrubs on the same day',
    image:
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'spf',
    name: 'Broad-Spectrum SPF 50',
    strength: 'Essential Shield',
    target: 'UV Damage & Post-Acne Marks',
    role: 'Prevents UV-induced collagen breakdown and stops fresh acne marks from darkening into stubborn post-inflammatory hyperpigmentation.',
    timing: 'AM · Every Morning',
    ph: 'pH 5.5 – 6.5',
    pairsWith: ['Niacinamide', 'Vitamin B5', 'Any evening routine'],
    avoidWith: 'Skipping on cloudy days',
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
  },
];

const STEPS = [
  {
    n: '01',
    label: 'Capture',
    title: 'Capture a clear portrait',
    desc: 'Natural daylight, no beauty filters or heavy makeup. JPG, PNG or WEBP up to 10MB.',
    time: '10 seconds',
    checks: [
      'Front-facing or 3/4 portrait in even daylight',
      'No heavy beauty filters or sunglasses',
      'Clean background, face fills the frame',
    ],
    image:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80',
  },
  {
    n: '02',
    label: 'Analyze',
    title: 'Clinical Vision Analysis',
    desc: 'GlowDx inspects texture, pores, redness, tone, and hydration in ~10–15 seconds.',
    time: '10–15 seconds',
    checks: [
      'Texture & pore density check',
      'Redness / post-blemish erythema map',
      'Hydration & barrier stress estimate',
    ],
    image:
      'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=900&q=80',
  },
  {
    n: '03',
    label: 'Protocol',
    title: 'Your Skin Protocol',
    desc: 'Get a structured skin score, concern breakdown, and morning/evening ritual.',
    time: 'Instant report',
    checks: [
      '0–100 Skin Vitality Score',
      'Concern severity with confidence %',
      'Distinct AM & PM routine + guardrails',
    ],
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
  },
];

const STANDARD_LEDGER = [
  {
    num: '01',
    title: 'Transparency',
    tag: 'Visible',
    desc: 'Every observation shows its severity score and confidence percentage — no black-box beauty score or vague claims.',
    detail: 'Severity 1–5 + confidence % attached to every detected concern.',
  },
  {
    num: '02',
    title: 'Evidence-Led',
    tag: 'Proven',
    desc: 'Recommendations map to studied skincare actives — BHA, Niacinamide, Ceramides, and daily Broad-Spectrum SPF.',
    detail: 'No trending 10-step fluff; only active ingredients with known roles.',
  },
  {
    num: '03',
    title: 'Zero Friction',
    tag: 'Instant',
    desc: 'No signup, no paywall, no subscription. Upload one portrait and receive a structured reading directly in the browser.',
    detail: 'Works instantly without creating an account or leaving an email.',
  },
  {
    num: '04',
    title: 'Private by Default',
    tag: 'Local',
    desc: 'Your portrait is compressed in memory for the single analysis request and is never displayed in a public gallery or stored permanently.',
    detail: 'Preview stays local in your browser via temporary object URL.',
  },
];

const FAQS = [
  {
    q: 'Is GlowDx a replacement for a dermatologist?',
    a: 'No. GlowDx provides cosmetic and skincare intelligence for educational and routine-building purposes. Persistent, painful, or severe skin conditions should always be evaluated by a board-certified dermatologist.',
  },
  {
    q: 'What photo works best?',
    a: 'A clear, well-lit front or 3/4 portrait with natural light, no heavy filters, and minimal makeup. Avoid harsh shadows or sunglasses.',
  },
  {
    q: 'How is my photo handled?',
    a: 'Your image is compressed in memory and sent directly to the vision model for analysis. It is not saved to a database or shared publicly.',
  },
  {
    q: 'How often should I re-scan?',
    a: 'Every 2 to 4 weeks. Skin barrier turnover takes at least 28 days, so periodic scans help you see whether your routine is calming or irritating your skin.',
  },
];

const DEMO_IMAGE_URL = `${import.meta.env.BASE_URL}images/sample-report.jpg`;

const DEMO_REPORT: Analysis = {
  skin_type: 'Normal',
  skin_score: 86,
  summary:
    'The portrait shows fair skin with scattered freckles across the nose, cheeks and forehead, along with mild sun-related tone variation and a slightly dry surface texture. The barrier appears mostly calm with minimal redness. This reads as a normal skin type with freckling and mild photo-exposure rather than active acne.',
  concerns: [
    { name: 'Freckling & Sun-Related Pigmentation', severity: 3, confidence: 0.94 },
    { name: 'Mild Tone Variation', severity: 2, confidence: 0.87 },
    { name: 'Slight Surface Dryness', severity: 2, confidence: 0.81 },
    { name: 'Subtle Under-Eye Fatigue', severity: 1, confidence: 0.72 },
  ],
  morning_routine: [
    'Rinse with lukewarm water or a gentle non-foaming cleanser.',
    'Apply a lightweight hydrating serum with Panthenol or Hyaluronic Acid.',
    'Use a barrier-supporting moisturizer with Ceramides.',
    'Finish with Broad-Spectrum SPF 50 every morning to protect freckles and prevent further pigment darkening.',
  ],
  evening_routine: [
    'Gently cleanse to remove SPF and daily buildup.',
    'Apply a mild brightening serum (e.g. Niacinamide or Vitamin C) to even tone over time.',
    'Layer a ceramide-rich moisturizer on slightly damp skin.',
    'Avoid harsh scrubs; freckled skin can be sensitive to over-exfoliation.',
  ],
  recommendations: [
    'Daily SPF 50 is the most important step to keep freckles from darkening.',
    'Introduce brightening actives slowly and patch-test first.',
    'Keep the routine gentle and barrier-focused rather than acne-focused.',
    'If pigmentation changes suddenly or unevenly, consult a dermatologist.',
  ],
};

type PageName =
  | 'home'
  | 'report'
  | 'legal'
  | 'history'
  | 'skintype'
  | 'ingredients'
  | 'routine'
  | 'about';

const VALID_PAGES: PageName[] = [
  'home',
  'report',
  'legal',
  'history',
  'skintype',
  'ingredients',
  'routine',
  'about',
];

export default function App() {
  const [page, setPage] = useState<PageName>(
    () => readPageFromUrl(VALID_PAGES) as PageName
  );

  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<Analysis | null>(null);
  const [savedItem, setSavedItem] = useState<HistoryItem | null>(null);
  const [_error, setError] = useState<string | null>(null);
  const [friendlyError, setFriendlyError] = useState<{
    code: string;
    title: string;
    message: string;
    steps: string[];
  } | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [routineTab, setRoutineTab] = useState<'morning' | 'evening'>('morning');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  // Sync URL with current page + scroll to top
  useEffect(() => {
    const target = pathForPage(page);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  // Browser back / forward support
  useEffect(() => {
    const onPop = () => {
      setPage(readPageFromUrl(VALID_PAGES) as PageName);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Restore last report + preview on refresh when on report page
  useEffect(() => {
    if (page === 'report' && !report) {
      const hist = getHistory();
      if (hist.length > 0) {
        const last = hist[0];
        setSavedItem(last);
        setReport({
          skin_type: last.skin_type,
          skin_score: last.skin_score,
          summary: last.summary,
          concerns: last.concerns,
          morning_routine: last.morning_routine || [],
          evening_routine: last.evening_routine || [],
          recommendations: last.recommendations || [],
        });

        if (last.thumbnail && !last.thumbnail.startsWith('blob:')) {
          setPreview(last.thumbnail);
        }
      }
    }
  }, [page, report]);

  const runAnalysis = useCallback(async (file: File) => {
    setError(null);
    setFriendlyError(null);
    setReport(null);
    setIsDemoMode(false);
    setLoading(true);
    setLastFile(file);

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    const form = new FormData();
    form.append('image', file);

    try {
      const { data } = await axios.post('https://glowdx.onrender.com/api/analyze', form);

      const thumb = await fileToThumbnail(file);
      setReport(data.analysis);
      const saved = saveToHistory(data.analysis, thumb);
      setSavedItem(saved);
      if (thumb) setPreview(thumb);

      setTimeout(() => {
        setPage('report');
      }, 150);
    } catch (e: any) {
      const payload = e?.response?.data;

      if (payload && typeof payload === 'object' && payload.title) {
        setFriendlyError({
          code: payload.code || 'unknown',
          title: payload.title,
          message: payload.message || 'Something went wrong.',
          steps: Array.isArray(payload.steps) ? payload.steps : [],
        });
      } else if (e?.request && !e?.response) {
        setFriendlyError({
          code: 'no_internet',
          title: 'Cannot reach the analysis server',
          message:
            'Your browser could not connect to the backend. Please check your internet connection and ensure the server is running.',
          steps: [
            'Check Wi-Fi or mobile data is turned on',
            'If running locally, confirm the backend is running on port 3001',
            'Turn off any VPN or proxy blocking requests',
          ],
        });
      } else {
        setFriendlyError({
          code: 'unknown',
          title: 'Analysis failed',
          message:
            payload?.error ||
            'Something went wrong while reading this photo. Please retry or load a sample report.',
          steps: ['Retry with the same photo', 'Or try a different portrait'],
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const onDrop = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;
      setFriendlyError(null);
      await runAnalysis(file);
    },
    [runAnalysis]
  );

  const loadDemo = () => {
    setError(null);
    setFriendlyError(null);
    setLoading(false);
    setLastFile(null);
    setIsDemoMode(true);
    setReport(DEMO_REPORT);
    setPreview(DEMO_IMAGE_URL);

    const saved = saveToHistory(DEMO_REPORT, DEMO_IMAGE_URL);
    setSavedItem(saved);

    setTimeout(() => {
      setPage('report');
    }, 150);
  };

  const reset = () => {
    setPreview(null);
    setReport(null);
    setError(null);
    setFriendlyError(null);
    setLastFile(null);
    setLoading(false);
    setIsDemoMode(false);
    setSavedItem(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = () => {
    setPage('home');
  };

  const clearAllLocal = () => {
    if (
      !window.confirm(
        'Clear saved scans & routine? This removes your saved readings and routine checkmarks from this browser only.'
      )
    )
      return;
    try {
      localStorage.removeItem('glowdx_history_v1');
      localStorage.removeItem('glowdx_routine_v1');
      setReport(null);
      setPreview(null);
      setSavedItem(null);
      setFriendlyError(null);
      setLastFile(null);
      setPage('home');
    } catch {
      // ignore
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    multiple: false,
  });

  const score = isDemoMode
    ? report?.skin_score ?? 78
    : typeof report?.skin_score === 'number'
    ? report.skin_score
    : 0;

  const circumference = 2 * Math.PI * 42;

  const navLinks: { label: string; page: PageName }[] = [
    { label: 'AI Scanner', page: 'home' },
    { label: 'Skin Types', page: 'skintype' },
    { label: 'Ingredients', page: 'ingredients' },
    { label: 'Routine', page: 'routine' },
    { label: 'History', page: 'history' },
    { label: 'About', page: 'about' },
  ];

  return (
    <div className="min-h-screen w-full bg-[#FAF9F6] text-[#0B1210] selection:bg-[#0F3D2E] selection:text-white">
      {/* Top Announcement Bar */}
      <div className="bg-[#0B1210] text-[#FAF9F6] text-[11px] sm:text-xs py-2.5 px-4 text-center tracking-wide flex items-center justify-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-[#FF5A36] animate-pulse" />
        <span>
          <strong className="font-semibold">GlowDx Clinical AI</strong> — Free instant skin reading · Private &amp; no login required
        </span>
      </div>

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-50 border-b border-black/[0.07] bg-[#FAF9F6]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 h-16 flex items-center justify-between">
          <a
            href={pathForPage('home')}
            onClick={(e) => {
              e.preventDefault();
              goHome();
            }}
            className="flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-xl bg-[#0F3D2E] text-white flex items-center justify-center font-bold text-sm shadow-sm">
              ✦
            </div>
            <div className="leading-none">
              <span className="font-display font-extrabold text-lg tracking-tight">GlowDx</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase tracking-[0.18em] text-neutral-500 font-medium">
                Skin Intelligence
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600">
            {navLinks.map((l) => (
              <a
                key={l.page}
                href={pathForPage(l.page)}
                onClick={(e) => {
                  e.preventDefault();
                  setPage(l.page);
                }}
                className={`transition cursor-pointer ${
                  page === l.page
                    ? 'text-[#0B1210] font-semibold'
                    : 'hover:text-[#0B1210]'
                }`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={pathForPage('report')}
              onClick={(e) => {
                e.preventDefault();
                setPage('report');
              }}
              className="hidden sm:inline-flex items-center gap-2 bg-[#0F3D2E] text-white text-sm font-semibold px-4 py-2.5 rounded-full hover:bg-[#16523E] transition shadow-sm cursor-pointer"
            >
              <span>Report</span>
              <span>→</span>
            </a>
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="md:hidden p-2 rounded-lg border border-black/10 text-neutral-800"
              aria-label="Toggle menu"
            >
              ☰
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-black/10 bg-[#FAF9F6] px-6 py-4 space-y-3 text-sm font-medium">
            {navLinks.map((l) => (
              <a
                key={l.page}
                href={pathForPage(l.page)}
                onClick={(e) => {
                  e.preventDefault();
                  setPage(l.page);
                  setMobileMenu(false);
                }}
                className="block w-full text-left py-1.5 cursor-pointer"
              >
                {l.label}
              </a>
            ))}
            <a
              href={pathForPage('legal')}
              onClick={(e) => {
                e.preventDefault();
                setPage('legal');
                setMobileMenu(false);
              }}
              className="block w-full text-left py-1.5 cursor-pointer text-neutral-500"
            >
              Legal
            </a>
          </div>
        )}
      </header>

      {/* ================= PAGE ROUTING ================= */}
      {page === 'report' && (
        <ReportPage
          report={report}
          preview={preview}
          onBack={goHome}
          onNewScan={() => {
            reset();
            setPage('home');
          }}
          savedItem={savedItem}
        />
      )}

      {page === 'legal' && <LegalPage />}
      {page === 'history' && (
        <HistoryPage
          onOpenReport={(analysis, thumbnail, savedItem) => {
            setReport(analysis);
            setPreview(thumbnail || null);
            setSavedItem(savedItem || null);
            setIsDemoMode(false);
            setPage('report');
          }}
          onGoScanner={() => setPage('home')}
        />
      )}
      {page === 'skintype' && <SkinTypePage />}
      {page === 'ingredients' && <IngredientsPage />}
      {page === 'routine' && <RoutinePage />}
      {page === 'about' && <AboutPage />}

      {page === 'home' && (
        <>
          {/* ================= HERO — UNTOUCHED ================= */}
          <section id="scanner" className="relative overflow-hidden border-b border-black/[0.07] bg-grid">
            <div className="pointer-events-none absolute -top-32 right-[-10%] w-[520px] h-[520px] rounded-full bg-[#0F3D2E]/[0.08] blur-[120px]" />
            <div className="pointer-events-none absolute bottom-[-10%] left-[-10%] w-[420px] h-[420px] rounded-full bg-[#FF5A36]/[0.08] blur-[120px]" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-20 lg:py-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                <div className="lg:col-span-6 animate-fade-up">
                  <div className="inline-flex items-center gap-2 bg-white border border-black/[0.08] rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#0F3D2E] shadow-sm mb-6">
                    <span className="w-2 h-2 rounded-full bg-[#FF5A36]" />
                    Dermatology-Inspired Vision AI
                  </div>

                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-[-0.03em] leading-[1.04] mb-5">
                    Honest skin science,{' '}
                    <span className="font-serif-italic font-normal text-[#0F3D2E]">
                      decoded in seconds.
                    </span>
                  </h1>

                  <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl mb-8">
                    Upload one clear portrait. GlowDx reads texture, pores, redness, pigmentation and barrier hydration — then builds your personal morning &amp; evening skincare protocol.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mb-10">
                    <a
                      href="#upload-box"
                      className="inline-flex items-center gap-2 bg-[#FF5A36] hover:bg-[#E04826] text-white font-semibold px-6 py-3.5 rounded-full transition shadow-lg shadow-[#FF5A36]/20"
                    >
                      <span>Start Free Analysis</span>
                      <span>→</span>
                    </a>
                    <button
                      onClick={loadDemo}
                      className="inline-flex items-center gap-2 bg-white hover:bg-neutral-100 text-[#0B1210] font-semibold px-5 py-3.5 rounded-full border border-black/10 transition cursor-pointer"
                    >
                      <span>Preview Sample Report (Demo)</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-black/[0.08] max-w-md">
                    <div>
                      <p className="font-display text-2xl font-extrabold">6+</p>
                      <p className="text-xs text-neutral-500">Clinical dimensions</p>
                    </div>
                    <div>
                      <p className="font-display text-2xl font-extrabold">&lt; 15s</p>
                      <p className="text-xs text-neutral-500">Average scan time</p>
                    </div>
                    <div>
                      <p className="font-display text-2xl font-extrabold">100%</p>
                      <p className="text-xs text-neutral-500">Free &amp; private</p>
                    </div>
                  </div>
                </div>

                <div id="upload-box" className="lg:col-span-6 relative animate-fade-up">
                  <div className="absolute -inset-3 bg-gradient-to-br from-[#0F3D2E]/10 via-transparent to-[#FF5A36]/10 rounded-[2.2rem] blur-xl pointer-events-none" />

                  <div className="relative bg-white rounded-[1.8rem] border border-black/[0.08] shadow-[0_24px_60px_-24px_rgba(11,18,16,0.18)] overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3.5 border-b border-black/[0.06] bg-[#FAF9F6]/70">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A36]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0F3D2E]" />
                      </div>
                      <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-500">
                        GlowDx Optical Scanner · v2.4
                      </span>
                      <span className="text-[11px] font-semibold text-[#0F3D2E] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full">
                        LIVE
                      </span>
                    </div>

                    <div
                      {...getRootProps()}
                      className={`relative p-6 sm:p-8 cursor-pointer transition-all ${
                        isDragActive ? 'bg-[#E6F4EA]/60' : 'hover:bg-neutral-50/70'
                      }`}
                    >
                      <input {...getInputProps()} />

                      {!preview ? (
                        <div className="relative rounded-2xl border-2 border-dashed border-neutral-300 hover:border-[#0F3D2E] transition-colors py-12 px-6 text-center">
                          <div className="w-28 h-28 mx-auto mb-5 rounded-full bg-[#0F3D2E]/[0.06] grid place-items-center">
                            <svg
                              viewBox="0 0 24 24"
                              className="w-6 h-6 text-[#0F3D2E]"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 8V6a2 2 0 0 1 2-2h2" />
                              <path d="M20 8V6a2 2 0 0 0-2-2h-2" />
                              <path d="M4 16v2a2 2 0 0 0 2 2h2" />
                              <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </div>

                          <p className="font-display font-bold text-xl mb-1.5">
                            {isDragActive ? 'Release portrait to scan' : 'Drop your portrait here'}
                          </p>
                          <p className="text-sm text-neutral-500 mb-5">
                            or click to browse from your device · JPG, PNG, WEBP
                          </p>

                          <span className="inline-flex items-center gap-2 bg-[#0F3D2E] text-white text-xs font-semibold px-4 py-2 rounded-full">
                            Choose Photo
                          </span>

                          <span className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-[#0F3D2E]/40" />
                          <span className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#0F3D2E]/40" />
                          <span className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-[#0F3D2E]/40" />
                          <span className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#0F3D2E]/40" />
                        </div>
                      ) : (
                        <div className="relative mx-auto w-full max-w-[360px] rounded-2xl overflow-hidden border border-black/10 bg-black aspect-[4/5] max-h-[430px]">
                          <img
                            src={preview}
                            alt="Uploaded portrait"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-90"
                          />

                          <div className="pointer-events-none absolute inset-0">
                            <span className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-white/90" />
                            <span className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-white/90" />
                            <span className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-white/90" />
                            <span className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-white/90" />

                            <div className="absolute inset-0 flex items-center justify-center opacity-40">
                              <div className="w-28 h-28 rounded-full border border-white/80" />
                            </div>

                            {loading && (
                              <>
                                <div className="animate-laser absolute inset-x-0 h-0.5 bg-[#FF5A36] shadow-[0_0_18px_#FF5A36]" />
                                <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-md text-white text-xs px-4 py-2.5 rounded-xl flex items-center justify-between">
                                  <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-[#FF5A36] animate-ping" />
                                    Analyzing texture, tone &amp; barrier…
                                  </span>
                                  <span className="font-mono text-[10px] text-neutral-300">CLINICAL SCAN</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="px-6 py-4 bg-[#FAF9F6] border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
                      <span>🔒 Local preview · No account required</span>
                      <div className="flex items-center gap-3">
                        {preview && (
                          <button
                            onClick={reset}
                            className="font-semibold text-neutral-700 hover:text-[#0F3D2E] underline underline-offset-2 cursor-pointer"
                          >
                            Clear photo
                          </button>
                        )}
                        <button
                          onClick={loadDemo}
                          className="font-semibold text-[#0F3D2E] hover:underline cursor-pointer"
                        >
                          Try demo scan →
                        </button>
                      </div>
                    </div>
                  </div>

                  {friendlyError && (
                    <div className="mt-4 rounded-2xl border border-[#FF5A36]/30 bg-[#FFF0EC] p-4 sm:p-5">
                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-[#FF5A36]/20 text-[#C43E22] flex items-center justify-center text-sm font-bold shrink-0">
                          !
                        </span>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-display text-base sm:text-lg font-extrabold text-[#0B1210] mb-1">
                            {friendlyError.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-[#5A2216] leading-relaxed mb-3">
                            {friendlyError.message}
                          </p>

                          {friendlyError.steps.length > 0 && (
                            <div className="rounded-xl bg-white/70 border border-black/[0.06] p-3 mb-4">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                                What to check
                              </p>
                              <ul className="space-y-1.5">
                                {friendlyError.steps.map((s) => (
                                  <li
                                    key={s}
                                    className="flex items-start gap-2 text-xs text-neutral-700"
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A36] shrink-0 mt-1.5" />
                                    <span>{s}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-2">
                            {lastFile && (
                              <button
                                onClick={() => runAnalysis(lastFile)}
                                className="bg-[#0F3D2E] hover:bg-[#16523E] text-white text-xs font-semibold px-4 py-2 rounded-full transition cursor-pointer"
                              >
                                ↻ Retry analysis
                              </button>
                            )}
                            <button
                              onClick={loadDemo}
                              className="bg-white border border-black/15 hover:border-[#0F3D2E] text-xs font-semibold px-4 py-2 rounded-full transition cursor-pointer"
                            >
                              Load Demo Report
                            </button>
                            <button
                              onClick={() => setFriendlyError(null)}
                              className="text-xs font-semibold text-neutral-500 hover:text-[#0B1210] underline underline-offset-2 cursor-pointer"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-black/[0.07] bg-white py-3.5 overflow-hidden">
              <div className="animate-marquee gap-10 items-center text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                  <span key={idx} className="flex items-center gap-3 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A36]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* ================= REPORT WORKSPACE — WHITE ================= */}
          {(report || loading) && (
            <section id="report-workspace" className="border-b border-black/[0.07] bg-white py-14 sm:py-20">
              <div className="mx-auto max-w-7xl px-5 sm:px-8">
                {loading && (
                    <div>
                      <div className="max-w-lg mx-auto text-center pt-6 pb-2">
                        <h2 className="font-display text-2xl font-bold mb-1">
                          Composing your skin dossier…
                        </h2>
                        <p className="text-sm text-neutral-500">
                          Running multi-dimension visual evaluation
                        </p>
                      </div>
                      <ReportSkeleton />
                    </div>
                  )}

                {report && !loading && (
                  <div className="animate-fade-up">
                    <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-black/10 mb-8">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-2">
                          Clinical Skin Dossier {isDemoMode && '· Demo Preview'}
                        </p>
                        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                          Your skin reading.
                        </h2>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setPage('report')}
                          className="bg-[#0F3D2E] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition cursor-pointer"
                        >
                          Open full report →
                        </button>
                        <button
                          onClick={reset}
                          className="bg-[#FAF9F6] border border-black/15 hover:border-[#0F3D2E] text-sm font-semibold px-5 py-2.5 rounded-full transition cursor-pointer"
                        >
                          ↺ New Analysis
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      <div className="lg:col-span-4 space-y-5">
                        <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-4 shadow-sm">
                          {preview && (
                            <img
                              src={preview}
                              alt="Analyzed portrait"
                              referrerPolicy="no-referrer"
                              className="w-full aspect-[4/5] object-cover rounded-xl border border-black/5"
                            />
                          )}
                          <div className="mt-4 grid grid-cols-2 gap-3">
                            <div className="bg-white p-3.5 rounded-xl border border-black/5">
                              <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                                Skin Type
                              </span>
                              <span className="font-display font-bold text-lg text-[#0F3D2E]">
                                {report.skin_type}
                              </span>
                            </div>
                            <div className="bg-white p-3.5 rounded-xl border border-black/5">
                              <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                                Concerns Found
                              </span>
                              <span className="font-display text-lg font-bold">
                                {report.concerns?.length || 0} concerns
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-[#0F3D2E] text-white rounded-2xl p-6 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-[11px] uppercase tracking-[0.2em] text-white/60 mb-1">
                              Skin Vitality Score
                            </p>
                            <p className="font-display text-3xl font-extrabold">{score}/100</p>
                            <p className="text-xs text-white/70 mt-1 max-w-[180px]">
                              Based on clarity, redness balance &amp; surface hydration.
                            </p>
                          </div>
                          <div className="relative w-20 h-20 shrink-0">
                            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                              <circle
                                cx="50"
                                cy="50"
                                r="42"
                                fill="none"
                                stroke="rgba(255,255,255,0.15)"
                                strokeWidth="8"
                              />
                              <circle
                                cx="50"
                                cy="50"
                                r="42"
                                fill="none"
                                stroke="#FF5A36"
                                strokeWidth="8"
                                strokeDasharray={circumference}
                                strokeDashoffset={circumference * (1 - score / 100)}
                                strokeLinecap="round"
                              />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center font-display font-bold text-sm">
                              {score}%
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-8 space-y-6">
                        <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6 sm:p-7">
                          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-3">
                            I. Clinical Overview
                          </h3>
                          <p className="text-base sm:text-lg leading-relaxed text-neutral-800 font-medium">
                            {report.summary}
                          </p>
                        </div>

                        <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6 sm:p-7">
                          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-5">
                            II. Detected Concerns &amp; Severity
                          </h3>
                          <div className="space-y-5">
                            {report.concerns?.map((c, i) => (
                              <div key={i}>
                                <div className="flex items-baseline justify-between mb-2">
                                  <span className="font-display font-bold text-base text-[#0B1210]">
                                    {c.name}
                                  </span>
                                  <span className="text-xs font-mono text-neutral-500">
                                    Severity {c.severity}/5 · {Math.round((c.confidence || 0.8) * 100)}% confidence
                                  </span>
                                </div>
                                <div className="h-2 bg-white rounded-full overflow-hidden border border-black/5">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#0F3D2E] to-[#FF5A36] transition-all duration-1000"
                                    style={{ width: `${Math.min(100, (c.severity / 5) * 100)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">
                                III. Daily Ritual
                              </h3>
                              <div className="flex bg-white rounded-full p-1 text-xs font-semibold border border-black/5">
                                <button
                                  onClick={() => setRoutineTab('morning')}
                                  className={`px-3 py-1 rounded-full transition cursor-pointer ${
                                    routineTab === 'morning'
                                      ? 'bg-[#0F3D2E] text-white'
                                      : 'text-neutral-600'
                                  }`}
                                >
                                  AM
                                </button>
                                <button
                                  onClick={() => setRoutineTab('evening')}
                                  className={`px-3 py-1 rounded-full transition cursor-pointer ${
                                    routineTab === 'evening'
                                      ? 'bg-[#0F3D2E] text-white'
                                      : 'text-neutral-600'
                                  }`}
                                >
                                  PM
                                </button>
                              </div>
                            </div>

                            <ul className="space-y-3">
                              {(routineTab === 'morning'
                                ? report.morning_routine?.length
                                  ? report.morning_routine
                                  : report.recommendations.slice(0, 4)
                                : report.evening_routine?.length
                                  ? report.evening_routine
                                  : report.recommendations.slice(0, 4)
                              ).map((step, i) => (
                                <li key={i} className="flex gap-3 text-sm text-neutral-700 leading-relaxed">
                                  <span className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#0F3D2E] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                    {i + 1}
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6">
                            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500 mb-4">
                              IV. Care Notes &amp; Guardrails
                            </h3>
                            <ol className="space-y-3.5">
                              {report.recommendations?.map((rec, i) => (
                                <li key={i} className="flex gap-3 text-sm text-neutral-700 leading-relaxed">
                                  <span className="font-mono text-xs font-bold text-[#FF5A36] shrink-0 mt-0.5">
                                    0{i + 1}
                                  </span>
                                  <span>{rec}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ================= 2. CLINICAL DIMENSIONS — WHITE ================= */}
          <section id="concerns" className="border-b border-black/[0.07] bg-white py-16 sm:py-24">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="max-w-2xl mb-12">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A36] mb-3">
                  Clinical Dimensions
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                  What GlowDx reads on your skin.
                </h2>
                <p className="text-neutral-600 mt-4 text-base sm:text-lg">
                  Instead of vague beauty scores, GlowDx evaluates distinct dermatological markers and connects them to evidence-backed ingredients.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CONCERN_BENTO.map((item) => (
                  <div
                    key={item.num}
                    className={`${item.span} group relative bg-[#FAF9F6] rounded-3xl border border-black/[0.08] p-7 hover:border-[#0F3D2E] transition-all duration-300 hover:shadow-[0_20px_40px_-24px_rgba(15,61,46,0.25)] flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <span className="font-mono text-xs font-bold text-neutral-400">
                          {item.num} / DIMENSION
                        </span>
                        <span className="text-xs font-semibold bg-[#E6F4EA] text-[#0F3D2E] px-3 py-1 rounded-full">
                          {item.tag}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-bold tracking-tight mb-3">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    <div className="mt-8 pt-4 border-t border-black/[0.06] flex items-center justify-between text-xs font-semibold text-[#0F3D2E]">
                      <span>{item.stat}</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================= 3. INGREDIENT INTELLIGENCE — #F4F2EC ================= */}
          <section id="actives" className="border-b border-black/[0.07] bg-[#F4F2EC] py-16 sm:py-24">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0F3D2E] mb-3">
                    Ingredient Intelligence
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                    Actives matched to real concerns.
                  </h2>
                </div>
                <p className="text-sm text-neutral-500 max-w-sm">
                  Tap any active to inspect how it works, ideal pH range, timing, and what it pairs with safely.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 lg:sticky lg:top-24">
                  {(() => {
                    const featured = ACTIVES_LIBRARY[activeIdx];
                    return (
                      <div className="group relative overflow-hidden rounded-3xl border border-black/[0.08] bg-white shadow-[0_24px_60px_-30px_rgba(11,18,16,0.25)]">
                        <div className="relative h-64 sm:h-72 overflow-hidden bg-gradient-to-br from-[#0F3D2E] to-[#1D4E42]">
                          <img
                            src={featured.image}
                            alt={featured.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                            <span className="bg-white/95 text-[#0F3D2E] text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-sm">
                              {featured.strength}
                            </span>
                            <span className="bg-black/65 backdrop-blur-md text-white text-[11px] font-mono px-3 py-1.5 rounded-full border border-white/20">
                              {featured.ph}
                            </span>
                          </div>

                          <div className="absolute bottom-4 left-5 right-5 text-white">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF8A68] mb-1">
                              {featured.target}
                            </p>
                            <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                              {featured.name}
                            </h3>
                          </div>
                        </div>

                        <div className="p-6 space-y-5">
                          <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                            {featured.role}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                            <div className="rounded-2xl bg-[#FAF9F6] border border-black/[0.06] p-3.5">
                              <span className="block text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-1">
                                Best Timing
                              </span>
                              <span className="text-sm font-semibold text-[#0F3D2E]">
                                {featured.timing}
                              </span>
                            </div>
                            <div className="rounded-2xl bg-[#FAF9F6] border border-black/[0.06] p-3.5">
                              <span className="block text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-1">
                                pH Range
                              </span>
                              <span className="text-sm font-mono font-semibold text-[#0B1210]">
                                {featured.ph}
                              </span>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-[#E6F4EA] p-4">
                            <span className="block text-[10px] uppercase tracking-wider text-[#0F3D2E] font-bold mb-2">
                              ✓ Pairs safely with
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {featured.pairsWith.map((pair) => (
                                <span
                                  key={pair}
                                  className="bg-white text-[#0F3D2E] text-xs font-semibold px-2.5 py-1 rounded-full"
                                >
                                  {pair}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-2xl bg-[#FFF0EC] border border-[#FF5A36]/20 p-4">
                            <span className="block text-[10px] uppercase tracking-wider text-[#C43E22] font-bold mb-1">
                              ⚠ Avoid mixing directly with
                            </span>
                            <p className="text-xs sm:text-sm font-medium text-[#5A2216]">
                              {featured.avoidWith}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="lg:col-span-7 space-y-4">
                  {ACTIVES_LIBRARY.map((act, idx) => {
                    const isSelected = idx === activeIdx;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        className={`w-full text-left rounded-3xl border p-4 sm:p-5 transition-all duration-300 cursor-pointer flex flex-col sm:flex-row gap-5 items-stretch sm:items-center ${
                          isSelected
                            ? 'border-[#0F3D2E] bg-white shadow-[0_16px_36px_-24px_rgba(15,61,46,0.45)]'
                            : 'border-black/[0.08] bg-white/70 hover:border-[#0F3D2E]/50 hover:bg-white'
                        }`}
                      >
                        <div className="relative w-full sm:w-32 h-32 sm:h-28 rounded-2xl overflow-hidden shrink-0 bg-gradient-to-br from-[#0F3D2E] to-[#1D4E42]">
                          <img
                            src={act.image}
                            alt={act.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                          <span className="absolute top-2 left-2 bg-black/65 text-white text-[10px] font-mono px-2 py-0.5 rounded-full">
                            0{idx + 1}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                                isSelected
                                  ? 'bg-[#0F3D2E] text-white'
                                  : 'bg-[#E6F4EA] text-[#0F3D2E]'
                              }`}
                            >
                              {act.strength}
                            </span>
                            <span className="text-xs font-semibold text-[#FF5A36]">
                              {act.target}
                            </span>
                          </div>

                          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0B1210] mb-1">
                            {act.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-neutral-600 line-clamp-2">
                            {act.role}
                          </p>

                          <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="font-mono text-neutral-500">{act.timing}</span>
                            <span
                              className={`font-bold ${
                                isSelected ? 'text-[#0F3D2E]' : 'text-neutral-400'
                              }`}
                            >
                              {isSelected ? '● Currently viewing' : 'View details →'}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  <div className="rounded-2xl border border-black/[0.06] bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-600">
                    <span>
                      💡 <strong>Rule of thumb:</strong> introduce one new active every 2 weeks and always keep a barrier moisturizer + SPF in your routine.
                    </span>
                    <a
                      href="#faq"
                      className="font-semibold text-[#0F3D2E] underline underline-offset-2"
                    >
                      Read safety FAQ →
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between lg:hidden text-xs text-neutral-500">
                <span>Tap any card above to switch the featured active.</span>
                <span className="font-mono">
                  0{activeIdx + 1} / 0{ACTIVES_LIBRARY.length}
                </span>
              </div>
            </div>
          </section>

          {/* ================= 4. SIMPLE PROTOCOL — #0F3D2E ================= */}
          <section id="how" className="border-b border-white/10 bg-[#0F3D2E] py-16 text-white sm:py-24">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF8A68] mb-3">
                    Simple Protocol
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                    Three steps. Zero guesswork.
                  </h2>
                </div>
                <p className="text-sm text-white/65 max-w-sm">
                  Select a step to see what happens inside GlowDx — from portrait capture to your final AM/PM ritual.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-4">
                  {STEPS.map((s, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <button
                        key={s.n}
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        className={`w-full text-left rounded-3xl border p-6 transition-all duration-300 cursor-pointer flex items-start gap-5 ${
                          isActive
                            ? 'border-[#FF8A68] bg-white/[0.10] shadow-[0_18px_40px_-24px_rgba(255,90,54,0.45)]'
                            : 'border-white/12 bg-white/[0.04] hover:border-white/30 hover:bg-white/[0.07]'
                        }`}
                      >
                        <span
                          className={`font-display text-4xl font-extrabold shrink-0 leading-none ${
                            isActive ? 'text-[#FF8A68]' : 'text-white/25'
                          }`}
                        >
                          {s.n}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#34D399]">
                              {s.label}
                            </span>
                            <span className="text-[10px] font-mono text-white/45">{s.time}</span>
                          </div>
                          <h3 className="font-display text-xl font-bold text-white mb-1.5">
                            {s.title}
                          </h3>
                          <p className="text-sm text-white/70 leading-relaxed">{s.desc}</p>
                          {isActive && (
                            <ul className="mt-4 space-y-2 pt-3 border-t border-white/15">
                              {s.checks.map((c) => (
                                <li key={c} className="flex items-center gap-2 text-xs text-white/80">
                                  <span className="w-4 h-4 rounded-full bg-[#34D399]/20 text-[#34D399] text-[10px] font-bold flex items-center justify-center">
                                    ✓
                                  </span>
                                  {c}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-7">
                  {(() => {
                    const current = STEPS[activeStep];
                    return (
                      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.05] backdrop-blur-sm shadow-[0_24px_60px_-30px_rgba(0,0,0,0.65)]">
                        <div className="relative h-72 sm:h-80 overflow-hidden bg-gradient-to-br from-[#1D4E42] to-[#0B241C]">
                          <img
                            src={current.image}
                            alt={current.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-85"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                          <div className="absolute inset-4 pointer-events-none">
                            <span className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-white/80" />
                            <span className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-white/80" />
                            <span className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-white/80" />
                            <span className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-white/80" />
                            {activeStep === 1 && (
                              <div className="absolute inset-x-0 h-0.5 bg-[#FF5A36] shadow-[0_0_18px_#FF5A36] animate-laser" />
                            )}
                          </div>

                          <div className="absolute top-5 left-5">
                            <span className="bg-black/70 backdrop-blur-md text-white text-[11px] font-mono px-3 py-1 rounded-full border border-white/20">
                              STEP {current.n} · {current.label.toUpperCase()}
                            </span>
                          </div>

                          <div className="absolute bottom-5 left-6 right-6 text-white">
                            <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                              {current.title}
                            </h3>
                          </div>
                        </div>

                        <div className="p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF8A68] mb-2">
                              What happens
                            </p>
                            <p className="text-sm text-white/80 leading-relaxed mb-4">
                              {current.desc}
                            </p>
                            <div className="space-y-2">
                              {current.checks.map((c) => (
                                <div
                                  key={c}
                                  className="flex items-center gap-2 text-xs font-medium text-white/80"
                                >
                                  <span className="w-4 h-4 rounded-full bg-[#34D399]/20 text-[#34D399] text-[10px] font-bold flex items-center justify-center shrink-0">
                                    ✓
                                  </span>
                                  {c}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 flex flex-col justify-between">
                            {activeStep === 0 && (
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/45 block mb-2">
                                  Framing Guide
                                </span>
                                <div className="relative h-28 rounded-xl bg-white/5 border border-white/10 grid place-items-center">
                                  <div className="w-16 h-20 rounded-full border-2 border-dashed border-[#34D399]/60" />
                                  <span className="absolute bottom-2 text-[10px] font-mono text-white/50">
                                    face centered · even light
                                  </span>
                                </div>
                              </div>
                            )}

                            {activeStep === 1 && (
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/45 block mb-2">
                                  Live Signal Readout
                                </span>
                                <div className="space-y-2.5">
                                  {[
                                    ['Texture & Pores', '74%'],
                                    ['Redness Index', '62%'],
                                    ['Barrier Hydration', '58%'],
                                    ['Tone Uniformity', '81%'],
                                  ].map(([k, v]) => (
                                    <div key={k} className="flex items-center justify-between text-xs">
                                      <span className="text-white/65">{k}</span>
                                      <span className="font-mono font-bold text-[#34D399]">{v}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {activeStep === 2 && (
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/45 block mb-2">
                                  Output Preview
                                </span>
                                <div className="flex items-center justify-between mb-3">
                                  <span className="text-xs font-semibold text-white/75">Skin Score</span>
                                  <span className="font-display text-lg font-extrabold text-[#34D399]">78/100</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#34D399]/20 text-[#34D399]">
                                    AM Ritual
                                  </span>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF5A36]/20 text-[#FF8A68]">
                                    PM Ritual
                                  </span>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/10">
                                    4 concerns
                                  </span>
                                </div>
                              </div>
                            )}

                            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-white/40">
                              <span>Unbranded visual · illustrative</span>
                              <span className="font-mono">0{activeStep + 1}/03</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between text-xs text-white/50 lg:hidden">
                <span>Tap a step above to preview it.</span>
                <span className="font-mono">0{activeStep + 1} / 03</span>
              </div>
            </div>
          </section>

          {/* ================= 5. THE GLOWDX STANDARD — WHITE ================= */}
          <section id="trust" className="border-b border-black/[0.07] bg-white py-16 sm:py-24">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <div className="lg:col-span-5 lg:sticky lg:top-24">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FF5A36] mb-4">
                    The GlowDx Standard
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] text-[#0B1210] mb-5">
                    Built on transparency,{' '}
                    <span className="font-serif-italic font-normal text-[#0F3D2E]">
                      not trends.
                    </span>
                  </h2>
                  <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-8 max-w-md">
                    Skin tech should never hide behind vague scores or paywalls. Every GlowDx reading is
                    structured, explainable, and handled with restraint.
                  </p>

                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-black/10 mb-8">
                    <div>
                      <p className="font-display text-2xl font-extrabold text-[#0B1210]">0</p>
                      <p className="text-[11px] text-neutral-500">Accounts required</p>
                    </div>
                    <div>
                      <p className="font-display text-2xl font-extrabold text-[#0B1210]">0</p>
                      <p className="text-[11px] text-neutral-500">Images stored</p>
                    </div>
                    <div>
                      <p className="font-display text-2xl font-extrabold text-[#FF5A36]">100%</p>
                      <p className="text-[11px] text-neutral-500">Browser preview</p>
                    </div>
                  </div>

                  <a
                    href="#faq"
                    className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#FAF9F6] px-5 py-2.5 text-xs font-semibold text-[#0B1210] hover:border-[#0F3D2E] transition"
                  >
                    Read privacy &amp; safety FAQ <span>→</span>
                  </a>
                </div>

                <div className="lg:col-span-7 space-y-3.5">
                  {STANDARD_LEDGER.map((item) => (
                    <div
                      key={item.num}
                      className="group relative rounded-3xl border border-black/[0.08] bg-[#FAF9F6] p-5 sm:p-6 transition-all duration-300 hover:border-[#0F3D2E] hover:bg-white hover:shadow-[0_16px_36px_-24px_rgba(15,61,46,0.3)]"
                    >
                      <div className="flex items-start gap-5">
                        <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F3D2E]/20 group-hover:text-[#FF5A36] transition-colors shrink-0 leading-none">
                          {item.num}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <h3 className="font-display text-xl font-bold text-[#0B1210]">
                              {item.title}
                            </h3>
                            <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E6F4EA] text-[#0F3D2E] border border-black/[0.05]">
                              {item.tag}
                            </span>
                          </div>
                          <p className="text-sm text-neutral-600 leading-relaxed">{item.desc}</p>
                          <p className="mt-2.5 text-xs text-neutral-500 border-t border-black/[0.06] pt-2.5">
                            {item.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="rounded-2xl border border-black/[0.08] bg-[#FAF9F6] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-neutral-600">
                    <span>
                      <strong className="text-[#0B1210]">GlowDx Promise:</strong> No login · No paywall · No medical overclaim
                    </span>
                    <span className="font-mono text-[#0F3D2E] font-semibold">COSMETIC INTELLIGENCE ONLY</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================= 6. FAQ — #F4F2EC ================= */}
          <section id="faq" className="border-b border-black/[0.07] bg-[#F4F2EC] py-16 sm:py-24">
            <div className="mx-auto max-w-4xl px-5 sm:px-8">
              <div className="text-center mb-12">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0F3D2E] mb-3">
                  Questions
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Everything you should know.
                </h2>
              </div>

              <div className="space-y-4">
                {FAQS.map((faq, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-black/[0.08] overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-display font-bold text-base sm:text-lg cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <span className="text-xl text-[#0F3D2E] shrink-0">
                        {openFaq === i ? '−' : '+'}
                      </span>
                    </button>
                    {openFaq === i && (
                      <div className="px-6 pb-6 text-sm sm:text-base text-neutral-600 leading-relaxed border-t border-black/[0.05] pt-4">
                        {faq.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================= 7. FINAL CTA — WHITE ================= */}
          <section className="bg-white py-16 sm:py-24">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0B1210] text-white px-6 py-14 sm:px-14 sm:py-20 text-center">
                <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-[#FF5A36]/20 blur-[100px]" />
                <div className="relative">
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#FF5A36] mb-4">
                    Start Your Skin Reading
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight max-w-2xl mx-auto mb-4">
                    Know your skin.{' '}
                    <span className="font-serif-italic font-normal text-[#FF5A36]">
                      Build your protocol.
                    </span>
                  </h2>
                  <p className="text-white/70 max-w-md mx-auto mb-8 text-sm sm:text-base">
                    One portrait. Instant clarity. No sign-up, no payment, no fluff.
                  </p>
                  <div className="flex flex-wrap justify-center gap-4">
                    <a
                      href="#scanner"
                      className="bg-[#FF5A36] hover:bg-[#E04826] text-white font-semibold px-7 py-3.5 rounded-full transition shadow-lg shadow-[#FF5A36]/25"
                    >
                      Scan My Skin Now →
                    </a>
                    <button
                      onClick={loadDemo}
                      className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3.5 rounded-full border border-white/15 transition cursor-pointer"
                    >
                      View Sample Report
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ================= FOOTER — DEEP INK ================= */}
      <footer className="border-t border-white/10 bg-[#0B1210] py-10 text-white/60">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#FF5A36] text-white flex items-center justify-center text-xs font-bold">
              ✦
            </span>
            <span className="font-display font-bold text-white">GlowDx</span>
            <span>· Clinical Skin Intelligence</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-white/55">
            <a
              href={pathForPage('legal')}
              onClick={(e) => {
                e.preventDefault();
                setPage('legal');
              }}
              className="hover:text-white transition cursor-pointer"
            >
              Privacy · Terms · Disclaimer
            </a>
            <span className="w-px h-3 bg-white/15" />
            <button
              onClick={clearAllLocal}
              className="hover:text-white transition cursor-pointer"
            >
              Clear saved scans &amp; routine
            </button>
          </div>

          <p className="text-xs text-neutral-500 mb-4">
            GlowDx is designed &amp; built by{" "}
            <a
              href="https://jenishbuilds.github.io/jb-portfolio/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white hover:text-[#FF5A36] transition underline underline-offset-2"
            >
              JB · Jenish Bhimbha
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}