import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  Cloud,
  Shield,
  Settings,
  Briefcase,
  BarChart,
  Code,
  Infinity,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Trophy,
  BookOpen,
  Clock,
  Award,
  Search,
  Download,
  Loader2,
  RefreshCw,
  GraduationCap,
  Target,
  ListChecks,
  Sparkles,
  FileCheck2,
  LogOut,
  Layers,
  Home,
  ShieldCheck,
  X,
  Menu,
  LayoutDashboard,
} from 'lucide-react';
import { CATEGORIES } from './constants';
import { RoleShowcase } from './showcase';
import { ViewState, Category, Certification, Question } from './types';

const ICON_MAP: Record<string, any> = {
  Cloud,
  Shield,
  Settings,
  Briefcase,
  BarChart,
  Code,
  Infinity,
};

const TOTAL_QUESTIONS = 50;
const PASS_PERCENT = 70;

const LEVEL_STYLES: Record<Certification['level'], string> = {
  Beginner: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Intermediate: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Advanced: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

const pageMotion = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
};

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function LevelBadge({ level }: { level: Certification['level'] }) {
  return <span className={`badge ${LEVEL_STYLES[level]}`}>{level}</span>;
}

function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5 cursor-pointer group">
      <div className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors">
        <GraduationCap className="w-5 h-5" />
      </div>
      <div className="text-left leading-tight">
        <div className="font-display font-bold text-[17px] text-ink-900">Certification</div>
        <div className="text-[11px] font-medium text-ink-500">by vins cloud</div>
      </div>
    </button>
  );
}

type Crumb = { label: string; onClick?: () => void };

function Breadcrumbs({ items, dark = false }: { items: Crumb[]; dark?: boolean }) {
  return (
    <nav className={`flex items-center flex-wrap gap-1.5 text-sm ${dark ? 'text-brand-100/70' : 'text-ink-500'}`}>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className={`w-3.5 h-3.5 ${dark ? 'text-brand-200/40' : 'text-ink-300'}`} />}
          {item.onClick ? (
            <button onClick={item.onClick} className={`transition-colors cursor-pointer flex items-center gap-1 ${dark ? 'hover:text-white' : 'hover:text-brand-600'}`}>
              {i === 0 && <Home className="w-3.5 h-3.5" />}
              {item.label}
            </button>
          ) : (
            <span className={`font-medium line-clamp-1 ${dark ? 'text-white' : 'text-ink-800'}`}>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* App shell                                                           */
/* ------------------------------------------------------------------ */

export default function App() {
  const [view, setView] = useState<ViewState>({ type: 'home' });
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const currentCategory = useMemo(() => {
    if (view.type === 'category' || view.type === 'certification' || view.type === 'exam') {
      return CATEGORIES.find(c => c.id === view.categoryId);
    }
    return null;
  }, [view]);

  const currentCert = useMemo(() => {
    if ((view.type === 'certification' || view.type === 'exam') && currentCategory) {
      return currentCategory.certifications.find(c => c.id === view.certId);
    }
    return null;
  }, [view, currentCategory]);


  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const goHome = () => setView({ type: 'home' });

  const handleBack = () => {
    if (view.type === 'category') setView({ type: 'home' });
    else if (view.type === 'certification') setView({ type: 'category', categoryId: view.categoryId });
    else if (view.type === 'exam') setView({ type: 'certification', categoryId: view.categoryId, certId: view.certId });
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (value && view.type !== 'home' && view.type !== 'exam') setView({ type: 'home' });
  };

  const inExam = view.type === 'exam';

  const activeCategoryId = view.type === 'home' ? null : view.categoryId;

  return (
    <div className="min-h-screen bg-ink-50 text-ink-900 font-sans selection:bg-brand-100">
      {!inExam && (
        <Sidebar
          activeCategoryId={activeCategoryId}
          isHome={view.type === 'home'}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          onHome={() => { goHome(); setMenuOpen(false); }}
          onSelectCategory={(id) => { setView({ type: 'category', categoryId: id }); setMenuOpen(false); }}
        />
      )}

      <div className={`min-h-screen flex flex-col ${inExam ? '' : 'lg:pl-64'}`}>
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-ink-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 gap-4">
            <div className={`flex items-center gap-3 ${inExam ? '' : 'lg:hidden'}`}>
              {!inExam && (
                <button onClick={() => setMenuOpen(true)} className="p-2 -ml-2 rounded-md text-ink-600 hover:bg-ink-100 cursor-pointer" aria-label="Open menu">
                  <Menu className="w-5 h-5" />
                </button>
              )}
              <Logo onClick={goHome} />
            </div>

            {!inExam && (
              <div className="hidden md:flex items-center flex-1 max-w-lg">
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                  <input
                    type="text"
                    placeholder="Search certifications, e.g. AWS, Azure, CISSP"
                    className="w-full bg-ink-50 border border-ink-200 rounded-lg py-2 pl-9 pr-9 text-sm focus:outline-none focus:bg-white focus:border-brand-400 focus:ring-4 focus:ring-brand-100 transition-all placeholder:text-ink-400"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 ml-auto">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-brand-50 to-violet-50 text-brand-700 ring-1 ring-brand-100 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> AI-powered practice
              </span>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-white flex items-center justify-center text-sm font-bold shadow-sm" title="Student">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          {view.type === 'home' && (
            <HomeView
              searchQuery={searchQuery}
              onSearch={setSearchQuery}
              onSelectCategory={(id) => setView({ type: 'category', categoryId: id })}
              onSelectCert={(catId, certId) => setView({ type: 'certification', categoryId: catId, certId })}
            />
          )}

          {view.type === 'category' && currentCategory && (
            <CategoryView
              category={currentCategory}
              onHome={goHome}
              onSelectCert={(id) => setView({ type: 'certification', categoryId: currentCategory.id, certId: id })}
            />
          )}

          {view.type === 'certification' && currentCategory && currentCert && (
            <CertificationView
              category={currentCategory}
              certification={currentCert}
              onHome={goHome}
              onBack={handleBack}
              onStartExam={() => setView({ type: 'exam', categoryId: currentCategory.id, certId: currentCert.id })}
            />
          )}

          {view.type === 'exam' && currentCategory && currentCert && (
            <ExamView certification={currentCert} onBack={handleBack} />
          )}
        </AnimatePresence>
      </main>

      {!inExam && <Footer onHome={goHome} />}
      </div>
    </div>
  );
}

function Sidebar({
  activeCategoryId,
  isHome,
  open,
  onClose,
  onHome,
  onSelectCategory,
}: {
  activeCategoryId: string | null;
  isHome: boolean;
  open: boolean;
  onClose: () => void;
  onHome: () => void;
  onSelectCategory: (id: string) => void;
}) {
  const totalCerts = CATEGORIES.reduce((n, c) => n + c.certifications.length, 0);
  const item = (active: boolean) =>
    `w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
      active ? 'bg-white/10 text-white ring-1 ring-white/10' : 'text-brand-100/70 hover:text-white hover:bg-white/5'
    }`;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-ink-900/50 backdrop-blur-sm lg:hidden transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-brand-950 text-white flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
        <div className="relative h-16 px-5 flex items-center justify-between border-b border-white/10">
          <button onClick={onHome} className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-400 to-violet-600 flex items-center justify-center shadow-lg shadow-brand-900/50">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="text-left leading-tight">
              <div className="font-display font-bold text-[16px]">Certification</div>
              <div className="text-[11px] text-brand-200/60">by vins cloud</div>
            </div>
          </button>
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-md text-brand-100/70 hover:bg-white/10 cursor-pointer" aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="relative flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div className="space-y-1">
            <button onClick={onHome} className={item(isHome)}>
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </button>
          </div>

          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-200/40">Domains</p>
            <div className="space-y-1">
              {CATEGORIES.map(cat => {
                const Icon = ICON_MAP[cat.icon] || Cloud;
                const active = activeCategoryId === cat.id;
                return (
                  <button key={cat.id} onClick={() => onSelectCategory(cat.id)} className={item(active)}>
                    <Icon className={`w-4 h-4 ${active ? 'text-brand-300' : ''}`} />
                    <span className="flex-1 text-left truncate">{cat.name}</span>
                    <span className={`text-[11px] px-1.5 py-0.5 rounded ${active ? 'bg-brand-500 text-white' : 'bg-white/5 text-brand-200/60'}`}>
                      {cat.certifications.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="relative p-4">
          <div className="rounded-xl bg-gradient-to-br from-brand-600 to-violet-700 p-4 ring-1 ring-white/10">
            <Trophy className="w-5 h-5 text-amber-300" />
            <p className="text-sm font-semibold mt-2">{totalCerts} practice tracks</p>
            <p className="text-xs text-brand-100/80 mt-0.5">Pass with {PASS_PERCENT}% to earn your certificate.</p>
          </div>
        </div>
      </aside>
    </>
  );
}

function Footer({ onHome }: { onHome: () => void }) {
  return (
    <footer className="bg-white border-t border-ink-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 space-y-4">
            <Logo onClick={onHome} />
            <p className="text-sm text-ink-500 max-w-sm leading-relaxed">
              Professional practice exams for cloud, security and IT certifications, with AI-generated questions and live exam updates.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink-900 mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm text-ink-500">
              <li><button onClick={onHome} className="hover:text-brand-600 cursor-pointer">Browse all</button></li>
              <li><a href="#" className="hover:text-brand-600">Newest</a></li>
              <li><a href="#" className="hover:text-brand-600">Popular</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink-900 mb-4">Support</h3>
            <ul className="space-y-2.5 text-sm text-ink-500">
              <li><a href="#" className="hover:text-brand-600">Help center</a></li>
              <li><a href="#" className="hover:text-brand-600">Contact us</a></li>
              <li><a href="#" className="hover:text-brand-600">FAQ</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-ink-100 flex flex-col sm:flex-row justify-between gap-3 text-xs text-ink-400">
          <span>© 2026 Certification Center by Havins Technologies. All rights reserved by vins cloud.</span>
          <span>Practice exams are for preparation purposes only.</span>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Logos                                                               */
/* ------------------------------------------------------------------ */

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons';
const devicon = (name: string, variant = 'original') => `${DEVICON}/${name}/${name}-${variant}.svg`;

const VENDOR_LOGOS: Record<string, string> = {
  'Amazon Web Services': devicon('amazonwebservices', 'original-wordmark'),
  Microsoft: devicon('azure'),
  'Google Cloud': devicon('googlecloud'),
  Docker: devicon('docker'),
  CNCF: devicon('kubernetes'),
  GitHub: devicon('github'),
  HashiCorp: devicon('terraform'),
  'Red Hat': devicon('redhat'),
  Apache: devicon('maven'),
  CloudBees: devicon('jenkins'),
  Oracle: devicon('oracle'),
};

// Product-specific logos where they say more than the vendor logo
const CERT_LOGOS: Record<string, string> = {
  ansible: devicon('ansible'),
  github: devicon('githubactions'),
  'java-se': devicon('java'),
};

function logoFor(certId: string, provider: string): string | undefined {
  return CERT_LOGOS[certId] || VENDOR_LOGOS[provider];
}

function CertLogo({ certId, provider, size = 'md' }: { certId?: string; provider: string; size?: 'sm' | 'md' | 'lg' }) {
  const [failed, setFailed] = useState(false);
  const src = certId ? logoFor(certId, provider) : VENDOR_LOGOS[provider];
  const box = size === 'lg' ? 'w-16 h-16 rounded-2xl p-3' : size === 'sm' ? 'w-8 h-8 rounded-lg p-1.5' : 'w-12 h-12 rounded-xl p-2.5';

  if (!src || failed) {
    return <VendorMark provider={provider} size={size} />;
  }
  return (
    <div className={`${box} bg-white ring-1 ring-ink-200 shadow-sm flex items-center justify-center flex-shrink-0`}>
      <img src={src} alt={`${provider} logo`} className="w-full h-full object-contain" loading="lazy" onError={() => setFailed(true)} />
    </div>
  );
}

const ALL_VENDORS = Array.from(new Set(CATEGORIES.flatMap(c => c.certifications.map(x => x.provider))));

function HomeView({
  searchQuery,
  onSearch,
  onSelectCategory,
  onSelectCert,
}: {
  searchQuery: string;
  onSearch: (q: string) => void;
  onSelectCategory: (id: string) => void;
  onSelectCert: (catId: string, certId: string) => void;
}) {
  const totalCerts = CATEGORIES.reduce((n, c) => n + c.certifications.length, 0);
  const providers = new Set(CATEGORIES.flatMap(c => c.certifications.map(x => x.provider))).size;


  const groups = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return CATEGORIES
      .map(cat => ({
        cat,
        certs: cat.certifications.filter(c =>
          !q || c.name.toLowerCase().includes(q) || c.provider.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q)
        ),
      }))
      .filter(g => g.certs.length > 0);
  }, [searchQuery]);
  const visibleCount = groups.reduce((n, g) => n + g.certs.length, 0);

  return (
    <motion.div {...pageMotion}>
      {/* Hero */}
      <div className="px-4 sm:px-6 lg:px-8 pt-6">
      <section className="relative max-w-7xl mx-auto rounded-2xl bg-gradient-to-br from-brand-600 via-brand-800 to-brand-950 text-white overflow-hidden shadow-xl shadow-brand-900/20">
        <div className="absolute inset-0 bg-grid" />
        <div className="absolute -top-32 -right-24 w-[480px] h-[480px] bg-violet-500/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-20 w-[380px] h-[380px] bg-sky-400/20 rounded-full blur-3xl" />
        <div className="relative px-6 sm:px-10 md:px-10 py-7 md:py-9">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 ring-1 ring-white/15 text-xs font-medium text-brand-100">
              <ShieldCheck className="w-3.5 h-3.5" /> Trusted certification preparation
            </span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight">
              Prepare for your next IT certification with confidence
            </h1>
            <p className="text-sm md:text-base text-brand-100/80 leading-relaxed max-w-2xl">
              Practice cloud, security and IT exams with realistic, scenario-based questions, see the latest exam changes, and earn a certificate of completion when you pass.
            </p>
            <div className="relative max-w-xl md:hidden">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
              <input
                type="text"
                placeholder="Search certifications..."
                className="w-full bg-white text-ink-900 rounded-lg py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-4 focus:ring-brand-400/40"
                value={searchQuery}
                onChange={(e) => onSearch(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-3 pt-0">
              <a href="#paths" className="btn bg-white text-brand-950 hover:bg-brand-50 px-5 py-2">
                Browse certifications <ArrowRight className="w-4 h-4" />
              </a>
              <a href="#how" className="btn text-white ring-1 ring-white/25 hover:bg-white/10 px-5 py-2">
                How it works
              </a>
            </div>
          </div>

          <dl className="mt-7 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden ring-1 ring-white/10">
            {[
              { label: 'Certification tracks', value: totalCerts },
              { label: 'Technology domains', value: CATEGORIES.length },
              { label: 'Vendors covered', value: providers },
              { label: 'Questions per exam', value: TOTAL_QUESTIONS },
            ].map(s => (
              <div key={s.label} className="bg-brand-950/40 backdrop-blur px-5 py-3">
                <dt className="text-xs text-brand-200/70">{s.label}</dt>
                <dd className="mt-0.5 text-2xl font-display font-bold">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Vendor logo strip */}
        <section className="pt-10">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-ink-400">
            Certifications from {ALL_VENDORS.length} leading vendors
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {ALL_VENDORS.map(v => (
              <button
                key={v}
                onClick={() => onSearch(searchQuery === v ? '' : v)}
                className={`flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border bg-white text-sm font-medium transition-all cursor-pointer ${
                  searchQuery === v ? 'border-brand-500 ring-4 ring-brand-100 text-brand-700' : 'border-ink-200 text-ink-700 hover:border-brand-300'
                }`}
              >
                <CertLogo provider={v} size="sm" />
                {v}
              </button>
            ))}
          </div>
        </section>

        {/* Role-based showcase (display only) */}
        <RoleShowcase />

        {/* Search results (only while searching / filtering by vendor) */}
        {searchQuery && (
          <section className="pt-14 space-y-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Search results</p>
                <h2 className="text-2xl font-bold mt-1">
                  {visibleCount} certification{visibleCount === 1 ? '' : 's'} for “{searchQuery}”
                </h2>
              </div>
              <button onClick={() => onSearch('')} className="btn-secondary">Clear</button>
            </div>
            {visibleCount === 0 ? (
              <div className="card p-10 text-center text-ink-500 text-sm">
                No certifications found. Try a vendor name like “AWS” or “Microsoft”.
              </div>
            ) : (
              <div className="card divide-y divide-ink-100">
                {groups.flatMap(({ cat, certs }) => certs.map(cert => (
                  <button
                    key={cert.id}
                    onClick={() => onSelectCert(cat.id, cert.id)}
                    className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-brand-50/50 transition-colors cursor-pointer group"
                  >
                    <CertLogo certId={cert.id} provider={cert.provider} />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-ink-900 group-hover:text-brand-700 truncate">{cert.name}</div>
                      <div className="text-sm text-ink-500">{cert.provider} · {cat.name}</div>
                    </div>
                    <LevelBadge level={cert.level} />
                    <ChevronRight className="w-4 h-4 text-ink-400" />
                  </button>
                )))}
              </div>
            )}
          </section>
        )}

        {/* How it works */}
        <section id="how" className="pt-24 scroll-mt-20">
          <div className="text-center max-w-2xl mx-auto">
            <p className="eyebrow">How it works</p>
            <h2 className="text-3xl font-bold mt-1">From practice to proof in three steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
            {[
              { icon: Layers, title: 'Pick a certification', text: 'Choose from cloud, security, DevOps, data and more, across all major vendors.' },
              { icon: ListChecks, title: 'Take a 50-question exam', text: 'Answer scenario-based questions with an explanation after every answer.' },
              { icon: Award, title: 'Earn your certificate', text: `Score ${PASS_PERCENT}% or higher to unlock a downloadable PDF certificate.` },
            ].map((step, i) => (
              <div key={step.title} className="card p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-ink-900 text-white flex items-center justify-center">
                    <step.icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-ink-400">STEP {i + 1}</span>
                </div>
                <h3 className="font-bold text-lg mt-4">{step.title}</h3>
                <p className="text-sm text-ink-500 mt-1.5 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Category                                                            */
/* ------------------------------------------------------------------ */

const VENDOR_COLORS = [
  'from-orange-400 to-amber-600',
  'from-sky-400 to-blue-600',
  'from-emerald-400 to-teal-600',
  'from-violet-400 to-purple-600',
  'from-rose-400 to-pink-600',
  'from-cyan-400 to-indigo-600',
];

function vendorInitials(provider: string) {
  const words = provider.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words.slice(0, 3).map(w => w[0]).join('').toUpperCase();
}

function VendorMark({ provider, size = 'md' }: { provider: string; size?: 'sm' | 'md' | 'lg' }) {
  const hash = Array.from(provider).reduce((h, ch) => h + ch.charCodeAt(0), 0);
  const color = VENDOR_COLORS[hash % VENDOR_COLORS.length];
  const dims = size === 'lg' ? 'w-16 h-16 text-lg rounded-2xl' : size === 'sm' ? 'w-8 h-8 text-[10px] rounded-lg' : 'w-12 h-12 text-xs rounded-xl';
  return (
    <div className={`${dims} bg-gradient-to-br ${color} text-white font-bold flex items-center justify-center flex-shrink-0 shadow-sm`}>
      {vendorInitials(provider)}
    </div>
  );
}

function CategoryView({ category, onHome, onSelectCert }: { category: Category; onHome: () => void; onSelectCert: (id: string) => void }) {
  const Icon = ICON_MAP[category.icon] || Cloud;
  const [level, setLevel] = useState<'All' | Certification['level']>('All');
  const certs = level === 'All' ? category.certifications : category.certifications.filter(c => c.level === level);
  const levels: ('All' | Certification['level'])[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const vendors = new Set(category.certifications.map(c => c.provider)).size;

  return (
    <motion.div {...pageMotion} className="px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Banner */}
        <div className="relative rounded-2xl bg-gradient-to-br from-brand-600 via-brand-800 to-brand-950 text-white overflow-hidden px-6 sm:px-10 py-9">
          <div className="absolute inset-0 bg-grid" />
          <div className="absolute -top-24 -right-16 w-80 h-80 bg-violet-500/30 rounded-full blur-3xl" />
          <div className="relative space-y-6">
            <Breadcrumbs dark items={[{ label: 'Dashboard', onClick: onHome }, { label: category.name }]} />
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur flex items-center justify-center">
                  <Icon className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold">{category.name}</h1>
                  <p className="text-brand-100/70 mt-1 text-sm">{category.certifications.length} tracks · {vendors} vendor{vendors === 1 ? '' : 's'}</p>
                </div>
              </div>
              <div className="inline-flex p-1 bg-white/10 ring-1 ring-white/15 rounded-xl self-start md:self-auto overflow-x-auto backdrop-blur">
                {levels.map(l => {
                  const count = l === 'All' ? category.certifications.length : category.certifications.filter(c => c.level === l).length;
                  return (
                    <button
                      key={l}
                      onClick={() => setLevel(l)}
                      className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                        level === l ? 'bg-white text-brand-900 shadow-sm' : 'text-brand-100/80 hover:text-white'
                      }`}
                    >
                      {l} <span className={level === l ? 'text-brand-400' : 'text-brand-200/50'}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        {certs.length === 0 ? (
          <div className="card p-12 text-center text-ink-500 text-sm">No {level.toLowerCase()} certifications in this domain yet.</div>
        ) : (
          <div className="card overflow-hidden">
            <div className="hidden md:grid grid-cols-[1fr_120px_170px_120px] gap-4 px-6 py-3 bg-ink-50 border-b border-ink-200 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              <span>Certification</span>
              <span>Level</span>
              <span>Exam</span>
              <span className="text-right">Action</span>
            </div>
            <div className="divide-y divide-ink-100">
              {certs.map((cert, i) => (
                <motion.button
                  key={cert.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => onSelectCert(cert.id)}
                  className="w-full text-left grid grid-cols-1 md:grid-cols-[1fr_120px_170px_120px] gap-3 md:gap-4 items-center px-5 md:px-6 py-4 hover:bg-brand-50/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <CertLogo certId={cert.id} provider={cert.provider} />
                    <div className="min-w-0">
                      <div className="font-semibold text-ink-900 group-hover:text-brand-700 transition-colors leading-snug">{cert.name}</div>
                      <div className="text-xs text-ink-500 mt-0.5">{cert.provider}</div>
                    </div>
                  </div>
                  <div className="flex md:block items-center gap-3 pl-15 md:pl-0">
                    <LevelBadge level={cert.level} />
                    <span className="md:hidden text-xs text-ink-500">{TOTAL_QUESTIONS} questions · 90 min</span>
                  </div>
                  <div className="hidden md:flex items-center gap-3 text-xs text-ink-500">
                    <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {TOTAL_QUESTIONS} Qs</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 90 min</span>
                  </div>
                  <div className="hidden md:flex justify-end">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 px-3 py-1.5 rounded-lg group-hover:bg-brand-600 group-hover:text-white transition-colors">
                      Open <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Certification detail                                                */
/* ------------------------------------------------------------------ */

function LatestUpdates({ certificationName }: { certificationName: string }) {
  const [updates, setUpdates] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUpdates() {
      try {
        const response = await fetch('/api/updates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ certificationName })
        });
        if (!response.ok) {
          throw new Error('Failed to fetch updates from server');
        }
        const data = await response.json();
        setUpdates(data.text || 'No recent updates reported.');
      } catch (error) {
        console.error("Error fetching updates:", error);
        setUpdates("Unable to fetch latest updates at this time.");
      } finally {
        setLoading(false);
      }
    }
    fetchUpdates();
  }, [certificationName]);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-600" /> Latest exam updates
        </h3>
        <span className="text-[11px] font-medium text-ink-400">AI search</span>
      </div>
      <div className="mt-3">
        {loading ? (
          <div className="space-y-2">
            <div className="h-3 bg-ink-100 rounded animate-pulse" />
            <div className="h-3 bg-ink-100 rounded animate-pulse w-11/12" />
            <div className="h-3 bg-ink-100 rounded animate-pulse w-4/5" />
          </div>
        ) : (
          <p className="text-sm text-ink-600 leading-relaxed whitespace-pre-line">{updates}</p>
        )}
      </div>
    </div>
  );
}

function CertificationView({
  category,
  certification,
  onHome,
  onBack,
  onStartExam,
}: {
  category: Category;
  certification: Certification;
  onHome: () => void;
  onBack: () => void;
  onStartExam: () => void;
}) {
  const specs = [
    { icon: BookOpen, label: 'Questions', value: `${TOTAL_QUESTIONS}` },
    { icon: Clock, label: 'Duration', value: '90 minutes' },
    { icon: Target, label: 'Passing score', value: `${PASS_PERCENT}% (${Math.ceil(TOTAL_QUESTIONS * PASS_PERCENT / 100)}/${TOTAL_QUESTIONS})` },
    { icon: ListChecks, label: 'Format', value: 'Multiple choice' },
  ];

  return (
    <motion.div {...pageMotion}>
      <div className="px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative max-w-7xl mx-auto rounded-2xl bg-gradient-to-br from-brand-600 via-brand-800 to-brand-950 text-white overflow-hidden px-6 sm:px-10 py-9">
          <div className="absolute inset-0 bg-grid" />
          <div className="absolute -top-24 -right-16 w-80 h-80 bg-violet-500/30 rounded-full blur-3xl" />
          <div className="relative space-y-7">
            <Breadcrumbs dark items={[
              { label: 'Dashboard', onClick: onHome },
              { label: category.name, onClick: onBack },
              { label: certification.name },
            ]} />
            <div className="flex items-center gap-5">
              <CertLogo certId={certification.id} provider={certification.provider} size="lg" />
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <LevelBadge level={certification.level} />
                  <span className="badge bg-white/10 text-brand-50 ring-white/20">{certification.provider}</span>
                </div>
                <h1 className="text-2xl md:text-4xl font-extrabold leading-tight">{certification.name}</h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="card p-6 md:p-8">
            <h2 className="text-xl font-bold">Exam specifications</h2>
            <dl className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              {specs.map(s => (
                <div key={s.label} className="rounded-lg bg-ink-50 border border-ink-100 p-4">
                  <s.icon className="w-4 h-4 text-brand-600" />
                  <dt className="text-xs text-ink-500 mt-3">{s.label}</dt>
                  <dd className="text-sm font-semibold text-ink-900 mt-0.5">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card p-6 md:p-8">
            <h2 className="text-xl font-bold">What you'll practice</h2>
            <p className="text-sm text-ink-500 mt-1">Questions are generated across the key domains of the official exam guide.</p>
            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['Core infrastructure', 'Security best practices', 'Advanced troubleshooting', 'Enterprise deployment'].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-ink-700 rounded-lg border border-ink-100 px-4 py-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-6 md:p-8">
            <h2 className="text-xl font-bold">Exam rules</h2>
            <ol className="mt-5 space-y-3 text-sm text-ink-600">
              {[
                'Select one answer per question, then verify it to see the explanation.',
                'Answers cannot be changed once verified.',
                `Reach ${PASS_PERCENT}% or more to unlock your certificate of completion.`,
              ].map((rule, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-ink-100 text-ink-600 text-xs font-semibold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                  <span className="pt-0.5">{rule}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 self-start">
          <div className="card p-6">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-display font-extrabold text-ink-900">Free</span>
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 rounded-full px-2.5 py-1">Full access</span>
            </div>
            <p className="text-sm text-ink-500 mt-2">Unlimited attempts. A new question set is generated every time.</p>
            <button onClick={onStartExam} className="btn-primary w-full mt-5 py-3 text-base group">
              Start practice exam <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <ul className="mt-5 pt-5 border-t border-ink-100 space-y-2.5 text-sm text-ink-600">
              <li className="flex items-center gap-2.5"><FileCheck2 className="w-4 h-4 text-ink-400" /> Explanation for every answer</li>
              <li className="flex items-center gap-2.5"><Award className="w-4 h-4 text-ink-400" /> PDF certificate when you pass</li>
              <li className="flex items-center gap-2.5"><GraduationCap className="w-4 h-4 text-ink-400" /> Used by 12k+ learners</li>
            </ul>
          </div>
          <LatestUpdates certificationName={certification.name} />
        </aside>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Exam                                                                */
/* ------------------------------------------------------------------ */

function ExamView({ certification, onBack }: { certification: Certification; onBack: () => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingStep, setLoadingStep] = useState('Initializing...');
  const [loadedCount, setLoadedCount] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<(boolean | null)[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchQuestions() {
      try {
        setLoadingStep('Initializing generation engine...');

        const totalQuestions = TOTAL_QUESTIONS;
        const batchSize = 10;
        const allQuestions: Question[] = [];
        const seenQuestionTexts = new Set<string>();

        const fetchQuestionsBatch = async (start: number, count: number, excludeList: string[], retries = 2): Promise<Question[]> => {
          try {
            const response = await fetch('/api/questions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                certificationName: certification.name,
                count,
                start,
                exclude: excludeList
              })
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.error || 'Failed to fetch questions from server');
            }

            const data = await response.json();
            if (!Array.isArray(data) || data.length === 0) {
              throw new Error("Server returned empty questions batch");
            }
            return data;
          } catch (error) {
            if (retries > 0) {
              console.warn(`Retrying batch ${start}, attempts left: ${retries}`, error);
              await new Promise(resolve => setTimeout(resolve, 1500));
              return fetchQuestionsBatch(start, count, excludeList, retries - 1);
            }
            console.error("Batch generation failed:", error);
            throw error;
          }
        };

        let currentStart = 1;
        let attemptsCount = 0;
        const maxAttempts = 10;

        while (allQuestions.length < totalQuestions && isMounted && attemptsCount < maxAttempts) {
          attemptsCount++;
          const needed = totalQuestions - allQuestions.length;
          const count = Math.min(batchSize, needed);

          setLoadingStep(`Generating questions ${allQuestions.length + 1}–${Math.min(allQuestions.length + count, totalQuestions)} of ${totalQuestions}`);

          const batch = await fetchQuestionsBatch(currentStart, count, allQuestions.map(q => q.text));

          if (!batch || batch.length === 0) {
            console.warn("Batch returned zero questions. Aborting further attempts to avoid hanging.");
            break;
          }

          let newQuestionsAdded = 0;
          for (const q of batch) {
            const normalizedText = q.text.toLowerCase().replace(/[^a-z0-9]/g, '').trim();
            if (!seenQuestionTexts.has(normalizedText)) {
              seenQuestionTexts.add(normalizedText);

              // Shuffle options and update the correct answer index
              const originalOptions = Array.isArray(q.options) ? [...q.options] : [];
              if (originalOptions.length > 0) {
                const originalCorrectIndex = typeof q.correctAnswer === 'number' && q.correctAnswer >= 0 && q.correctAnswer < originalOptions.length
                  ? q.correctAnswer
                  : 0;

                const mappedOptions = originalOptions.map((opt, index) => ({
                  opt,
                  isCorrect: index === originalCorrectIndex
                }));

                // Fisher-Yates shuffle
                for (let i = mappedOptions.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1));
                  const temp = mappedOptions[i];
                  mappedOptions[i] = mappedOptions[j];
                  mappedOptions[j] = temp;
                }

                const shuffledOptions = mappedOptions.map(item => item.opt);
                const newCorrectAnswerIndex = mappedOptions.findIndex(item => item.isCorrect);

                const uniqueId = `q-${allQuestions.length + 1}-${q.id || Math.random().toString(36).substr(2, 9)}`;
                allQuestions.push({
                  ...q,
                  id: uniqueId,
                  options: shuffledOptions,
                  correctAnswer: newCorrectAnswerIndex >= 0 ? newCorrectAnswerIndex : 0
                });
              } else {
                const uniqueId = `q-${allQuestions.length + 1}-${q.id || Math.random().toString(36).substr(2, 9)}`;
                allQuestions.push({
                  ...q,
                  id: uniqueId
                });
              }
              newQuestionsAdded++;
            } else {
              console.warn("Duplicate question detected and skipped:", q.text);
            }
          }

          if (isMounted) setLoadedCount(allQuestions.length);

          if (allQuestions.length >= totalQuestions) {
            break;
          }

          currentStart += count;

          if (newQuestionsAdded === 0) {
            console.warn("No new unique questions could be added in this batch. Incrementing offset to try again.");
            currentStart += 10;
          }
        }

        if (isMounted) {
          if (allQuestions.length < totalQuestions) {
            console.warn(`Only generated ${allQuestions.length} questions, but proceeding.`);
          }
          setQuestions(allQuestions);
          setAnswered(new Array(allQuestions.length).fill(null));
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error generating questions:", error);
        if (isMounted) {
          setLoadError(true);
          setLoadingStep('Question generation failed. Both Groq and Gemini engines are unavailable. Please try again later.');
        }
      }
    }

    fetchQuestions();
    return () => { isMounted = false; };
  }, [certification]);

  const currentQuestion = questions[currentQuestionIndex];

  const handleSubmit = () => {
    if (selectedAnswer === null) return;
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    if (isCorrect) setScore(s => s + 1);
    setAnswered(a => {
      const next = [...a];
      next[currentQuestionIndex] = isCorrect;
      return next;
    });
    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(i => i + 1);
      setSelectedAnswer(null);
      setIsSubmitted(false);
    } else {
      setShowResults(true);
    }
  };

  /* ---------- Loading ---------- */
  if (isLoading) {
    const pct = Math.round((loadedCount / TOTAL_QUESTIONS) * 100);
    return (
      <motion.div {...pageMotion} className="max-w-xl mx-auto px-4 py-24">
        <div className="card p-8 md:p-10 text-center">
          <div className={`w-14 h-14 mx-auto rounded-xl flex items-center justify-center ${loadError ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand-600'}`}>
            {loadError ? <XCircle className="w-7 h-7" /> : <Loader2 className="w-7 h-7 animate-spin" />}
          </div>
          <h2 className="text-2xl font-bold mt-6">{loadError ? 'Unable to prepare your exam' : 'Preparing your exam'}</h2>
          <p className="text-sm text-ink-500 mt-1.5">{certification.name}</p>

          {!loadError && (
            <div className="mt-8 text-left">
              <div className="flex justify-between text-xs font-medium text-ink-500 mb-2">
                <span>{loadingStep}</span>
                <span>{pct}%</span>
              </div>
              <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-brand-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(pct, 4)}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
              <p className="text-xs text-ink-400 mt-4">We are generating {TOTAL_QUESTIONS} unique questions for you. This usually takes under a minute.</p>
            </div>
          )}

          {loadError && <p className="text-sm text-ink-600 mt-5 leading-relaxed">{loadingStep}</p>}

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            {loadError && (
              <button onClick={() => window.location.reload()} className="btn-primary">
                <RefreshCw className="w-4 h-4" /> Try again
              </button>
            )}
            <button onClick={onBack} className="btn-secondary">
              <ArrowLeft className="w-4 h-4" /> Back to certification
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  if (showCertificate) {
    return <CertificateView certification={certification} score={score} total={questions.length} onBack={onBack} />;
  }

  /* ---------- Results ---------- */
  if (showResults) {
    const percentage = (score / questions.length) * 100;
    const passed = percentage >= PASS_PERCENT;
    const radius = 54;
    const circumference = 2 * Math.PI * radius;

    return (
      <motion.div {...pageMotion} className="max-w-3xl mx-auto px-4 py-16">
        <div className="card overflow-hidden">
          <div className={`px-8 py-6 flex items-center gap-4 border-b ${passed ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
            <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
              {passed ? <Trophy className="w-5 h-5" /> : <Target className="w-5 h-5" />}
            </div>
            <div>
              <h1 className="text-xl font-bold">{passed ? 'You passed. Congratulations!' : 'Not quite there yet'}</h1>
              <p className="text-sm text-ink-600">{certification.name}</p>
            </div>
          </div>

          <div className="p-8 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="flex justify-center">
              <div className="relative w-44 h-44">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r={radius} fill="none" stroke="#eef0f4" strokeWidth="10" />
                  <motion.circle
                    cx="60" cy="60" r={radius} fill="none"
                    stroke={passed ? '#059669' : '#e11d48'}
                    strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: circumference * (1 - percentage / 100) }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-display font-extrabold">{percentage.toFixed(0)}%</span>
                  <span className="text-xs text-ink-500">Pass mark {PASS_PERCENT}%</span>
                </div>
              </div>
            </div>
            <dl className="space-y-3">
              {[
                { label: 'Correct answers', value: score, cls: 'text-emerald-600' },
                { label: 'Incorrect answers', value: questions.length - score, cls: 'text-rose-600' },
                { label: 'Total questions', value: questions.length, cls: 'text-ink-900' },
              ].map(r => (
                <div key={r.label} className="flex items-center justify-between rounded-lg bg-ink-50 border border-ink-100 px-4 py-3">
                  <dt className="text-sm text-ink-600">{r.label}</dt>
                  <dd className={`text-lg font-bold ${r.cls}`}>{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="px-8 py-5 bg-ink-50 border-t border-ink-200 flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button onClick={onBack} className="btn-secondary">Back to certification</button>
            <button onClick={() => window.location.reload()} className="btn-secondary">
              <RefreshCw className="w-4 h-4" /> Retake exam
            </button>
            {passed && (
              <button onClick={() => setShowCertificate(true)} className="btn-success">
                <Award className="w-4 h-4" /> View certificate
              </button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  /* ---------- Question ---------- */
  const progress = ((currentQuestionIndex + (isSubmitted ? 1 : 0)) / questions.length) * 100;
  const isCorrectAnswer = selectedAnswer === currentQuestion.correctAnswer;
  const answeredCount = answered.filter(a => a !== null).length;

  return (
    <motion.div {...pageMotion}>
      {/* Exam toolbar */}
      <div className="bg-white border-b border-ink-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-ink-500">Practice exam</p>
            <p className="font-semibold text-ink-900 truncate">{certification.name}</p>
          </div>
          <button onClick={onBack} className="btn-secondary text-ink-600 hover:text-rose-600 flex-shrink-0">
            <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Exit exam</span>
          </button>
        </div>
        <div className="h-1 bg-ink-100">
          <motion.div className="h-full bg-brand-600" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="card p-6 md:p-10"
          >
            <p className="eyebrow">Question {currentQuestionIndex + 1} of {questions.length}</p>
            <h2 className="text-xl md:text-2xl font-semibold leading-snug text-ink-900 mt-3 font-sans">{currentQuestion.text}</h2>

            <div className="mt-8 space-y-3" role="radiogroup">
              {currentQuestion.options.map((option, index) => {
                const isCorrect = index === currentQuestion.correctAnswer;
                const isSelected = selectedAnswer === index;
                let cls = 'border-ink-200 bg-white hover:border-brand-300 hover:bg-brand-50/40';
                let letterCls = 'bg-ink-100 text-ink-600';
                if (isSubmitted) {
                  if (isCorrect) { cls = 'border-emerald-500 bg-emerald-50'; letterCls = 'bg-emerald-600 text-white'; }
                  else if (isSelected) { cls = 'border-rose-500 bg-rose-50'; letterCls = 'bg-rose-600 text-white'; }
                  else { cls = 'border-ink-200 bg-white opacity-60'; }
                } else if (isSelected) {
                  cls = 'border-brand-500 bg-brand-50 ring-4 ring-brand-100'; letterCls = 'bg-brand-600 text-white';
                }

                return (
                  <button
                    key={index}
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isSubmitted}
                    onClick={() => setSelectedAnswer(index)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all flex items-center gap-4 cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className={`w-8 h-8 rounded-md flex items-center justify-center text-sm font-semibold flex-shrink-0 transition-colors ${letterCls}`}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="flex-1 text-[15px] text-ink-800">{option}</span>
                    {isSubmitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />}
                    {isSubmitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>

            {isSubmitted && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 rounded-lg border-l-4 p-5 ${isCorrectAnswer ? 'bg-emerald-50 border-emerald-500' : 'bg-rose-50 border-rose-500'}`}
              >
                <div className={`text-sm font-semibold flex items-center gap-2 ${isCorrectAnswer ? 'text-emerald-800' : 'text-rose-800'}`}>
                  {isCorrectAnswer ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {isCorrectAnswer ? 'Correct' : `Incorrect. The correct answer is ${String.fromCharCode(65 + currentQuestion.correctAnswer)}.`}
                </div>
                <p className="text-sm text-ink-700 leading-relaxed mt-2">{currentQuestion.explanation}</p>
              </motion.div>
            )}

            <div className="mt-8 pt-6 border-t border-ink-100 flex items-center justify-between gap-4">
              <span className="text-sm text-ink-500 hidden sm:block">
                {isSubmitted ? 'Review the explanation, then continue.' : 'Select an answer to continue.'}
              </span>
              {!isSubmitted ? (
                <button disabled={selectedAnswer === null} onClick={handleSubmit} className="btn-primary px-6 py-3 ml-auto">
                  Check answer
                </button>
              ) : (
                <button onClick={handleNext} className="btn-primary px-6 py-3 ml-auto group">
                  {currentQuestionIndex < questions.length - 1 ? 'Next question' : 'See results'}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Side panel */}
        <aside className="space-y-5 lg:sticky lg:top-24 self-start">
          <div className="card p-5">
            <h3 className="text-sm font-semibold">Your progress</h3>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-ink-50 py-2.5">
                <div className="text-lg font-bold">{answeredCount}</div>
                <div className="text-[11px] text-ink-500">Answered</div>
              </div>
              <div className="rounded-lg bg-emerald-50 py-2.5">
                <div className="text-lg font-bold text-emerald-700">{score}</div>
                <div className="text-[11px] text-emerald-700/80">Correct</div>
              </div>
              <div className="rounded-lg bg-rose-50 py-2.5">
                <div className="text-lg font-bold text-rose-700">{answeredCount - score}</div>
                <div className="text-[11px] text-rose-700/80">Incorrect</div>
              </div>
            </div>
          </div>
          <div className="card p-5 hidden lg:block">
            <h3 className="text-sm font-semibold">Question map</h3>
            <div className="mt-4 grid grid-cols-8 gap-1.5">
              {questions.map((q, i) => {
                const state = answered[i];
                const cls =
                  i === currentQuestionIndex ? 'ring-2 ring-brand-500 bg-brand-50 text-brand-700' :
                  state === true ? 'bg-emerald-500 text-white' :
                  state === false ? 'bg-rose-500 text-white' :
                  'bg-ink-100 text-ink-400';
                return (
                  <div key={q.id} className={`aspect-square rounded text-[10px] font-semibold flex items-center justify-center ${cls}`}>
                    {i + 1}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex items-center gap-4 text-[11px] text-ink-500">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Correct</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Incorrect</span>
            </div>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Certificate                                                         */
/* ------------------------------------------------------------------ */

// The certificate uses inline hex colours only, so html2canvas (which cannot
// parse Tailwind v4's oklch colours) can render it to PDF reliably.
const C = {
  navy: '#0b1437',
  gold: '#b08d3c',
  goldLight: '#e9dcb8',
  ink: '#111521',
  muted: '#6b7385',
  paper: '#fffdf7',
  green: '#047857',
};

function CertificateView({ certification, score, total, onBack }: { certification: Certification; score: number; total: number; onBack: () => void }) {
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const [isDownloading, setIsDownloading] = useState(false);
  const certId = useMemo(() => `VC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, []);
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;

  const handleDownloadPDF = async () => {
    const element = document.getElementById('certificate');
    if (!element) return;

    try {
      setIsDownloading(true);

      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: C.paper,
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      });

      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const canvasRatio = canvas.height / canvas.width;
      let finalWidth = pageWidth - 20;
      let finalHeight = finalWidth * canvasRatio;

      if (finalHeight > pageHeight - 20) {
        finalHeight = pageHeight - 20;
        finalWidth = finalHeight / canvasRatio;
      }

      const posX = (pageWidth - finalWidth) / 2;
      const posY = (pageHeight - finalHeight) / 2;

      pdf.addImage(imgData, 'PNG', posX, posY, finalWidth, finalHeight);
      pdf.save(`Certification_${certification.name.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF:', err);
      window.print();
    } finally {
      setIsDownloading(false);
    }
  };

  const label: import("react").CSSProperties = { fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 };

  return (
    <motion.div {...pageMotion} className="max-w-6xl mx-auto px-4 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Certificate of completion</p>
          <h1 className="text-3xl font-bold mt-1">Your certificate is ready</h1>
          <p className="text-ink-500 mt-1">Download a high-resolution PDF to share or print.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onBack} className="btn-secondary">Back to certification</button>
          <button onClick={handleDownloadPDF} disabled={isDownloading} className="btn-primary">
            {isDownloading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating PDF...</> : <><Download className="w-4 h-4" /> Download PDF</>}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl shadow-[0_24px_60px_-20px_rgba(11,20,55,0.35)]">
        <div id="certificate" style={{ minWidth: 960, background: C.paper, padding: 20, fontFamily: 'Inter, sans-serif' }}>
          <div style={{ border: `2px solid ${C.navy}`, padding: 6 }}>
            <div style={{ border: `1px solid ${C.gold}`, padding: '56px 72px', position: 'relative' }}>
              {/* Top band */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: C.navy, color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <GraduationCap style={{ width: 24, height: 24 }} />
                  </div>
                  <div>
                    <div style={{ fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 800, fontSize: 18, color: C.navy }}>Certification Center</div>
                    <div style={{ fontSize: 12, color: C.muted }}>vins cloud · Havins Technologies</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={label}>Certificate ID</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.ink, marginTop: 4, fontFamily: 'ui-monospace, monospace' }}>{certId}</div>
                </div>
              </div>

              {/* Body */}
              <div style={{ textAlign: 'center', marginTop: 56 }}>
                <div style={{ ...label, color: C.gold, fontSize: 13, letterSpacing: '0.35em' }}>Certificate of Achievement</div>
                <div style={{ width: 80, height: 2, background: C.gold, margin: '18px auto 0' }} />
                <p style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'italic', fontSize: 24, color: C.muted, marginTop: 32 }}>
                  This certifies the successful completion of the practice examination for
                </p>
                <h2 style={{ fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 800, fontSize: 40, lineHeight: 1.2, color: C.navy, margin: '20px auto 0', maxWidth: 760 }}>
                  {certification.name}
                </h2>
                <p style={{ fontSize: 14, color: C.muted, marginTop: 14 }}>
                  {certification.provider} · {certification.level} level · Verified professional practice examination
                </p>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 0, marginTop: 48, borderTop: `1px solid ${C.goldLight}`, borderBottom: `1px solid ${C.goldLight}` }}>
                {[
                  { k: 'Score', v: `${score} / ${total} (${percent}%)` },
                  { k: 'Date of issue', v: date },
                  { k: 'Status', v: 'Passed', color: C.green },
                ].map((s, i) => (
                  <div key={s.k} style={{ flex: 1, textAlign: 'center', padding: '18px 0', borderLeft: i > 0 ? `1px solid ${C.goldLight}` : 'none' }}>
                    <div style={label}>{s.k}</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: s.color || C.ink, marginTop: 6 }}>{s.v}</div>
                  </div>
                ))}
              </div>

              {/* Signatures */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 56 }}>
                <div style={{ width: 240, textAlign: 'center' }}>
                  <div style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'italic', fontSize: 28, color: C.ink }}>Havins Technologies</div>
                  <div style={{ borderTop: `1px solid ${C.ink}`, marginTop: 6, paddingTop: 8, ...label }}>Director of Global Education</div>
                </div>

                <div style={{ width: 104, height: 104, borderRadius: '50%', background: C.navy, border: `4px solid ${C.gold}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                  <Award style={{ width: 30, height: 30, color: C.goldLight }} />
                  <div style={{ fontSize: 9, letterSpacing: '0.2em', fontWeight: 700, marginTop: 4, color: C.goldLight }}>VERIFIED</div>
                </div>

                <div style={{ width: 240, textAlign: 'center' }}>
                  <div style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'italic', fontSize: 28, color: C.ink }}>vins cloud</div>
                  <div style={{ borderTop: `1px solid ${C.ink}`, marginTop: 6, paddingTop: 8, ...label }}>Authorized Issuing Body</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
