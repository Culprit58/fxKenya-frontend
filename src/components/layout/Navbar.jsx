import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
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
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#070B14]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 h-16">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick(isAuthenticated ? 'dashboard' : 'home')}
          className="flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 group focus:outline-none cursor-pointer"
        >
          <img
            src="/logo.jpeg"
            alt="AfriLugha Logo"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm group-hover:scale-105 group-hover:border-[#FACC15] transition-all duration-300"
          />
          <span className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white group-hover:text-amber-600 dark:hover:text-[#FACC15] transition-colors">
            AfriLugha
          </span>
        </button>

        {/* Zone 2: Context-Aware Navigation (Desktop only) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600 dark:text-slate-400">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'dashboard'
                    ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('markets')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'markets'
                    ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Tasks
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('trade')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'trade'
                    ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Workspace
              </button>
              {canAccessAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavClick('admin')}
                  className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePage === 'admin'
                      ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                      : 'text-amber-600 dark:text-[#FACC15] hover:opacity-80'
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
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'home'
                    ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('markets')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'markets'
                    ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Tasks
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('how-it-works')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'how-it-works'
                    ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'about'
                    ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('faq')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'faq'
                    ? 'text-amber-600 dark:text-[#FACC15] font-extrabold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Help &amp; FAQ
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
            className="p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200/90 dark:border-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#FACC15]" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200">
                <User className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
                <span className="font-semibold max-w-[130px] truncate">
                  {user?.full_name || user?.fullName || user?.email}
                </span>
              </div>

              {activePage !== 'dashboard' && (
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-slate-950 bg-[#FACC15] rounded-2xl hover:bg-[#EAB308] transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-amber-500/20 cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 bg-slate-100 dark:bg-[#111827] hover:bg-rose-500/10 border border-slate-200/90 dark:border-slate-800 hover:border-rose-500/30 rounded-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                className="px-2.5 sm:px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Log In
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="hidden sm:inline-flex px-4 py-2 text-xs font-extrabold text-slate-950 bg-[#FACC15] rounded-2xl hover:bg-[#EAB308] transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-amber-500/20 cursor-pointer"
              >
                Start Training
              </button>
            </div>
          )}

          {/* Mobile Menu Hamburger Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-[#111827] text-slate-900 dark:text-white border border-slate-200/90 dark:border-slate-800 focus:outline-none cursor-pointer"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-amber-600 dark:text-[#FACC15]" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-[#111827] border-b border-slate-200/90 dark:border-slate-800 px-4 py-5 space-y-4 shadow-xl transition-colors">
          <nav className="flex flex-col space-y-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                    activePage === 'dashboard'
                      ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#161F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('markets')}
                  className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                    activePage === 'markets'
                      ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#161F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Tasks
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('trade')}
                  className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                    activePage === 'trade'
                      ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#161F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Workspace
                </button>
                {canAccessAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('admin')}
                    className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors flex items-center gap-2 cursor-pointer ${
                      activePage === 'admin'
                        ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                        : 'text-amber-600 dark:text-[#FACC15] hover:bg-slate-100 dark:hover:bg-[#161F33]'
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
                  className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                    activePage === 'home'
                      ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#161F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('markets')}
                  className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                    activePage === 'markets'
                      ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#161F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Tasks
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('how-it-works')}
                  className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                    activePage === 'how-it-works'
                      ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#161F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('about')}
                  className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                    activePage === 'about'
                      ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#161F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  About Us
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('faq')}
                  className={`text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                    activePage === 'faq'
                      ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] font-extrabold'
                      : 'hover:bg-slate-100 dark:hover:bg-[#161F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Help &amp; FAQ
                </button>
              </>
            )}
          </nav>

          {!isAuthenticated && (
            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register');
                }}
                className="w-full py-3 bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Start Training</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};