import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChefHat,
  Coffee,
  KeyRound,
  Menu as MenuIcon,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME } from '../../config/access';
import {
  DEMO_ACCOUNTS,
  FEATURES,
  HERO_STATS,
  NAV_LINKS,
  PROBLEMS,
  ROLE_ACCESS,
  SECURITY_POINTS,
  SOLUTIONS,
  TECH_STACK,
  WORKFLOW,
} from './landingContent';

const CURRENT_YEAR = new Date().getFullYear();
const ROLE_ICONS = [ShieldCheck, ShoppingBag, ChefHat];

const WORKFLOW_IMAGES = [
  '/menu-images/caramel-macchiato.jpg',
  '/menu-images/espresso-single.jpg',
  '/menu-images/butter-croissant.jpg',
];

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function BrandMark() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Aroma Cafe - Beranda">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-xs ring-1 ring-[#EFE5D8] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6">
        <img src="/aroma_cafe.png" alt="Aroma Cafe" className="h-full w-full object-contain" />
      </span>
      <span className="leading-tight">
        <span className="block font-serif text-lg font-bold tracking-tight text-[#2B1D16]">
          Aroma Cafe
        </span>
        <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9A8477]">
          SIMCAFE SYSTEM
        </span>
      </span>
    </Link>
  );
}

function CoffeeLeafDivider() {
  return (
    <div className="mx-auto mb-2 flex items-center justify-center gap-2 text-[#8F593E]">
      <span className="h-px w-6 bg-[#DFCBB8]" />
      <Coffee className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
      <span className="h-px w-6 bg-[#DFCBB8]" />
    </div>
  );
}

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, role } = useAuth();

  const appHome = ROLE_HOME[role] || '/login';
  const primaryLabel = isAuthenticated ? 'Buka Aplikasi' : 'Masuk ke Sistem';

  return (
    <div className="min-h-screen bg-[#F5EDE3] text-[#2B1D16] antialiased">
      {/* Top Utility Bar */}
      <div className="border-b border-[#EBDDCF] bg-[#EFE5D8]/80 text-[11px] text-[#7A6354]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <span className="font-medium">
            Aroma Cafe · Sistem Informasi Management Cafe
          </span>
          <div className="flex items-center gap-4 text-[11px]">
            <Link
              to="/menu-monitor"
              className="font-semibold text-[#5D3825] underline decoration-[#D5AD8B] underline-offset-4 transition-colors hover:text-[#2B1D16]"
            >
              Buka Menu Monitor (TV)
            </Link>
            <span className="hidden sm:inline">
              {HERO_STATS.map((s) => `${s.value} ${s.label}`).join(' · ')}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#5D3825]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>
              Sistem Operasional Aktif
            </span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-[#EFE5D8] bg-[#FAF5EE]/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <BrandMark />

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6B5446] transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-[#6B3E26] after:transition-all after:duration-300 hover:text-[#2B1D16] hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to={appHome}
              className="group hidden rounded-md bg-[#6B3E26] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#532E1B] hover:shadow-md sm:inline-flex sm:items-center sm:gap-2"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6CDB6] bg-white text-[#5D3825] transition-colors hover:bg-[#EFE5D8] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="animate-pos-fade border-t border-[#EFE5D8] bg-[#FAF5EE] px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#5D3825] transition-colors hover:bg-[#EFE5D8]"
                >
                  {link.label}
                </a>
              ))}
              <Link
                to={appHome}
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 rounded-md bg-[#6B3E26] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
              >
                <span>{primaryLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Banner — Editorial Flat-Lay Style */}
      <section className="relative overflow-hidden border-b border-[#EBDDCF] bg-[#FAF5EE]">
        {/* Warm Ambient Aroma Glow */}
        <div
          className="animate-landing-aroma pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(213,173,139,0.35),transparent_70%)] blur-2xl"
          aria-hidden="true"
        />

        {/* Decorative Flat-Lay Corner Images (floating organically) */}
        <div className="pointer-events-none hidden md:block" aria-hidden="true">
          {/* Top-Left Coffee Cup */}
          <div className="animate-landing-float-a absolute -left-10 -top-8 h-52 w-52 overflow-hidden rounded-full border-8 border-white shadow-xl lg:h-64 lg:w-64">
            <img
              src="/menu-images/caramel-macchiato.jpg"
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          {/* Bottom-Left Croissant */}
          <div
            style={{ animationDelay: '1.2s' }}
            className="animate-landing-float-b absolute -bottom-10 -left-6 h-48 w-48 overflow-hidden rounded-full border-8 border-white shadow-xl lg:h-60 lg:w-60"
          >
            <img
              src="/menu-images/butter-croissant.jpg"
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          {/* Top-Right Coffee */}
          <div
            style={{ animationDelay: '0.6s' }}
            className="animate-landing-float-b absolute -right-8 -top-10 h-44 w-44 overflow-hidden rounded-full border-8 border-white shadow-xl lg:h-56 lg:w-56"
          >
            <img
              src="/menu-images/espresso-single.jpg"
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          {/* Bottom-Right Matcha / Pastry */}
          <div
            style={{ animationDelay: '1.8s' }}
            className="animate-landing-float-a absolute -bottom-8 -right-8 h-48 w-48 overflow-hidden rounded-full border-8 border-white shadow-xl lg:h-60 lg:w-60"
          >
            <img
              src="/menu-images/matcha-latte.jpg"
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:py-32">
          <p
            style={{ animationDelay: '60ms' }}
            className="animate-landing-fade-up font-serif text-base italic text-[#8F593E] sm:text-lg"
          >
            Selamat Datang di Aroma Cafe
          </p>
          <h1
            style={{ animationDelay: '140ms' }}
            className="animate-landing-fade-up mt-2 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-[#2B1D16] sm:text-5xl lg:text-6xl"
          >
            Kelola Kafe Lebih Rapi,
            <br />
            Momen Lebih Berkesan
          </h1>
          <p
            style={{ animationDelay: '220ms' }}
            className="animate-landing-fade-up mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#7A6354]"
          >
            Satu sistem terintegrasi untuk kasir POS, antrean dapur real-time, manajemen
            meja, stok bahan, dan laporan omzet harian Aroma Cafe.
          </p>

          <div
            style={{ animationDelay: '300ms' }}
            className="animate-landing-fade-up mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              to={appHome}
              className="group inline-flex items-center gap-2 rounded-full bg-[#6B3E26] px-7 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md shadow-[#5D3825]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#532E1B] hover:shadow-lg"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href="#fitur"
              className="inline-flex items-center gap-2 rounded-full border border-[#D5AD8B] bg-white/90 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#5D3825] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EFE5D8]"
            >
              <span>Lihat Fitur Sistem</span>
            </a>
          </div>

          {/* Mini Stats Strip */}
          <div
            style={{ animationDelay: '380ms' }}
            className="animate-landing-fade-up mx-auto mt-10 grid max-w-md grid-cols-3 divide-x divide-[#E6CDB6] rounded-2xl border border-[#EFE5D8] bg-white/85 py-3 shadow-xs backdrop-blur-xs transition-transform duration-300 hover:scale-[1.02]"
          >
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="px-2">
                <p className="font-serif text-xl font-bold text-[#5D3825]">{stat.value}</p>
                <p className="text-[10px] font-medium text-[#8A7568]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: Alur Kerja ("Why Choose Us?" 3-Column Photo Cards Style) */}
      <section id="alur" className="bg-[#FDFBF9] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <CoffeeLeafDivider />
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#2B1D16] sm:text-4xl">
              Mengapa SIMCAFE?
            </h2>
            <p className="mt-2.5 text-sm text-[#8A7568]">
              Mengubah pencatatan manual menjadi satu alur operasional yang cepat, akurat,
              dan tersinkronisasi dari kasir hingga dapur.
            </p>
          </Reveal>

          {/* 3-Column Workflow Cards with Photos */}
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WORKFLOW.map((step, index) => (
              <Reveal key={step.title} delay={index * 110} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#EFE5D8] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D5AD8B] hover:shadow-xl hover:shadow-[#5D3825]/10">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF5EE]">
                    <img
                      src={WORKFLOW_IMAGES[index % WORKFLOW_IMAGES.length]}
                      alt={step.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-1 flex-col items-center p-6 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8F593E]">
                      Langkah 0{index + 1}
                    </span>
                    <h3 className="mt-1 font-serif text-xl font-bold text-[#2B1D16]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#7A6354]">
                      {step.description}
                    </p>
                    <a
                      href="#fitur"
                      className="mt-5 inline-flex items-center rounded-full bg-[#6B3E26] px-5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition-all duration-200 hover:scale-105 hover:bg-[#532E1B]"
                    >
                      Pelajari Alur
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Problem vs Solution Strip */}
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <Reveal delay={80}>
              <div className="h-full rounded-xl border border-[#EFE5D8] bg-[#FAF5EE] p-6 transition-shadow duration-300 hover:shadow-md">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8F593E]">
                  Masalah Operasional Lama
                </p>
                <ul className="mt-3 space-y-2">
                  {PROBLEMS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs text-[#6B5446]">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className="h-full rounded-xl border border-[#E6CDB6] bg-white p-6 transition-shadow duration-300 hover:shadow-md">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                  Solusi Terintegrasi SIMCAFE
                </p>
                <ul className="mt-3 space-y-2">
                  {SOLUTIONS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs text-[#3A2216]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 2: Fitur Utama ("Our Menu Highlights" Grid Style) */}
      <section id="fitur" className="border-y border-[#EFE5D8] bg-[#FAF5EE] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <CoffeeLeafDivider />
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#2B1D16] sm:text-4xl">
              Modul & Fitur Utama
            </h2>
            <p className="mt-2.5 text-sm text-[#8A7568]">
              Enam modul operasional yang saling terhubung untuk mendukung kelancaran
              transaksi dan pengelolaan kafe sehari-hari.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Reveal key={feature.title} delay={index * 70} className="h-full">
                  <article className="group flex h-full flex-col items-center rounded-xl border border-[#EFE5D8] bg-white p-6 text-center shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D5AD8B] hover:shadow-lg hover:shadow-[#5D3825]/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF5EE] text-[#6B3E26] ring-1 ring-[#EFE5D8] transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-[#6B3E26] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-lg font-bold text-[#2B1D16]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#7A6354]">
                      {feature.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={200} className="mt-10 text-center">
            <Link
              to={appHome}
              className="group inline-flex items-center gap-2 rounded-full bg-[#6B3E26] px-7 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#532E1B] hover:shadow-md"
            >
              <span>Jelajahi Semua Modul</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Section 3: Peran & Keamanan ("Visit Us Today" Split Editorial + 3-Photo Collage) */}
      <section id="peran" className="bg-[#EFE5D8]/55 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
            {/* Left Content */}
            <Reveal>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8F593E]">
                <Sparkles className="h-3.5 w-3.5" />
                Hak Akses & Keamanan
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#2B1D16] sm:text-4xl">
                Kontrol Penuh untuk Setiap Peran Staf
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#7A6354]">
                Setiap anggota tim mendapatkan tampilan dan hak akses sesuai tugasnya,
                dilengkapi proteksi API dan validasi sesi aktif.
              </p>

              {/* 3 Roles List */}
              <div className="mt-6 space-y-3">
                {ROLE_ACCESS.map((item, idx) => {
                  const Icon = ROLE_ICONS[idx % ROLE_ICONS.length];
                  return (
                    <div
                      key={item.name}
                      className="rounded-xl border border-[#E6CDB6] bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C08761] hover:shadow-md"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FAF5EE] text-[#6B3E26]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-serif text-base font-bold text-[#2B1D16]">
                              {item.name}
                            </h3>
                            <div className="flex flex-wrap gap-1">
                              {item.points.map((pt) => (
                                <span
                                  key={pt}
                                  className="rounded-full bg-[#FAF5EE] px-2 py-0.5 text-[10px] font-semibold text-[#8F593E]"
                                >
                                  {pt}
                                </span>
                              ))}
                            </div>
                          </div>
                          <p className="mt-1 text-xs text-[#7A6354]">{item.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tech & Security Summary */}
              <div id="teknologi" className="mt-6 rounded-xl border border-[#E6CDB6] bg-[#FAF5EE] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5D3825]">
                  Keamanan & Teknologi Bawaan
                </p>
                <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                  {SECURITY_POINTS.map((point) => (
                    <div key={point} className="flex items-start gap-2 text-[11px] text-[#6B5446]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E6CDB6] pt-3">
                  {TECH_STACK.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-white px-2.5 py-1 text-[10px] font-bold text-[#5D3825] ring-1 ring-[#EFE5D8] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Right: 3-Photo Vertical Collage (staggered reveal + hover lift) */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <Reveal delay={80}>
                <div className="overflow-hidden rounded-xl border-4 border-white bg-white shadow-md transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl">
                  <img
                    src="/menu-images/kopi-susu-gula-aren.jpg"
                    alt="Kopi Susu Gula Aren"
                    className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105 sm:h-80"
                    loading="lazy"
                  />
                </div>
              </Reveal>
              <Reveal delay={180} className="mt-6">
                <div className="overflow-hidden rounded-xl border-4 border-white bg-white shadow-md transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl">
                  <img
                    src="/menu-images/iced-americano.jpg"
                    alt="Iced Americano"
                    className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105 sm:h-80"
                    loading="lazy"
                  />
                </div>
              </Reveal>
              <Reveal delay={280}>
                <div className="overflow-hidden rounded-xl border-4 border-white bg-white shadow-md transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl">
                  <img
                    src="/menu-images/spaghetti-carbonara.jpg"
                    alt="Spaghetti Carbonara"
                    className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105 sm:h-80"
                    loading="lazy"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Footer / Demo Access Strip */}
      <footer id="demo" className="border-t border-[#E6CDB6] bg-[#FAF5EE] py-12">
        <Reveal className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-8 border-b border-[#EBDDCF] pb-10 lg:grid-cols-[1.1fr_1.4fr]">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFE5D8] text-[#5D3825]">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#2B1D16]">
                  Akses Demo Sistem
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#7A6354]">
                  Gunakan akun bawaan sesuai peran untuk menguji alur kasir POS, layar
                  dapur, dan dashboard admin secara langsung.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <div
                    key={acc.email}
                    className="rounded-lg border border-[#E6CDB6] bg-white px-3 py-2 text-xs transition-colors hover:border-[#C08761]"
                  >
                    <span className="font-bold text-[#5D3825]">{acc.role}:</span>{' '}
                    <span className="font-mono text-[11px] text-[#7A6354]">{acc.email}</span>
                  </div>
                ))}
              </div>
              <Link
                to={appHome}
                className="group inline-flex items-center gap-2 rounded-md bg-[#6B3E26] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#532E1B]"
              >
                <span>{primaryLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 text-[11px] text-[#8A7568] sm:flex-row">
            <p>&copy; {CURRENT_YEAR} Aroma Cafe · SIMCAFE. All Rights Reserved.</p>
            <div className="flex items-center gap-4">
              <Link to="/menu-monitor" className="font-semibold text-[#5D3825] hover:text-[#2B1D16]">
                Menu Monitor
              </Link>
              <a href="#alur" className="hover:text-[#2B1D16]">
                Alur Kerja
              </a>
              <a href="#fitur" className="hover:text-[#2B1D16]">
                Fitur
              </a>
              <a href="#peran" className="hover:text-[#2B1D16]">
                Peran & Keamanan
              </a>
            </div>
          </div>
        </Reveal>
      </footer>
    </div>
  );
}
