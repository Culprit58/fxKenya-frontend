import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  TrendingUp,
  Shield,
  LogOut,
  LayoutDashboard,
  User,
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';

const ADMIN_ROLES = new Set(['admin', 'superadmin', 'administrator']);

export const Navbar = ({ activePage, setActivePage, onOpenAuth }) => {
  const { isAuthenticated, user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const normalizedRole = String(user?.role || '').toLowerCase().trim();
  const canAccessAdmin = Boolean(isAdmin || ADMIN_ROLES.has(normalizedRole));

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    try {
      if (logout) {
        await logout();
      }
    } finally {
      setActivePage('login');
    }
  };

  const handleNavClick = (page) => {
    const safePage =
      isAuthenticated && page === 'home'
        ? 'dashboard'
        : page === 'admin' && !canAccessAdmin
        ? 'dashboard'
        : page;
    setActivePage(safePage);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0b0b0c]/95 backdrop-blur-md border-b border-[#e5e5e8] dark:border-[#242428] transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 h-16">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick(isAuthenticated ? 'dashboard' : 'home')}
          className="flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 group focus:outline-none"
        >
         
          <img
    src="/logo.jpeg"
   
    className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[#e5e5e8] dark:border-[#242428] shadow-sm group-hover:scale-105 group-hover:border-[#f9572a]/60 transition-all duration-300"
  />
          <span className="text-base sm:text-xl font-bold tracking-tight text-[#121214] dark:text-white group-hover:text-[#f9572a] transition-colors">
            AfriLugha
          </span>
        </button>

        {/* Zone 2: Context-Aware Navigation (Desktop only) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6e6e73] dark:text-[#8e8e93]">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'dashboard'
                    ? 'text-[#f9572a] font-semibold'
                    : 'hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('markets')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'markets'
                    ? 'text-[#f9572a] font-semibold'
                    : 'hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                Markets
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('trade')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'trade'
                    ? 'text-[#f9572a] font-semibold'
                    : 'hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                Trading Terminal
              </button>
              {canAccessAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavClick('admin')}
                  className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    activePage === 'admin'
                      ? 'text-amber-500 font-semibold'
                      : 'text-amber-600 dark:text-amber-400 hover:opacity-80'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'home'
                    ? 'text-[#f9572a] font-semibold'
                    : 'hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('markets')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'markets'
                    ? 'text-[#f9572a] font-semibold'
                    : 'hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                Markets
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('how-it-works')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'how-it-works'
                    ? 'text-[#f9572a] font-semibold'
                    : 'hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'about'
                    ? 'text-[#f9572a] font-semibold'
                    : 'hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('faq')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'faq'
                    ? 'text-[#f9572a] font-semibold'
                    : 'hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                Help & FAQ
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Actions, Theme Toggle & Mobile Menu Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Light / Dark Mode Pill Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            className="p-1.5 sm:p-2 rounded-xl bg-[#f0f0f2] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border border-[#e5e5e8] dark:border-[#242428] transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#f0f0f2] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] text-xs text-[#121214] dark:text-slate-300">
                <User className="w-3.5 h-3.5 text-[#f9572a]" />
                <span className="font-medium max-w-[130px] truncate">
                  {user?.full_name || user?.fullName || user?.email}
                </span>
              </div>

              {activePage !== 'dashboard' && (
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#f9572a] rounded-xl hover:bg-[#e0461b] transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-[#f9572a]/20"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#6e6e73] dark:text-slate-400 hover:text-red-500 bg-[#f0f0f2] dark:bg-[#1c1c1f] hover:bg-red-500/10 border border-[#e5e5e8] dark:border-[#242428] hover:border-red-500/30 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-2.5 sm:px-3.5 py-2 text-xs font-medium text-[#6e6e73] dark:text-slate-300 hover:text-[#121214] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Log In
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-[#f9572a] rounded-xl hover:bg-[#e0461b] transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-[#f9572a]/20"
              >
                Start Trading
              </button>
            </div>
          )}

          {/* Mobile Menu Hamburger Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 sm:p-2 rounded-xl bg-[#f0f0f2] dark:bg-[#1c1c1f] text-[#121214] dark:text-white border border-[#e5e5e8] dark:border-[#242428] focus:outline-none"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#f9572a]" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-[#0b0b0c] border-b border-[#e5e5e8] dark:border-[#242428] px-4 py-5 space-y-4 shadow-xl transition-colors animate-fadeIn">
          <nav className="flex flex-col space-y-3 text-sm font-medium text-[#6e6e73] dark:text-[#8e8e93]">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className={`text-left px-3 py-2 rounded-xl transition-colors ${
                    activePage === 'dashboard'
                      ? 'bg-[#f9572a]/10 text-[#f9572a] font-semibold'
                      : 'hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('markets')}
                  className={`text-left px-3 py-2 rounded-xl transition-colors ${
                    activePage === 'markets'
                      ? 'bg-[#f9572a]/10 text-[#f9572a] font-semibold'
                      : 'hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  Markets
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('trade')}
                  className={`text-left px-3 py-2 rounded-xl transition-colors ${
                    activePage === 'trade'
                      ? 'bg-[#f9572a]/10 text-[#f9572a] font-semibold'
                      : 'hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  Trading Terminal
                </button>
                {canAccessAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('admin')}
                    className={`text-left px-3 py-2 rounded-xl transition-colors flex items-center gap-2 ${
                      activePage === 'admin'
                        ? 'bg-amber-500/10 text-amber-500 font-semibold'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin Panel</span>
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('home')}
                  className={`text-left px-3 py-2 rounded-xl transition-colors ${
                    activePage === 'home'
                      ? 'bg-[#f9572a]/10 text-[#f9572a] font-semibold'
                      : 'hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('markets')}
                  className={`text-left px-3 py-2 rounded-xl transition-colors ${
                    activePage === 'markets'
                      ? 'bg-[#f9572a]/10 text-[#f9572a] font-semibold'
                      : 'hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  Markets
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('how-it-works')}
                  className={`text-left px-3 py-2 rounded-xl transition-colors ${
                    activePage === 'how-it-works'
                      ? 'bg-[#f9572a]/10 text-[#f9572a] font-semibold'
                      : 'hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('about')}
                  className={`text-left px-3 py-2 rounded-xl transition-colors ${
                    activePage === 'about'
                      ? 'bg-[#f9572a]/10 text-[#f9572a] font-semibold'
                      : 'hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  About Us
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('faq')}
                  className={`text-left px-3 py-2 rounded-xl transition-colors ${
                    activePage === 'faq'
                      ? 'bg-[#f9572a]/10 text-[#f9572a] font-semibold'
                      : 'hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  Help & FAQ
                </button>
              </>
            )}
          </nav>

          {!isAuthenticated && (
            <div className="pt-2 border-t border-[#e5e5e8] dark:border-[#242428]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register');
                }}
                className="w-full py-3 bg-[#f9572a] hover:bg-[#e0461b] text-white font-bold text-xs rounded-xl shadow-lg shadow-[#f9572a]/25 flex items-center justify-center gap-2"
              >
                <span>Start Trading</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
