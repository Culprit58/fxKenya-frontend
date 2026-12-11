import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ListChecks,
  Briefcase,
  LogOut,
  ShieldAlert,
  X,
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

  const normalizedRole = String(user?.role || '').toLowerCase().trim();
  const canAccessAdmin = Boolean(isAdmin || ADMIN_ROLES.has(normalizedRole));
  const isPhoneVerified = Boolean(user?.phone_verified || user?.phoneVerified);
  const isLocked = Boolean(user && !isPhoneVerified);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'watchlist', label: 'Tasks', icon: ListChecks },
    { id: 'trade', label: 'Workspace', icon: Briefcase },
    { id: 'verification', label: 'Training Activation', icon: ShieldCheck },
    { id: 'profile', label: 'Profile & Settings', icon: User },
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
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-[#111827] border-r border-slate-200/90 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand bar */}
        <div className="h-16 px-5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => handleSelect(isLocked ? 'dashboard' : 'home')}
            className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
          >
            <img
              src="/logo.jpeg"
              alt="AfriLugha Logo"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm group-hover:scale-105 group-hover:border-[#FACC15] transition-all duration-300 shrink-0"
            />
            <div>
              <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                AfriLugha
              </span>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-none mt-0.5">
                Native AI Platform
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-[#161F33] transition-colors cursor-pointer"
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
                    ? 'Complete one-time KSh 100 training fee to unlock'
                    : item.label
                }
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs rounded-2xl transition-all ${
                  isItemLocked
                    ? 'opacity-45 cursor-not-allowed font-medium text-slate-400 dark:text-slate-500'
                    : isActive
                    ? 'bg-[#FACC15] text-slate-950 font-extrabold shadow-sm shadow-amber-500/20 cursor-pointer'
                    : 'font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#161F33] cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive && !isItemLocked
                        ? 'text-slate-950'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {isItemLocked && (
                  <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                )}
              </button>
            );
          })}

          {/* Admin console link only visible to verified admins */}
          {canAccessAdmin && !isLocked && (
            <button
              type="button"
              onClick={() => handleSelect('admin')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 mt-2 text-xs rounded-2xl transition-all cursor-pointer ${
                currentPage === 'admin'
                  ? 'bg-[#FACC15] text-slate-950 font-extrabold shadow-sm shadow-amber-500/20'
                  : 'font-bold text-amber-600 dark:text-[#FACC15] hover:bg-amber-400/10'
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
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0B101D] shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-2xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};