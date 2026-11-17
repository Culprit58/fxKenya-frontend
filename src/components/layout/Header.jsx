import React, { useState } from 'react';
import { useTrading } from '../../context/TradingContext';
import { useAuth } from '../../context/AuthContext';
import { formatKES } from '../../data/markets';
import { 
  TrendingUp, 
  Bell, 
  RotateCcw, 
  PlusCircle, 
  ShieldCheck, 
  User, 
  LogOut, 
  ChevronDown, 
  Menu,
  X,
  CreditCard
} from 'lucide-react';

export const Header = ({
  currentPage,
  onOpenMpesaDeposit,
  onNavigate,
  onToggleMobileSidebar,
}) => {
  const { accountMode, setAccountMode, currentBalance, resetDemoBalance, notifications, markNotificationRead } = useTrading();
  const { user, logout, isAdmin, toggleAdminMode } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-30 bg-[#0c121f] border-b border-slate-800/80 px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger + Breadcrumbs / Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-white font-bold text-lg tracking-tight hover:text-blue-400 transition-colors"
          >
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white">
              <TrendingUp className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="hidden sm:inline">FX Kenya</span>
          </button>
          <span className="text-slate-600 hidden sm:inline">/</span>
          <span className="text-xs sm:text-sm font-medium text-slate-400 capitalize">
            {currentPage.replace('-', ' ')}
          </span>
        </div>
      </div>

      {/* Center: Account Switcher (Demo / Real) & Balance in KSh */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Account Mode Segmented Button */}
        <div className="flex items-center p-0.5 bg-[#141b2d] border border-slate-700/80 rounded-lg">
          <button
            onClick={() => setAccountMode('demo')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
              accountMode === 'demo'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            DEMO
          </button>
          <button
            onClick={() => setAccountMode('real')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
              accountMode === 'real'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            REAL
          </button>
        </div>

        {/* Balance Display */}
        <div className="text-right">
          <div className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
            {accountMode === 'demo' ? 'Virtual Equity' : 'Real Equity'}
          </div>
          <div className="text-sm sm:text-base font-mono font-bold text-white tabular-nums tracking-tight">
            {formatKES(currentBalance.equity)}
          </div>
        </div>

        {/* Quick Deposit / Reset */}
        {accountMode === 'demo' ? (
          <button
            onClick={resetDemoBalance}
            title="Reset Demo virtual funds to KSh 1,000,000"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset KSh 1M</span>
          </button>
        ) : (
          <button
            onClick={onOpenMpesaDeposit}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors shadow-sm shadow-emerald-500/20 whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>M-Pesa Deposit</span>
          </button>
        )}
      </div>

      {/* Right: Notifications, Admin toggle, User Avatar */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Admin mode toggle indicator */}
        <button
          onClick={toggleAdminMode}
          title="Toggle Admin View"
          className={`hidden md:flex items-center gap-1 px-2 py-1 text-xs rounded border transition-colors ${
            isAdmin
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'text-slate-500 border-slate-800 hover:text-slate-300'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="text-[11px]">{isAdmin ? 'Admin' : 'Trader'}</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/60 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#101726] border border-slate-700 rounded-xl shadow-2xl py-2 z-50">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800">
                <span className="text-xs font-semibold text-white">Notifications</span>
                <span className="text-[11px] text-slate-400 font-mono">{unreadCount} new</span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                {notifications.length === 0 ? (
                  <div className="p-4 text-xs text-center text-slate-500">No notifications</div>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-3 text-xs cursor-pointer hover:bg-slate-800/40 transition-colors ${
                        n.read ? 'opacity-70' : 'bg-blue-500/5'
                      }`}
                    >
                      <div className="font-semibold text-slate-200 mb-0.5">{n.title}</div>
                      <div className="text-slate-400 text-[11px] leading-relaxed">{n.message}</div>
                      <div className="text-[10px] text-slate-500 mt-1 font-mono">
                        {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-800/60 transition-colors"
          >
            <img
              src={user?.avatarUrl || '/src/assets/images/user_avatar_trader_1794471986547.jpg'}
              alt={user?.fullName || 'Trader'}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-slate-700"
            />
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-[#101726] border border-slate-700 rounded-xl shadow-2xl py-2 z-50">
              <div className="px-3 py-2 border-b border-slate-800">
                <div className="text-xs font-semibold text-white truncate">{user?.fullName || 'Cheruiyot Kiprono'}</div>
                <div className="text-[11px] text-slate-400 truncate">{user?.email || 'trader@fxkenya.co.ke'}</div>
                <div className="mt-1 flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                  <ShieldCheck className="w-3 h-3" />
                  <span>KYC Level {user?.kycTier || 1} Verified</span>
                </div>
              </div>
              <div className="py-1 text-xs">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('profile');
                  }}
                  className="w-full text-left px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800/60 flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>My Profile & Security</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('verification');
                  }}
                  className="w-full text-left px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800/60 flex items-center gap-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>KYC Verification</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('wallet');
                  }}
                  className="w-full text-left px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800/60 flex items-center gap-2"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Wallet & M-Pesa</span>
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onNavigate('admin');
                    }}
                    className="w-full text-left px-3 py-2 text-amber-300 hover:text-amber-200 hover:bg-slate-800/60 flex items-center gap-2 font-medium"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>Admin Console</span>
                  </button>
                )}
                <div className="border-t border-slate-800 my-1"></div>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                    onNavigate('home');
                  }}
                  className="w-full text-left px-3 py-2 text-red-400 hover:text-red-300 hover:bg-slate-800/60 flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};