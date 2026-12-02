import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Coffee,
  Eye,
  EyeOff,
  MapPin,
  Maximize2,
  Minimize2,
  Phone,
  RefreshCw,
} from 'lucide-react';
import api from '../../services/api';

function formatCompactPrice(amount) {
  const numeric = Number(amount) || 0;
  if (numeric >= 1000) {
    const thousands = numeric / 1000;
    const formatted = Number.isInteger(thousands)
      ? String(thousands)
      : thousands.toFixed(1).replace(/\.0$/, '');
    return `${formatted}k`;
  }
  return `Rp ${numeric.toLocaleString('id-ID')}`;
}

function isMenuOutOfStock(menu) {
  if (menu.is_available === false || menu.is_available === 0) return true;
  if (menu.stock !== null && menu.stock !== undefined && Number(menu.stock) <= 0) return true;
  return false;
}

function CoffeeCupIllustration() {
  return (
    <svg
      viewBox="0 0 180 130"
      className="mx-auto h-28 w-40 text-[#5D3825]/80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Saucer */}
      <ellipse cx="90" cy="100" rx="58" ry="14" />
      <ellipse cx="90" cy="97" rx="42" ry="9" strokeOpacity="0.45" />
      {/* Cup body */}
      <path d="M52 54 C52 86, 68 96, 90 96 C112 96, 128 86, 128 54 Z" fill="#FAF5EE" />
      <ellipse cx="90" cy="54" rx="38" ry="10" fill="#F3E7DA" />
      {/* Latte art / crema */}
      <ellipse cx="90" cy="54" rx="31" ry="7" strokeOpacity="0.45" />
      <path d="M84 54 C84 50, 96 50, 96 54 C96 57, 84 57, 84 54 Z" strokeOpacity="0.6" />
      {/* Handle */}
      <path d="M128 60 C145 60, 145 82, 124 83" />
      {/* Steam */}
      <path d="M78 36 C74 28, 84 22, 80 14" strokeOpacity="0.55" />
      <path d="M92 34 C88 26, 98 20, 94 11" strokeOpacity="0.55" />
      <path d="M105 37 C101 30, 109 25, 106 18" strokeOpacity="0.45" />
      {/* Coffee beans */}
      <ellipse cx="32" cy="46" rx="7" ry="4.5" transform="rotate(-25 32 46)" />
      <path d="M27 48 Q32 45 37 44" />
      <ellipse cx="44" cy="36" rx="6" ry="4" transform="rotate(15 44 36)" />
      <path d="M39 36 Q44 37 49 36" />
    </svg>
  );
}

function LeafWatermark() {
  return (
    <svg
      viewBox="0 0 140 140"
      className="pointer-events-none absolute right-2 top-1/2 h-36 w-36 -translate-y-1/2 text-[#8F593E]/10"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M110 24 C72 24, 38 52, 34 94 C33 104, 36 112, 42 116 C84 112, 114 78, 114 38 C114 32, 112 27, 110 24 Z" />
      <path
        d="M32 118 C56 92, 82 64, 106 32"
        stroke="#FAF5EE"
        strokeWidth="2.5"
        fill="none"
      />
    </svg>
  );
}

function MenuRow({ item }) {
  const outOfStock = isMenuOutOfStock(item);
  return (
    <li
      className={`flex items-baseline justify-between gap-3 py-1 transition-opacity ${
        outOfStock ? 'opacity-45' : ''
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`truncate text-sm font-semibold tracking-wide text-[#2B1D16] sm:text-[15px] ${
            outOfStock ? 'line-through' : ''
          }`}
        >
          {item.name}
        </span>
        {outOfStock && (
          <span className="shrink-0 rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-700">
            Habis
          </span>
        )}
      </div>
      <span className="h-px flex-1 border-b border-dotted border-[#D5AD8B]/70" aria-hidden="true" />
      <span className="shrink-0 font-mono text-sm font-extrabold text-[#5D3825] sm:text-[15px]">
        {formatCompactPrice(item.price)}
      </span>
    </li>
  );
}

export default function MenuMonitor() {
  const [categories, setCategories] = useState([]);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hideOutOfStock, setHideOutOfStock] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, menuRes] = await Promise.all([
        api.get('/v1/categories'),
        api.get('/v1/menus'),
      ]);
      const catList = Array.isArray(catRes.data?.data) ? catRes.data.data : [];
      const menuList = Array.isArray(menuRes.data?.data) ? menuRes.data.data : [];

      setCategories(catList.filter((c) => c.is_active !== false));
      setMenus(menuList);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Gagal memuat data menu monitor:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
    const timer = setInterval(fetchCatalog, 30000);
    return () => clearInterval(timer);
  }, [fetchCatalog]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Abaikan jika browser memblokir fullscreen
    }
  };

  // Kelompokkan menu per kategori secara dinamis
  const groupedSections = useMemo(() => {
    const visibleMenus = hideOutOfStock
      ? menus.filter((m) => !isMenuOutOfStock(m))
      : menus;

    const map = new Map();
    categories.forEach((cat) => {
      map.set(String(cat.id), {
        id: cat.id,
        name: cat.name,
        items: [],
      });
    });

    visibleMenus.forEach((menu) => {
      const catId = String(menu.category_id);
      if (!map.has(catId)) {
        map.set(catId, {
          id: catId,
          name: menu.category?.name || 'Menu Spesial',
          items: [],
        });
      }
      map.get(catId).items.push(menu);
    });

    return Array.from(map.values()).filter((section) => section.items.length > 0);
  }, [categories, menus, hideOutOfStock]);

  // Distribusikan section ke 3 kolom seperti gambar referensi
  const col1 = groupedSections[0] || null;
  const col2Top = groupedSections[1] || null;
  const col2Bottom = groupedSections[2] || null;
  const col3Top = groupedSections[3] || null;
  const col3Extra = groupedSections.slice(4);

  return (
    <div className="min-h-screen bg-[#FAF5EE] text-[#2B1D16] flex flex-col justify-between p-4 sm:p-6 lg:p-8 select-none">
      {/* Subtle Top Control Bar (unobtrusive for monitor use) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E6CDB6] bg-white/80 px-3 py-1.5 font-semibold text-[#5D3825] transition-colors hover:bg-[#EFE5D8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Beranda</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {lastUpdated && (
            <span className="hidden sm:inline text-[11px] text-[#8A7568]">
              Diperbarui {lastUpdated.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button
            type="button"
            onClick={() => setHideOutOfStock((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6CDB6] bg-white/80 px-3 py-1.5 font-semibold text-[#5D3825] transition-colors hover:bg-[#EFE5D8]"
          >
            {hideOutOfStock ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{hideOutOfStock ? 'Tampilkan Habis' : 'Sembunyikan Habis'}</span>
          </button>
          <button
            type="button"
            onClick={fetchCatalog}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6CDB6] bg-white/80 px-3 py-1.5 font-semibold text-[#5D3825] transition-colors hover:bg-[#EFE5D8] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#5D3825] px-3.5 py-1.5 font-semibold text-white shadow-xs transition-colors hover:bg-[#4A2C1C]"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span>{isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}</span>
          </button>
        </div>
      </div>

      {/* Main 3-Column Monitor Board */}
      <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* KOLOM KIRI (Brand + Coffee Cup + Kategori 1) */}
        <section className="flex flex-col justify-between rounded-3xl border border-[#E6CDB6] bg-white/75 p-6 shadow-xs lg:col-span-4 lg:p-7">
          <div>
            {/* Brand Title */}
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full border border-[#E6CDB6] bg-white p-1.5 shadow-xs">
                <img src="/aroma_cafe.png" alt="Aroma Cafe" className="h-full w-full object-contain" />
              </div>
              <h1 className="font-serif text-4xl font-extrabold tracking-tight text-[#2B1D16]">
                Aroma
              </h1>
              <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#8F593E]">
                CAFE &amp; ROASTERY
              </p>

              {/* Ornamental Divider */}
              <div className="my-4 flex items-center justify-center gap-2 text-[#C08761]">
                <span className="h-px w-16 bg-[#DFCBB8]" />
                <Coffee className="h-4 w-4" />
                <span className="h-px w-16 bg-[#DFCBB8]" />
              </div>
            </div>

            <CoffeeCupIllustration />

            {/* Kategori 1 */}
            {col1 && (
              <div className="mt-4">
                <h2 className="mb-3 border-b-2 border-[#5D3825] pb-1.5 font-serif text-2xl font-extrabold uppercase tracking-wide text-[#5D3825]">
                  {col1.name}
                </h2>
                <ul className="space-y-1.5">
                  {col1.items.map((item) => (
                    <MenuRow key={item.id} item={item} />
                  ))}
                </ul>
              </div>
            )}
          </div>

          <p className="mt-6 text-center text-[11px] font-medium italic text-[#9A8477]">
            Freshly brewed every cup · Harga belum termasuk PPN 10%
          </p>
        </section>

        {/* KOLOM TENGAH (Boxed Kategori 2 + Kategori 3) */}
        <section className="flex flex-col gap-6 lg:col-span-4">
          {/* Boxed Category 2 (matching "TRÀ TRÁI CÂY" bordered card) */}
          {col2Top && (
            <div className="relative flex-1 overflow-hidden rounded-3xl border-2 border-[#C08761]/60 bg-white/85 p-6 shadow-xs lg:p-7">
              <LeafWatermark />
              <h2 className="relative z-10 mb-4 border-b border-[#E6CDB6] pb-2 font-serif text-2xl font-extrabold uppercase tracking-wide text-[#5D3825]">
                {col2Top.name}
              </h2>
              <ul className="relative z-10 space-y-2">
                {col2Top.items.map((item) => (
                  <MenuRow key={item.id} item={item} />
                ))}
              </ul>
            </div>
          )}

          {/* Category 3 */}
          {col2Bottom && (
            <div className="rounded-3xl border border-[#E6CDB6] bg-white/75 p-6 shadow-xs lg:p-7">
              <h2 className="mb-3 border-b-2 border-[#5D3825] pb-1.5 font-serif text-2xl font-extrabold uppercase tracking-wide text-[#5D3825]">
                {col2Bottom.name}
              </h2>
              <ul className="space-y-1.5">
                {col2Bottom.items.map((item) => (
                  <MenuRow key={item.id} item={item} />
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* KOLOM KANAN (Kategori 4 + Extra Categories + Dashed Contact Footer) */}
        <section className="flex flex-col justify-between gap-6 lg:col-span-4">
          <div className="flex flex-1 flex-col gap-6">
            {col3Top && (
              <div className="rounded-3xl border border-[#E6CDB6] bg-white/75 p-6 shadow-xs lg:p-7">
                <h2 className="mb-3 border-b-2 border-[#5D3825] pb-1.5 font-serif text-2xl font-extrabold uppercase tracking-wide text-[#5D3825]">
                  {col3Top.name}
                </h2>
                <ul className="space-y-1.5">
                  {col3Top.items.map((item) => (
                    <MenuRow key={item.id} item={item} />
                  ))}
                </ul>
              </div>
            )}

            {col3Extra.length > 0 && (
              <div className="rounded-3xl border-2 border-[#C08761]/60 bg-white/85 p-6 shadow-xs lg:p-7">
                {col3Extra.map((section) => (
                  <div key={section.id} className="mb-5 last:mb-0">
                    <h2 className="mb-3 border-b border-[#E6CDB6] pb-1.5 font-serif text-xl font-extrabold uppercase tracking-wide text-[#5D3825]">
                      {section.name}
                    </h2>
                    <ul className="space-y-1.5">
                      {section.items.map((item) => (
                        <MenuRow key={item.id} item={item} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dashed Contact & Address Box (matching reference bottom-right) */}
          <div className="rounded-2xl border-2 border-dashed border-[#C08761] bg-[#EFE5D8]/70 p-5">
            <div className="space-y-2.5 text-sm text-[#3A2216]">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5D3825] text-white">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8F593E]">
                    Pesan &amp; Reservasi
                  </p>
                  <p className="font-mono text-base font-extrabold text-[#2B1D16]">
                    +62 812-3456-7890
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5D3825] text-white">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8F593E]">
                    Lokasi Kafe
                  </p>
                  <p className="text-xs font-semibold text-[#2B1D16]">
                    Jl. Grafika No. 1, Yogyakarta
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
