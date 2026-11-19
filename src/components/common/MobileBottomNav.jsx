import React from 'react';
import { LayoutDashboard, LineChart, TrendingUp, PieChart, Wallet } from 'lucide-react';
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

export const MobileBottomNav = ({ activePage, setActivePage }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'trade', label: 'CFDs', icon: LineChart },
    { id: 'markets', label: 'Exchange', icon: TrendingUp },
    { id: 'portfolio', label: 'Portfolio', icon: PieChart },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
  ];

  const handleSelect = (pageId) => {
    if (!isAuthenticated && PROTECTED_PAGES.has(pageId)) {
      setActivePage('login');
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
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex flex-col items-center justify-center py-1 transition-colors ${
                isActive
                  ? 'text-[#f9572a]'
                  : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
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