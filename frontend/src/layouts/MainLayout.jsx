import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function MainLayout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const getPageTitle = (pathname) => {
    switch (pathname) {
      case '/dashboard':
        return 'Dashboard';
      case '/pos':
        return 'Food Order / POS';
      case '/kitchen':
        return 'Display Dapur';
      case '/menus':
        return 'Manage Menu';
      case '/tables':
        return 'Kelola Meja';
      case '/orders':
        return 'Customer Review & Riwayat';
      case '/users':
        return 'Kelola Pengguna';
      default:
        return 'Aroma Cafe';
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FDFBF9]">
      <Sidebar open={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title={getPageTitle(location.pathname)}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-7 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
