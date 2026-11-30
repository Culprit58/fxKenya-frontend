import React, { useState, useEffect, useRef } from 'react';
import { useTrading } from '../../context/TradingContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  TrendingUp, 
  Bell, 
  ShieldCheck, 
  User, 
  LogOut, 
  ChevronDown, 
  Menu,
  CreditCard,
  Sun,
  Moon
} from 'lucide-react';

const UNVERIFIED_ALLOWED_PAGES = new Set(['dashboard', 'verification']);

export const Header = ({
  currentPage,
  onNavigate,
  onToggleMobileSidebar,
}) => {
  const { accountMode, setAccountMode, notifications, markNotificationRead } = useTrading();
  const { user, logout, isAdmin, toggleAdminMode } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notificationsRef = useRef(null);
  const profileMenuRef = useRef(null);
  const didForceRealDefault = useRef(false);

  const isPhoneVerified = Boolean(user?.phone_verified || user?.phoneVerified);
  const isUnverifiedLocked = Boolean(user && !isPhoneVerified);

  // Ensure account mode defaults to 'real' on initial load
  useEffect(() => {
    if (!didForceRealDefault.current && typeof setAccountMode === 'function') {
      didForceRealDefault.current = true;
      if (accountMode !== 'real') {
        setAccountMode('real');
      }
    }
  }, [accountMode, setAccountMode]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSafeNavigate = (destination) => {
    if (isUnverifiedLocked && !UNVERIFIED_ALLOWED_PAGES.has(destination)) {
      onNavigate('verification');
      return;
    }
    onNavigate(destination);
  };

  const effectiveMode = accountMode || 'real';
  const unreadCount = notifications.filter(n => !n.read).length;
  const userInitials = (user?.fullName || user?.full_name || 'Enock Cheruiyot')
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0b0b0c]/95 backdrop-blur-md border-b border-[#e5e5e8] dark:border-[#242428] px-3 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-200">
      {/* Left: Mobile hamburger + Breadcrumbs / Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white rounded-xl hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] focus:outline-none shrink-0"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => handleSafeNavigate('dashboard')}
            className="flex items-center gap-2 text-[#121214] dark:text-white font-bold text-base sm:text-lg tracking-tight hover:text-[#f9572a] transition-colors shrink-0"
          >
            <img
              src="/logo.jpeg"
              alt="FX Kenya Logo"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[#e5e5e8] dark:border-[#242428] shadow-sm group-hover:scale-105 group-hover:border-[#f9572a]/60 transition-all duration-300"
            />
            <span className="hidden md:inline">FX Kenya</span>
          </button>
          <span className="text-[#6e6e73] dark:text-[#8e8e93] hidden md:inline">/</span>
          <span className="text-xs sm:text-sm font-medium text-[#6e6e73] dark:text-[#8e8e93] capitalize truncate">
            {currentPage.replace('-', ' ')}
          </span>
        </div>
      </div>

      {/* Center: Minimized Account Switcher (Real / Demo Toggle — Real default) */}
      <div className="flex items-center shrink-0">
        <div className="inline-flex p-0.5 bg-[#f0f0f2] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl">
          <button
            onClick={() => setAccountMode('real')}
            className={`px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-all ${
              effectiveMode === 'real'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
            }`}
          >
            REAL
          </button>
          <button
            onClick={() => setAccountMode('demo')}
            className={`px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-all ${
              effectiveMode === 'demo'
                ? 'bg-[#f9572a] text-white shadow-sm'
                : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
            }`}
          >
            DEMO
          </button>
        </div>
      </div>

      {/* Right: Initials Badge, Theme Switcher, Notifications & Profile Menu */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        
        {/* User Initials Badge */}
        <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-[#f9572a]/15 text-[#f9572a] font-bold text-xs border border-[#f9572a]/30">
          {userInitials}
        </div>

        {/* Light / Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          className="p-2 rounded-xl bg-[#f0f0f2] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border border-[#e5e5e8] dark:border-[#242428] transition-colors"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Admin mode toggle indicator */}
        <button
          onClick={toggleAdminMode}
          title="Toggle Admin View"
          className={`hidden xl:flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-xl border transition-colors ${
            isAdmin
              ? 'bg-[#f9572a]/15 text-[#f9572a] border-[#f9572a]/30 font-semibold'
              : 'text-[#6e6e73] dark:text-[#8e8e93] bg-[#f0f0f2] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] hover:text-[#121214] dark:hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="text-[11px]">{isAdmin ? 'Admin' : 'Trader'}</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="relative p-2 text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white rounded-xl hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#f9572a] animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 mt-2 sm:w-80 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-2xl py-2 z-50">
              <div className="flex items-center justify-between px-4 py-2 border-b border-[#e5e5e8] dark:border-[#242428]">
                <span className="text-xs font-semibold text-[#121214] dark:text-white">Notifications</span>
                <span className="text-[11px] text-[#f9572a] font-mono font-semibold">{unreadCount} new</span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#e5e5e8] dark:divide-[#242428]">
                {notifications.length === 0 ? (
                  <div className="p-4 text-xs text-center text-[#6e6e73] dark:text-[#8e8e93]">No notifications</div>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-3.5 text-xs cursor-pointer hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f] transition-colors ${
                        n.read ? 'opacity-70' : 'bg-[#f9572a]/5'
                      }`}
                    >
                      <div className="font-semibold text-[#121214] dark:text-white mb-0.5">{n.title}</div>
                      <div className="text-[#6e6e73] dark:text-[#8e8e93] text-[11px] leading-relaxed">{n.message}</div>
                      <div className="text-[10px] text-[#6e6e73] dark:text-[#8e8e93] mt-1 font-mono">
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
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] transition-colors"
          >
            <div className="flex sm:hidden items-center justify-center w-7 h-7 rounded-full bg-[#f9572a]/15 text-[#f9572a] font-bold text-xs border border-[#f9572a]/30">
              {userInitials}
            </div>
            <img
              src={user?.avatarUrl || '/src/assets/images/user_avatar_trader_1794471986547.jpg'}
              alt={user?.fullName || 'Trader'}
              referrerPolicy="no-referrer"
              className="hidden sm:block w-8 h-8 rounded-full object-cover border border-[#e5e5e8] dark:border-[#242428]"
            />
            <ChevronDown className="w-3.5 h-3.5 text-[#6e6e73] dark:text-[#8e8e93] hidden sm:block" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-2xl py-2 z-50">
              <div className="px-4 py-2.5 border-b border-[#e5e5e8] dark:border-[#242428]">
                <div className="text-xs font-semibold text-[#121214] dark:text-white truncate">{user?.fullName || user?.full_name || 'Enock Cheruiyot'}</div>
                <div className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93] truncate">{user?.email || 'trader@fxkenya.co.ke'}</div>
                <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                  <ShieldCheck className="w-3 h-3" />
                  <span>KYC Level {user?.kycTier || 1} Verified</span>
                </div>
              </div>
              <div className="py-1 text-xs">
                <button
                  disabled={isUnverifiedLocked}
                  onClick={() => {
                    setShowProfileMenu(false);
                    handleSafeNavigate('profile');
                  }}
                  className={`w-full text-left px-4 py-2 flex items-center gap-2.5 ${
                    isUnverifiedLocked
                      ? 'opacity-45 cursor-not-allowed text-[#6e6e73] dark:text-slate-500'
                      : 'text-[#121214] dark:text-slate-300 hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f]'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-[#f9572a]" />
                  <span>My Profile &amp; Security</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    handleSafeNavigate('verification');
                  }}
                  className="w-full text-left px-4 py-2 text-[#121214] dark:text-slate-300 hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f] flex items-center gap-2.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#f9572a]" />
                  <span>KYC Verification</span>
                </button>
                <button
                  disabled={isUnverifiedLocked}
                  onClick={() => {
                    setShowProfileMenu(false);
                    handleSafeNavigate('wallet');
                  }}
                  className={`w-full text-left px-4 py-2 flex items-center gap-2.5 ${
                    isUnverifiedLocked
                      ? 'opacity-45 cursor-not-allowed text-[#6e6e73] dark:text-slate-500'
                      : 'text-[#121214] dark:text-slate-300 hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f]'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#f9572a]" />
                  <span>Wallet &amp; M-Pesa</span>
                </button>
                {isAdmin && !isUnverifiedLocked && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleSafeNavigate('admin');
                    }}
                    className="w-full text-left px-4 py-2 text-[#f9572a] hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f] flex items-center gap-2.5 font-medium"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin Console</span>
                  </button>
                )}
                <div className="border-t border-[#e5e5e8] dark:border-[#242428] my-1"></div>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                    onNavigate('home');
                  }}
                  className="w-full text-left px-4 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 font-medium"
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
