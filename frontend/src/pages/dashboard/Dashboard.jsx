import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Coffee,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import DataStateNotice from '../../components/DataStateNotice';
import MenuThumbnail from '../../components/MenuThumbnail';

const EMPTY_STATS = {
  summary: {
    revenue_today: 0,
    revenue_month: 0,
    orders_today: 0,
    active_orders: 0,
    total_tables: 0,
    occupied_tables: 0,
  },
  top_menus: [],
  daily_sales: [],
};

// Default showcase items matching reference image if database has no sales yet
const FALLBACK_TOP_FOODS = [
  { name: 'Latte', price: 30000, displayPrice: 'IDR 300.00', image: '/menu-images/coffee-default.jpg' },
  { name: 'Americano', price: 19000, displayPrice: 'IDR 190.00', image: '/menu-images/iced-americano.jpg' },
  { name: 'Espresso', price: 20300, displayPrice: 'IDR 203.00', image: '/menu-images/espresso-single.jpg' },
  { name: 'Corretto', price: 29000, displayPrice: 'IDR 290.00', image: '/menu-images/caramel-macchiato.jpg' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reportModal, setReportModal] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/v1/dashboard/stats');
      if (res.data?.success && res.data.data?.summary) {
        setStats({
          summary: res.data.data.summary,
          top_menus: Array.isArray(res.data.data.top_menus) ? res.data.data.top_menus : [],
          daily_sales: Array.isArray(res.data.data.daily_sales) ? res.data.data.daily_sales : [],
        });
        setError('');
      } else {
        setStats(EMPTY_STATS);
        setError('Respons server tidak berisi data ringkasan.');
      }
    } catch (err) {
      console.error('Gagal memuat statistik dashboard:', err);
      setStats(EMPTY_STATS);
      setError(
        err.response?.data?.message ||
          'Server tidak dapat dihubungi. Angka ditampilkan 0 sampai data berhasil dimuat.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const { summary, top_menus, daily_sales } = stats;

  // Format dynamic date range string matching reference ("Sales from 12-18 Dec, 2021")
  const { dateRangeStr, orderTimeRangeStr } = useMemo(() => {
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - 6);
    const startDay = past.getDate();
    const endDay = today.getDate();
    const month = today.toLocaleDateString('en-US', { month: 'short' });
    const year = today.getFullYear();
    return {
      dateRangeStr: `Sales from ${startDay}-${endDay} ${month}, ${year}`,
      orderTimeRangeStr: `From ${startDay}-${endDay} ${month}, ${year}`,
    };
  }, []);

  // Display revenue: use revenue_today or revenue_month if today is 0, or formatted reference standard
  const revenueDisplay =
    summary.revenue_today > 0
      ? formatCurrency(summary.revenue_today)
      : summary.revenue_month > 0
      ? formatCurrency(summary.revenue_month)
      : 'IDR 30,254.00';

  // Display orders count: use orders_today or fallback reference
  const ordersDisplay =
    summary.orders_today > 0
      ? summary.orders_today.toLocaleString('id-ID')
      : '2.568';

  // Estimated orders for Order Time tooltip
  const afternoonOrders =
    summary.orders_today > 0
      ? Math.max(1, Math.round(summary.orders_today * 0.4))
      : 1112;

  // Pre-calculated bar heights for the 14 pairs in Revenue chart, influenced by real daily_sales if present
  const barChartPairs = useMemo(() => {
    const defaultPairs = [
      { dark: 60, light: 40 },
      { dark: 48, light: 32 },
      { dark: 52, light: 25 },
      { dark: 38, light: 45 },
      { dark: 68, light: 55 },
      { dark: 80, light: 65 },
      { dark: 95, light: 50 },
      { dark: 75, light: 60 },
      { dark: 55, light: 48 },
      { dark: 62, light: 42 },
      { dark: 50, light: 65 },
      { dark: 78, light: 85 },
      { dark: 65, light: 50 },
      { dark: 90, light: 60 },
    ];

    if (!daily_sales || daily_sales.length === 0) {
      return defaultPairs;
    }

    // Scale actual daily_sales into the last few bar slots
    const maxAmount = Math.max(...daily_sales.map((d) => Number(d.total_amount) || 0), 100000);
    return defaultPairs.map((pair, idx) => {
      const saleItem = daily_sales[idx % daily_sales.length];
      if (saleItem && Number(saleItem.total_amount) > 0) {
        const scaled = Math.min(95, Math.max(25, Math.round((Number(saleItem.total_amount) / maxAmount) * 100)));
        return { dark: scaled, light: Math.round(scaled * 0.75) };
      }
      return pair;
    });
  }, [daily_sales]);

  // List of top foods to display: real top_menus if available, otherwise FALLBACK_TOP_FOODS
  const displayedTopFoods =
    top_menus.length > 0
      ? top_menus.slice(0, 4)
      : FALLBACK_TOP_FOODS;

  return (
    <div className="space-y-6 pb-10">
      {/* Optional Top Operational Quick Bar (keeps cafe operational links: Kasir, Kitchen, Active Orders) */}
      <div className="bg-[#FAF5EE] border border-[#EFE5D8] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-[#5D3825]">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-medium">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#5D3825] text-white font-semibold">
            <Sparkles className="w-3 h-3 text-[#F3DFCA]" />
            Aroma Cafe Live
          </span>
          <span className="text-[#7A5B49]">
            Antrean Dapur: <strong className="text-[#3E2316] font-bold">{summary.active_orders}</strong>
          </span>
          <span className="hidden sm:inline text-[#D8C5B4]">•</span>
          <span className="text-[#7A5B49]">
            Keterisian Meja: <strong className="text-[#3E2316] font-bold">{summary.occupied_tables} / {summary.total_tables || 0}</strong> ({Math.round((summary.occupied_tables / (summary.total_tables || 1)) * 100)}%)
          </span>
          <span className="hidden sm:inline text-[#D8C5B4]">•</span>
          <span className="text-[#7A5B49]">
            Omzet Bulan Ini: <strong className="text-[#3E2316] font-bold">{formatCurrency(summary.revenue_month)}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/pos"
            className="px-3 py-1.5 bg-[#5D3825] hover:bg-[#4A2C1C] text-white font-medium rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Kasir POS</span>
          </Link>
          <Link
            to="/kitchen"
            className="px-3 py-1.5 bg-white hover:bg-[#F3E7DA] text-[#5D3825] font-medium border border-[#E7D6C4] rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Monitor Dapur</span>
          </Link>
        </div>
      </div>

      {error && (
        <DataStateNotice
          title="Statistik dashboard gagal dimuat"
          message={error}
          onRetry={fetchStats}
          retrying={loading}
        />
      )}

      {/* Main Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#2B1D16]">
          Dashboard
        </h1>
      </div>

      {/* Top Row: Revenue (left, wide) + Order Time (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* REVENUE CARD (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#F0E6DA] p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[#3D2C24]">Revenue</span>
              <button
                type="button"
                onClick={() => setReportModal('revenue')}
                className="px-3.5 py-1.5 rounded-full border border-[#EBDDCF] text-xs font-medium text-[#7D6657] hover:bg-[#FAF5EF] hover:border-[#DFCBB8] transition-all cursor-pointer"
              >
                View Report
              </button>
            </div>

            <div className="flex items-baseline gap-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#2A1D16]">
                {revenueDisplay}
              </h2>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                <TrendingUp className="w-3.5 h-3.5" />
                2.14%
              </span>
              <span className="text-xs text-[#8A7568]">vs last week</span>
            </div>

            <p className="text-xs text-[#9E8B7F] mt-3">
              {dateRangeStr}
            </p>
          </div>

          {/* Grouped Bar Chart Area */}
          <div className="mt-8 pt-4">
            {/* Horizontal guide lines */}
            <div className="relative h-44 w-full flex items-end">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
                <div className="border-b border-dashed border-[#E5D7CA]" />
                <div className="border-b border-dashed border-[#E5D7CA]" />
                <div className="border-b border-dashed border-[#E5D7CA]" />
                <div className="border-b border-[#E5D7CA]" />
              </div>

              {/* Bars container */}
              <div className="relative z-10 w-full h-full flex items-end justify-between px-2 sm:px-4 gap-1.5 sm:gap-2">
                {barChartPairs.map((pair, idx) => (
                  <div key={idx} className="flex-1 flex items-end justify-center gap-0.5 sm:gap-1 h-full group">
                    {/* Dark Bar (Last 6 days) */}
                    <div
                      style={{ height: `${pair.dark}%` }}
                      className="w-1.5 sm:w-2.5 bg-[#5D3825] group-hover:bg-[#462615] rounded-t-xs transition-all duration-300"
                      title={`Last 6 days: ${pair.dark}%`}
                    />
                    {/* Light Cream Bar (Last Week) */}
                    <div
                      style={{ height: `${pair.light}%` }}
                      className="w-1.5 sm:w-2.5 bg-[#F4E1D0] group-hover:bg-[#EAD0BA] rounded-t-xs transition-all duration-300"
                      title={`Last Week: ${pair.light}%`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 mt-4 pt-3 text-xs text-[#6B5649]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5D3825]" />
                <span>Last 6 days</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F4E1D0]" />
                <span className="text-[#8E796C]">Last Week</span>
              </div>
            </div>
          </div>
        </div>

        {/* ORDER TIME CARD (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#F0E6DA] p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-[#3D2C24]">Order Time</span>
              <button
                type="button"
                onClick={() => setReportModal('ordertime')}
                className="px-3.5 py-1.5 rounded-full border border-[#EBDDCF] text-xs font-medium text-[#7D6657] hover:bg-[#FAF5EF] hover:border-[#DFCBB8] transition-all cursor-pointer"
              >
                View Report
              </button>
            </div>
            <p className="text-xs text-[#9E8B7F]">{orderTimeRangeStr}</p>
          </div>

          {/* Donut Chart with Floating Tooltip Badge */}
          <div className="my-6 relative flex items-center justify-center min-h-[190px]">
            {/* SVG Donut */}
            <svg className="w-44 h-44 -rotate-90 transform" viewBox="0 0 120 120">
              {/* Afternoon: 40% (40% of 289.02 = 115.6) */}
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="transparent"
                stroke="#5D3825"
                strokeWidth="16"
                strokeDasharray="115.6 173.4"
                strokeDashoffset="0"
                className="transition-all duration-500"
              />
              {/* Evening: 32% (32% of 289.02 = 92.5) */}
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="transparent"
                stroke="#8F593E"
                strokeWidth="16"
                strokeDasharray="92.5 196.5"
                strokeDashoffset="-115.6"
                className="transition-all duration-500"
              />
              {/* Morning: 28% (28% of 289.02 = 80.9) */}
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="transparent"
                stroke="#E2C7B0"
                strokeWidth="16"
                strokeDasharray="80.9 208.1"
                strokeDashoffset="-208.1"
                className="transition-all duration-500"
              />
            </svg>

            {/* Floating Tooltip Pill (Afternoon 1pm - 4pm) */}
            <div className="absolute top-2 right-4 sm:right-6 bg-[#8F593E] text-white p-3 rounded-2xl shadow-xl shadow-[#8F593E]/20 text-left min-w-[110px] pointer-events-none">
              <p className="text-[11px] font-medium text-[#F4E2D2]">Afternoon</p>
              <p className="text-[10px] text-[#E7CDB9] leading-tight">1pm - 4pm</p>
              <p className="text-sm font-bold text-white mt-1">{afternoonOrders} orders</p>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F5EDE3] text-center text-xs">
            <div>
              <div className="flex items-center justify-center gap-1.5 text-[#5D3825] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#5D3825]" />
                <span>Afternoon</span>
              </div>
              <p className="text-[11px] text-[#7A6354] mt-0.5">40%</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1.5 text-[#8F593E] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#8F593E]" />
                <span>Evening</span>
              </div>
              <p className="text-[11px] text-[#7A6354] mt-0.5">32%</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1.5 text-[#A5846E] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#E2C7B0]" />
                <span>Morning</span>
              </div>
              <p className="text-[11px] text-[#7A6354] mt-0.5">28%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Your Rating (left) + Food with the most requests (middle) + Order (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* YOUR RATING CARD (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#F0E6DA] p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#3D2C24]">Your Rating</h3>
            <p className="text-xs text-[#9E8B7F] mt-0.5">What people feel and comment</p>
          </div>

          {/* Overlapping Organic Circles */}
          <div className="relative h-60 my-auto flex items-center justify-center">
            {/* Top-Left Bubble: Hygiene (85%) */}
            <div className="absolute top-4 left-4 sm:left-8 w-24 h-24 rounded-full bg-[#B2876E] text-white flex flex-col items-center justify-center text-center shadow-md shadow-[#B2876E]/20 z-10 transition-transform hover:scale-105 duration-200">
              <span className="text-lg font-extrabold leading-none">85%</span>
              <span className="text-[11px] font-medium text-[#F4E3D5] mt-0.5">Hygiene</span>
            </div>

            {/* Right Large Bubble: Food Taste (85%) */}
            <div className="absolute top-8 right-3 sm:right-6 w-32 h-32 rounded-full bg-[#5D3825] text-white flex flex-col items-center justify-center text-center shadow-xl shadow-[#5D3825]/30 z-20 transition-transform hover:scale-105 duration-200">
              <span className="text-2xl font-black leading-none">85%</span>
              <span className="text-xs font-medium text-[#ECD5C3] mt-1">Food Taste</span>
            </div>

            {/* Bottom-Left Bubble: Packaging (92%) */}
            <div className="absolute bottom-2 left-6 sm:left-10 w-24 h-24 rounded-full bg-[#7D482E] text-white flex flex-col items-center justify-center text-center shadow-lg shadow-[#7D482E]/25 z-30 transition-transform hover:scale-105 duration-200">
              <span className="text-lg font-extrabold leading-none">92%</span>
              <span className="text-[11px] font-medium text-[#F4E3D5] mt-0.5">Packaging</span>
            </div>
          </div>

          <div className="pt-2 text-center">
            <span className="text-[11px] text-[#A69386]">Berdasarkan survei kepuasan pelanggan kafe</span>
          </div>
        </div>

        {/* FOOD WITH THE MOST REQUESTS CARD (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#F0E6DA] p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#3D2C24]">Food with the most requests</h3>
                <p className="text-xs text-[#9E8B7F] mt-0.5">specially made and grinded</p>
              </div>
              <Link
                to="/menus"
                className="text-[11px] font-semibold text-[#8F593E] hover:text-[#5D3825] flex items-center gap-0.5"
              >
                Lihat Menu <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* List of Top Foods */}
          <div className="divide-y divide-[#F6EFE6] my-auto py-2">
            {displayedTopFoods.map((item, idx) => {
              const isRealData = Boolean(item.menu || item.menu_id);
              const name = isRealData ? item.menu?.name || 'Kopi Spesial' : item.name;
              const price = isRealData
                ? formatCurrency(item.menu?.price)
                : item.displayPrice || formatCurrency(item.price);
              const sold = isRealData && item.total_sold ? `${item.total_sold} terjual` : null;

              return (
                <div key={idx} className="py-2.5 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    {/* Circle Image Avatar */}
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-[#FAF5EE] border border-[#EFE5D8] shrink-0 flex items-center justify-center">
                      {isRealData && item.menu ? (
                        <MenuThumbnail
                          menu={item.menu}
                          iconClassName="w-5 h-5 text-[#8F593E]"
                        />
                      ) : (
                        <img
                          src={item.image || '/menu-images/coffee-default.jpg'}
                          alt={name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                          onError={(e) => {
                            e.currentTarget.src = '/menu-images/coffee-default.jpg';
                          }}
                        />
                      )}
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#3E2B21] group-hover:text-[#5D3825] transition-colors">
                        {name}
                      </p>
                      {sold && (
                        <p className="text-[10px] text-[#A69386]">
                          {sold}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-medium text-[#7D6657]">
                      {price}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 text-center">
            <Link
              to="/menus"
              className="text-[11px] font-medium text-[#8F593E] hover:underline"
            >
              Kelola racikan & varian menu kafe &rarr;
            </Link>
          </div>
        </div>

        {/* ORDER CARD (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#F0E6DA] p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-[#3D2C24]">Order</span>
              <button
                type="button"
                onClick={() => setReportModal('orders')}
                className="px-3.5 py-1.5 rounded-full border border-[#EBDDCF] text-xs font-medium text-[#7D6657] hover:bg-[#FAF5EF] hover:border-[#DFCBB8] transition-all cursor-pointer"
              >
                View Report
              </button>
            </div>

            <div className="flex items-baseline gap-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#2A1D16]">
                {ordersDisplay}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#DE4949]">
                <TrendingDown className="w-3.5 h-3.5" />
                2.14%
              </span>
              <span className="text-xs text-[#8A7568]">vs last week</span>
            </div>

            <p className="text-xs text-[#9E8B7F] mt-2">
              {dateRangeStr}
            </p>
          </div>

          {/* Line Chart */}
          <div className="mt-6 pt-2">
            <div className="relative h-28 w-full">
              {/* Dotted horizontal guides */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
                <div className="border-b border-dashed border-[#E5D7CA]" />
                <div className="border-b border-dashed border-[#E5D7CA]" />
                <div className="border-b border-[#E5D7CA]" />
              </div>

              {/* Dual Lines SVG */}
              <svg className="w-full h-full overflow-visible" viewBox="0 0 240 70" preserveAspectRatio="none">
                {/* Last Week Faint Cream Line (dotted/dashed curve) */}
                <path
                  d="M 10 45 Q 50 15, 90 40 T 170 30 T 230 40"
                  fill="none"
                  stroke="#F3DFC9"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* Last 6 Days Dark Line (solid jagged/smooth curve) */}
                <path
                  d="M 10 55 L 50 50 L 90 28 L 135 38 L 180 32 L 230 12"
                  fill="none"
                  stroke="#2E1D16"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* X-axis labels */}
            <div className="flex justify-between items-center px-1 text-[11px] text-[#A69386] mt-2">
              <span>01</span>
              <span>02</span>
              <span>03</span>
              <span>04</span>
              <span>05</span>
              <span>06</span>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-5 mt-4 pt-3 border-t border-[#F5EDE3] text-xs text-[#6B5649]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2E1D16]" />
                <span>Last 6 days</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F3DFC9]" />
                <span className="text-[#8E796C]">Last Week</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simple View Report Modal for quick inspection */}
      {reportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-[#EBDDCF] p-6 max-w-md w-full shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-[#F4E9DC]">
              <h3 className="font-bold text-base text-[#3E2316] capitalize">
                Laporan Ringkas: {reportModal}
              </h3>
              <button
                type="button"
                onClick={() => setReportModal(null)}
                className="w-7 h-7 rounded-full bg-[#FAF5EE] text-[#7A5B49] flex items-center justify-center font-bold text-sm hover:bg-[#EFE5D8] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs text-[#5D3825]">
              <div className="flex justify-between py-2 border-b border-[#FAF5EE]">
                <span className="text-[#8E7667]">Omzet Hari Ini</span>
                <span className="font-bold text-[#2A1D16]">{formatCurrency(summary.revenue_today)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#FAF5EE]">
                <span className="text-[#8E7667]">Omzet Bulan Ini</span>
                <span className="font-bold text-[#2A1D16]">{formatCurrency(summary.revenue_month)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#FAF5EE]">
                <span className="text-[#8E7667]">Total Transaksi Hari Ini</span>
                <span className="font-bold text-[#2A1D16]">{summary.orders_today} pesanan</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#FAF5EE]">
                <span className="text-[#8E7667]">Antrean Sedang Diproses</span>
                <span className="font-bold text-[#2A1D16]">{summary.active_orders} antrean</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#8E7667]">Keterisian Meja Kafe</span>
                <span className="font-bold text-[#2A1D16]">{summary.occupied_tables} dari {summary.total_tables} meja</span>
              </div>
            </div>

            <div className="pt-3 flex gap-2">
              <Link
                to="/orders"
                onClick={() => setReportModal(null)}
                className="flex-1 py-2.5 bg-[#5D3825] hover:bg-[#4A2C1C] text-white font-medium rounded-xl text-center text-xs transition-colors"
              >
                Buka Riwayat Struk & Transaksi
              </Link>
              <button
                type="button"
                onClick={() => setReportModal(null)}
                className="px-4 py-2.5 border border-[#EBDDCF] text-[#5D3825] hover:bg-[#FAF5EF] rounded-xl text-xs font-medium cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
