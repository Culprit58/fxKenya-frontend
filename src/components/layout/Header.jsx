import React, { useState, useEffect, useRef } from 'react';
import { useTrading } from '../../context/TradingContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Bell,
  ShieldCheck,
  User,
  LogOut,
  ChevronDown,
  Menu,
  CreditCard,
  Sun,
  Moon,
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

  useEffect(() => {
    if (!didForceRealDefault.current && typeof setAccountMode === 'function') {
      didForceRealDefault.current = true;
      if (accountMode !== 'real') {
        setAccountMode('real');
      }
    }
  }, [accountMode, setAccountMode]);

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

  const unreadCount = notifications.filter((n) => !n.read).length;
  const userInitials = (user?.fullName || user?.full_name || 'Enock Cheruiyot')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#070B14]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-200">
      {/* Left: Mobile hamburger + Breadcrumbs / Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-[#161F33] focus:outline-none shrink-0 transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => handleSafeNavigate('dashboard')}
            className="flex items-center gap-2 text-slate-900 dark:text-white font-extrabold text-base sm:text-lg tracking-tight hover:text-amber-600 dark:hover:text-[#FACC15] transition-colors shrink-0 cursor-pointer"
          >
            <img
              src="/logo.jpeg"
              alt="AfriLugha Logo"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300"
            />
            <span className="hidden md:inline">AfriLugha</span>
          </button>
          <span className="text-slate-400 dark:text-slate-600 hidden md:inline">/</span>
          <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 capitalize truncate">
            {currentPage.replace('-', ' ')}
          </span>
        </div>
      </div>

      {/* Right: Initials Badge, Theme Switcher, Notifications & Profile Menu */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* User Initials Badge */}
        <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold text-xs border border-amber-400/30">
          {userInitials}
        </div>

        {/* Light / Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          className="p-2 rounded-xl bg-slate-100 dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200/90 dark:border-slate-800 transition-colors cursor-pointer"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-[#FACC15]" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>

        {/* Admin mode toggle indicator */}
        <button
          onClick={toggleAdminMode}
          title="Toggle Admin View"
          className={`hidden xl:flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-xl border transition-colors cursor-pointer ${
            isAdmin
              ? 'bg-[#FACC15] text-slate-950 border-[#FACC15] font-bold shadow-sm'
              : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#111827] border-slate-200/90 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="text-[11px]">{isAdmin ? 'Admin' : 'Contributor'}</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="relative p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-[#161F33] transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FACC15] animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 mt-2 sm:w-80 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-50">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200/80 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Notifications
                </span>
                <span className="text-[11px] text-amber-600 dark:text-[#FACC15] font-mono font-bold">
                  {unreadCount} new
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {notifications.length === 0 ? (
                  <div className="p-4 text-xs text-center text-slate-500 dark:text-slate-400">
                    No notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-3.5 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161F33] transition-colors ${
                        n.read ? 'opacity-70' : 'bg-amber-400/10'
                      }`}
                    >
                      <div className="font-bold text-slate-900 dark:text-white mb-0.5">
                        {n.title}
                      </div>
                      <div className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                        {n.message}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                        {new Date(n.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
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
            className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-[#161F33] transition-colors cursor-pointer"
          >
            <div className="flex sm:hidden items-center justify-center w-7 h-7 rounded-full bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold text-xs border border-amber-400/30">
              {userInitials}
            </div>
            
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 hidden sm:block" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-50">
              <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {user?.fullName || user?.full_name || 'Enock Cheruiyot'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {user?.email || ''}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Tier {user?.kycTier || user?.kyc_tier || 1} Contributor</span>
                </div>
              </div>
              <div className="py-1 text-xs font-medium">
                <button
                  disabled={isUnverifiedLocked}
                  onClick={() => {
                    setShowProfileMenu(false);
                    handleSafeNavigate('profile');
                  }}
                  className={`w-full text-left px-4 py-2 flex items-center gap-2.5 ${
                    isUnverifiedLocked
                      ? 'opacity-45 cursor-not-allowed text-slate-400 dark:text-slate-500'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#161F33] cursor-pointer'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
                  <span>My Profile &amp; Security</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    handleSafeNavigate('verification');
                  }}
                  className="w-full text-left px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#161F33] flex items-center gap-2.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
                  <span>Training Activation</span>
                </button>
                <button
                  disabled={isUnverifiedLocked}
                  onClick={() => {
                    setShowProfileMenu(false);
                    handleSafeNavigate('wallet');
                  }}
                  className={`w-full text-left px-4 py-2 flex items-center gap-2.5 ${
                    isUnverifiedLocked
                      ? 'opacity-45 cursor-not-allowed text-slate-400 dark:text-slate-500'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#161F33] cursor-pointer'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
                  <span>Wallet &amp; M-Pesa</span>
                </button>
                {isAdmin && !isUnverifiedLocked && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleSafeNavigate('admin');
                    }}
                    className="w-full text-left px-4 py-2 text-amber-600 dark:text-[#FACC15] hover:bg-slate-50 dark:hover:bg-[#161F33] flex items-center gap-2.5 font-bold cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin Console</span>
                  </button>
                )}
                <div className="border-t border-slate-200/80 dark:border-slate-800 my-1"></div>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                    onNavigate('home');
                  }}
                  className="w-full text-left px-4 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 font-semibold cursor-pointer"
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