import {
  ChefHat,
  ClipboardList,
  ShoppingBag,
  Table2,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';

export const NAV_LINKS = [
  { label: 'Fitur', href: '#fitur' },
  { label: 'Alur Kerja', href: '#alur' },
  { label: 'Peran', href: '#peran' },
  { label: 'Teknologi', href: '#teknologi' },
  { label: 'Demo', href: '#demo' },
];

export const HERO_STATS = [
  { value: '3', label: 'Peran pengguna' },
  { value: '6', label: 'Modul operasional' },
  { value: '1', label: 'Alur terintegrasi' },
];

export const FEATURES = [
  {
    icon: ShoppingBag,
    title: 'POS Kasir Cepat',
    description:
      'Proses pesanan dine-in maupun takeaway, hitung pajak otomatis, dan cetak struk dalam satu alur.',
  },
  {
    icon: ChefHat,
    title: 'Kitchen Display System',
    description:
      'Tiket pesanan masuk ke dapur secara real-time dengan status Pending, Cooking, dan Ready.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Katalog & HPP',
    description:
      'Kelola foto, harga jual, HPP, margin keuntungan, dan ketersediaan menu tanpa spreadsheet.',
  },
  {
    icon: Table2,
    title: 'Manajemen Meja',
    description:
      'Pantau status meja tersedia, terisi, atau reservasi langsung dari denah visual kafe.',
  },
  {
    icon: ClipboardList,
    title: 'Riwayat & Struk',
    description:
      'Cari transaksi, lihat rincian, cetak ulang struk, dan kelola riwayat pesanan dengan mudah.',
  },
  {
    icon: TrendingUp,
    title: 'Dashboard Analitik',
    description:
      'Omzet harian dan bulanan, jumlah transaksi, utilisasi meja, hingga menu terlaris.',
  },
];

export const WORKFLOW = [
  {
    icon: ShoppingBag,
    title: 'Pesan & bayar',
    description:
      'Kasir memilih menu dan meja, lalu memproses pembayaran tunai maupun non-tunai.',
  },
  {
    icon: ChefHat,
    title: 'Dapur memasak',
    description:
      'Pesanan otomatis muncul di Kitchen Display dan statusnya diperbarui setiap tahap.',
  },
  {
    icon: ClipboardList,
    title: 'Selesai & terlaporkan',
    description:
      'Transaksi tercatat, stok berkurang, dan dashboard terisi otomatis tanpa rekap manual.',
  },
];

export const ROLE_ACCESS = [
  {
    name: 'Admin / Manager',
    description:
      'Akses penuh ke dashboard, katalog menu, meja, pengguna, dan seluruh riwayat transaksi.',
    points: ['Dashboard analitik', 'Kelola pengguna', 'Semua modul'],
  },
  {
    name: 'Kasir',
    description:
      'Fokus pada pelayanan pelanggan: POS, pembayaran, meja, katalog menu, dan riwayat.',
    points: ['POS & pembayaran', 'Kelola meja', 'Kelola menu'],
  },
  {
    name: 'Dapur / Barista',
    description:
      'Layar antrean khusus dapur untuk memantau dan memperbarui status setiap pesanan.',
    points: ['Kitchen Display', 'Update status', 'Antrean real-time'],
  },
];

export const TECH_STACK = [
  'React 19',
  'Vite 8',
  'Tailwind CSS 4',
  'Laravel 12',
  'Sanctum',
  'MySQL',
];

export const SECURITY_POINTS = [
  'RBAC: hak akses admin, kasir, dan dapur dipisahkan.',
  'Token Sanctum dengan validasi sesi aktif.',
  'Validasi input dan sanitasi teks di sisi API.',
  'Rate limiting pada endpoint login.',
];

export const PROBLEMS = [
  'Pesanan dicatat di kertas dan rawan hilang.',
  'Stok serta ketersediaan menu tidak sinkron.',
  'Laporan omzet harus direkap manual.',
];

export const SOLUTIONS = [
  'Satu alur dari pesanan sampai struk.',
  'Status menu dan stok diperbarui otomatis.',
  'Dashboard omzet dan transaksi real-time.',
];

export const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@cafe.com' },
  { role: 'Kasir', email: 'kasir@cafe.com' },
  { role: 'Dapur', email: 'dapur@cafe.com' },
];
