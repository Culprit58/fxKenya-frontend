import React from 'react';
import {
  LayoutDashboard,
  Briefcase,
  ListChecks,
  Wallet,
  User,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PROTECTED_PAGES = new Set([
  'dashboard',
  'watchlist',
  'positions',
  'history',
  'portfolio',
  'wallet',
  'deposits',
  'withdrawals',
  'transactions',
  'notifications',
  'profile',
  'verification',
  'settings',
  'trade',
  'admin',
]);

const UNVERIFIED_ALLOWED_PAGES = new Set(['dashboard', 'verification']);

export const MobileBottomNav = ({ activePage, setActivePage }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  const isPhoneVerified = Boolean(user?.phone_verified || user?.phoneVerified);
  const isLocked = Boolean(user && !isPhoneVerified);

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'trade', label: 'Workspace', icon: Briefcase },
    { id: 'markets', label: 'Tasks', icon: ListChecks },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleSelect = (pageId) => {
    if (!isAuthenticated && PROTECTED_PAGES.has(pageId)) {
      setActivePage('login');
      return;
    }
    if (isLocked && !UNVERIFIED_ALLOWED_PAGES.has(pageId)) {
      setActivePage('verification');
      return;
    }
    setActivePage(pageId);
  };

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#0b0b0c] border-t border-[#e5e5e8] dark:border-[#242428] px-2 py-1.5 shadow-lg transition-colors duration-200"
    >
      <div className="grid grid-cols-5 items-center justify-between">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          const isTabLocked = isLocked && !UNVERIFIED_ALLOWED_PAGES.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={isTabLocked}
              onClick={() => handleSelect(item.id)}
              title={
                isTabLocked
                  ? 'Complete one-time KSh 100 training fee to unlock'
                  : item.label
              }
              className={`relative flex flex-col items-center justify-center py-1 transition-colors ${
                isTabLocked
                  ? 'opacity-40 cursor-not-allowed text-[#6e6e73] dark:text-[#8e8e93]'
                  : isActive
                  ? 'text-[#f9572a]'
                  : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
                {isTabLocked && (
                  <Lock className="w-2.5 h-2.5 text-[#f9572a] absolute -top-1 -right-1.5" />
                )}
              </div>
              <span
                className={`text-[10px] mt-1 font-medium tracking-tight ${
                  isActive ? 'font-bold' : ''
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
