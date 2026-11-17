import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTrading } from '../../context/TradingContext';
import { 
  LayoutDashboard, 
  TrendingUp, 
  LineChart, 
  PieChart, 
  Layers, 
  History, 
  Wallet, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Receipt, 
  Bell, 
  User, 
  ShieldCheck, 
  Settings, 
  HelpCircle, 
  LogOut,
  ShieldAlert,
  X,
  Star
} from 'lucide-react';

export const Sidebar = ({
  currentPage,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { logout, isAdmin } = useAuth();
  const { openPositions, notifications } = useTrading();

  const openPositionsCount = openPositions.length;
  const unreadNotifsCount = notifications.filter(n => !n.read).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'watchlist', label: 'Watchlist', icon: Star },
    { id: 'markets', label: 'Markets', icon: TrendingUp },
    { id: 'trade', label: 'Trade Terminal', icon: LineChart },
    { id: 'portfolio', label: 'Portfolio', icon: PieChart },
    { id: 'positions', label: 'Open Positions', icon: Layers, badge: openPositionsCount > 0 ? openPositionsCount : undefined },
    { id: 'history', label: 'Trade History', icon: History },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'deposits', label: 'Deposits (M-Pesa)', icon: ArrowDownLeft },
    { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifsCount > 0 ? unreadNotifsCount : undefined },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'verification', label: 'Verification (KYC)', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'support', label: 'Support & Tickets', icon: HelpCircle },
  ];

  const handleSelect = (id) => {
    onNavigate(id);
    onCloseMobile();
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
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0a0e17] border-r border-slate-800/80 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand bar */}
        <div className="h-16 px-5 border-b border-slate-800/80 flex items-center justify-between">
          <button
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <TrendingUp className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">FX KENYA</span>
              <div className="text-[10px] text-slate-500 leading-none">Multi-Market Platform</div>
            </div>
          </button>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Navigation Items */}
        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          <div className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            Trading & Markets
          </div>
          {navItems.slice(0, 6).map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? 'bg-white/20 text-white' : 'bg-blue-500/20 text-blue-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            Finance & Wallet
          </div>
          {navItems.slice(6, 10).map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
              </button>
            );
          })}

          <div className="pt-4 px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            Account & System
          </div>
          {navItems.slice(10).map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? 'bg-white/20 text-white' : 'bg-blue-500/20 text-blue-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Admin console link if admin */}
          {isAdmin && (
            <button
              onClick={() => handleSelect('admin')}
              className={`w-full flex items-center justify-between px-3 py-2 mt-2 text-xs font-medium rounded-lg transition-colors ${
                currentPage === 'admin'
                  ? 'bg-amber-600 text-white font-semibold'
                  : 'text-amber-400 hover:text-amber-200 hover:bg-amber-500/10'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4" />
                <span>Admin Console</span>
              </div>
            </button>
          )}
        </div>

        {/* Footer info & Logout */}
        <div className="p-3 border-t border-slate-800/80 bg-[#090d15]">
          <button
            onClick={() => {
              logout();
              onNavigate('home');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-400/90 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};