import React, { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Coffee,
  ShoppingBag,
  UtensilsCrossed,
  ClipboardList,
  CreditCard,
  Users,
  HelpCircle,
  ChefHat,
  LogOut,
  X,
  Table2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { canAccessPath } from '../config/access';

export default function Sidebar({ open = false, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Menu items grouped exactly matching the reference design ("MENU" and "OTHERS")
  const primaryNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: Coffee },
    { label: 'Food Order', path: '/pos', icon: ShoppingBag },
    { label: 'Manage Menu', path: '/menus', icon: UtensilsCrossed },
    { label: 'Customer Review', path: '/orders', icon: ClipboardList },
  ];

  const secondaryNavItems = [
    { label: 'Tables', path: '/tables', icon: Table2 },
    { label: 'Payment', path: '/orders', icon: CreditCard },
    { label: 'Accounts', path: '/users', icon: Users },
    { label: 'Display Dapur', path: '/kitchen', icon: ChefHat },
  ];

  const filterAllowed = (items) => items.filter((item) => canAccessPath(user?.role, item.path));

  const allowedPrimary = filterAllowed(primaryNavItems);
  const allowedSecondary = filterAllowed(secondaryNavItems);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open, onClose]);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col border-r border-[#EFE5D8] bg-[#FAF5EE] text-[#4A3528] transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:translate-x-0 lg:transition-none ${open ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Brand Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 p-5 lg:p-6">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-xs ring-1 ring-[#EFE5D8]">
              <img
                src="/aroma_cafe.png"
                alt="Logo Aroma Cafe"
                className="h-8 w-8 object-contain"
              />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-[#3A2216]">Aroma Cafe</h1>
              <p className="text-[10px] text-[#9A8477]">Management System</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu navigasi"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9A8477] transition-colors hover:bg-[#F2E5D5] hover:text-[#5D3825] lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-2">
          {/* Section: MENU */}
          <div className="space-y-1.5">
            <div className="px-3 text-[11px] font-semibold tracking-wider text-[#B5A194] uppercase">
              MENU
            </div>
            {allowedPrimary.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all ${isActive
                      ? 'bg-[#5D3825] text-white shadow-md shadow-[#5D3825]/20 font-semibold'
                      : 'text-[#856F62] hover:bg-[#F2E6D8] hover:text-[#462C1D]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* Section: OTHERS */}
          <div className="space-y-1.5">
            <div className="px-3 text-[11px] font-semibold tracking-wider text-[#B5A194] uppercase">
              OTHERS
            </div>
            {allowedSecondary.map((item, idx) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={`${item.path}-${idx}`}
                  to={item.path}
                  end={false}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all ${isActive
                      ? 'bg-[#5D3825] text-white shadow-md shadow-[#5D3825]/20 font-semibold'
                      : 'text-[#856F62] hover:bg-[#F2E6D8] hover:text-[#462C1D]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* User Footer */}
        <div className="shrink-0 border-t border-[#EFE5D8] p-4">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F4E9DC]/60 mb-2">
            <div className="overflow-hidden pr-2">
              <p className="text-xs font-semibold text-[#3A2216] truncate">{user?.name || 'Fan Coffee'}</p>
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#8F593E]">
                {user?.role || 'staff'}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sistem</span>
          </button>
        </div>
      </aside>
    </>
  );
}
