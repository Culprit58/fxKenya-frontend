import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTrading } from '../../context/TradingContext';
import {
  LayoutDashboard,
  LineChart,
  Layers,
  HelpCircle,
  LogOut,
  ShieldAlert,
  X,
  Star,
  User,
  ShieldCheck,
  Lock,
} from 'lucide-react';

const ADMIN_ROLES = new Set(['admin', 'superadmin', 'administrator']);
const UNVERIFIED_ALLOWED_PAGES = new Set(['dashboard', 'verification']);

export const Sidebar = ({
  currentPage,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { logout, isAdmin, user } = useAuth();
  const { openPositions = [] } = useTrading();

  const openPositionsCount = openPositions.length;
  const normalizedRole = String(user?.role || '').toLowerCase().trim();
  const canAccessAdmin = Boolean(isAdmin || ADMIN_ROLES.has(normalizedRole));
  const isPhoneVerified = Boolean(user?.phone_verified || user?.phoneVerified);
  const isLocked = Boolean(user && !isPhoneVerified);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'watchlist', label: 'Watchlist', icon: Star },
    { id: 'trade', label: 'Trade Terminal', icon: LineChart },
    {
      id: 'positions',
      label: 'Open Positions',
      icon: Layers,
      badge: openPositionsCount > 0 ? openPositionsCount : undefined,
    },
    { id: 'verification', label: 'Verification', icon: ShieldCheck },
    { id: 'profile', label: 'Profile & Settings', icon: User },
    { id: 'support', label: 'Support & Tickets', icon: HelpCircle },
  ];

  const handleSelect = (id) => {
    if (isLocked && !UNVERIFIED_ALLOWED_PAGES.has(id)) {
      onNavigate('verification');
      onCloseMobile();
      return;
    }
    if (id === 'admin' && !canAccessAdmin) {
      onNavigate('dashboard');
      onCloseMobile();
      return;
    }
    onNavigate(id);
    onCloseMobile();
  };

  const handleLogout = async () => {
    try {
      if (logout) {
        await logout();
      }
    } finally {
      onCloseMobile();
      onNavigate('home');
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-[#141414] border-r border-[#e5e5e8] dark:border-slate-800/80 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand bar */}
        <div className="h-16 px-5 border-b border-[#e5e5e8] dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => handleSelect(isLocked ? 'dashboard' : 'home')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="w-8 h-8 rounded-xl bg-[#f9572a] flex items-center justify-center text-white shadow-md shadow-[#f9572a]/20">
              <img
                src="/logo.jpeg"
                alt="FX Kenya Logo"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[#e5e5e8] dark:border-[#242428] shadow-sm group-hover:scale-105 group-hover:border-[#f9572a]/60 transition-all duration-300"
              />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-[#121214] dark:text-white">
                FX KENYA
              </span>
              <div className="text-[10px] text-[#6e6e73] dark:text-slate-500 leading-none">
                Multi-Market Platform
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Navigation Items */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const isItemLocked = isLocked && !UNVERIFIED_ALLOWED_PAGES.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={isItemLocked}
                onClick={() => handleSelect(item.id)}
                title={
                  isItemLocked
                    ? 'Complete KSh 21 Phone Verification to unlock'
                    : item.label
                }
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-xl transition-colors ${
                  isItemLocked
                    ? 'opacity-45 cursor-not-allowed text-[#6e6e73] dark:text-slate-500'
                    : isActive
                    ? 'bg-[#f9572a] text-white font-semibold shadow-sm shadow-[#f9572a]/25'
                    : 'text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-slate-100 hover:bg-[#f6f6f7] dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive && !isItemLocked
                        ? 'text-white'
                        : 'text-[#6e6e73] dark:text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {isItemLocked ? (
                  <Lock className="w-3.5 h-3.5 text-[#6e6e73] dark:text-slate-500" />
                ) : (
                  item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#f9572a]/10 text-[#f9572a]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )
                )}
              </button>
            );
          })}

          {/* Admin console link only visible to verified admins */}
          {canAccessAdmin && !isLocked && (
            <button
              type="button"
              onClick={() => handleSelect('admin')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 mt-2 text-xs font-medium rounded-xl transition-colors ${
                currentPage === 'admin'
                  ? 'bg-amber-600 text-white font-semibold'
                  : 'text-amber-600 dark:text-amber-400 hover:opacity-80 hover:bg-amber-500/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-4 h-4" />
                <span>Admin Console</span>
              </div>
            </button>
          )}
        </div>

        {/* Footer info & Logout - Aligned cleanly at the bottom */}
        <div className="p-3 border-t border-[#e5e5e8] dark:border-slate-800/80 bg-[#f6f6f7] dark:bg-[#090d15] shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
