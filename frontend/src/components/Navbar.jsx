import React, { useState, useEffect } from 'react';
import { Clock, Menu, Search, Bell, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ title, onOpenSidebar }) {
  const { user } = useAuth();
  const [timeStr, setTimeStr] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      );
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#F0E6DA] bg-white px-4 sm:px-8">
      {/* Left: Mobile hamburger & title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Buka menu navigasi"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EFE5D8] text-[#7A6152] transition-colors hover:bg-[#FAF5EE] lg:hidden"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>
        {title && (
          <span className="hidden md:inline-block text-xs font-semibold text-[#8C7667]">
            {title}
          </span>
        )}
      </div>

      {/* Center: Search input bar (matching reference design) */}
      <div className="flex-1 max-w-md mx-2 sm:mx-6">
        <div className="relative flex items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            className="w-full pl-5 pr-10 py-2 rounded-full bg-[#FAF5EE]/90 border border-[#EFE5D8] text-xs text-[#4A3528] placeholder-[#AC988B] focus:outline-none focus:border-[#5D3825] focus:bg-white transition-all shadow-2xs"
          />
          <Search className="w-3.5 h-3.5 text-[#AC988B] absolute right-3.5 pointer-events-none" />
        </div>
      </div>

      {/* Right: User Profile, Dropdown, and Bell Icon */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        {/* Real-time Clock */}
        <div className="hidden xl:flex items-center space-x-1.5 text-xs text-[#8A7568]">
          <Clock className="w-3.5 h-3.5 text-[#AC988B]" />
          <span>{timeStr} WIB</span>
        </div>

        {/* User Card with Avatar and Chevron */}
        <div className="flex items-center gap-2.5 cursor-pointer py-1 px-2 rounded-full hover:bg-[#FAF5EE] transition-colors">
          <div className="w-8 h-8 rounded-full bg-[#EAD5C3] text-[#5D3825] font-bold flex items-center justify-center text-xs shadow-2xs overflow-hidden">
            <img
              src="/icon_user.png"
              alt="User Avatar"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span className="hidden group-only:inline">
              {user?.name ? user.name[0].toUpperCase() : 'F'}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-xs font-semibold text-[#3A2216]">
              {user?.name || 'Fan Coffee'}
            </span>
            <ChevronDown className="w-3 h-3 text-[#A38F82]" />
          </div>
        </div>

        {/* Notification Bell with Badge */}
        <button
          type="button"
          aria-label="Notifikasi"
          className="relative flex items-center justify-center p-2 rounded-full text-[#7A6152] hover:bg-[#FAF5EE] hover:text-[#3A2216] transition-colors"
        >
          <Bell className="w-4 h-4" />
          {/* Red unread dot */}
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E04B38] ring-2 ring-white" />
        </button>
      </div>
    </header>
  );
}
