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
  CheckCircle2,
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

  const getDesktopLinkClass = (page) => {
    const isActive = activePage === page;
    return `relative py-2 px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
      isActive
        ? 'text-slate-950 dark:text-white font-bold after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-0.5 after:bg-amber-600 dark:after:bg-[#FACC15] after:rounded-full'
        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white font-semibold'
    }`;
  };

  const getMobileLinkClass = (page) => {
    const isActive = activePage === page;
    return `text-left px-3.5 py-2.5 rounded-xl transition-colors flex items-center justify-between cursor-pointer ${
      isActive
        ? 'bg-amber-500/10 dark:bg-[#FACC15]/10 text-amber-800 dark:text-[#FACC15] border border-amber-500/25 font-bold'
        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-[#121A2E] hover:text-slate-950 dark:hover:text-white font-semibold'
    }`;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#060911]/95 backdrop-blur-xl border-b border-slate-200/90 dark:border-slate-800/90 shadow-[0_1px_12px_rgba(2,6,23,0.04)] dark:shadow-[0_1px_16px_rgba(0,0,0,0.45)] transition-colors duration-200">
      {/* Subtle Institutional Top Accent Rule */}
      <div className="h-[2px] w-full bg-gradient-to-r from-amber-500 via-[#FACC15] to-emerald-500" />

      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 h-16">
        {/* Zone 1: Institutional Brand Mark */}
        <button
          type="button"
          onClick={() => handleNavClick(isAuthenticated ? 'dashboard' : 'home')}
          className="flex items-center gap-2.5 sm:gap-3 text-left whitespace-nowrap shrink-0 group focus:outline-none cursor-pointer"
        >
          <img
            src="/logo.svg"
            alt="AfriLugha Logo"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-slate-300/90 dark:border-slate-700/90 shadow-xs group-hover:border-amber-500 dark:group-hover:border-[#FACC15] transition-all duration-200"
          />
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-950 dark:text-white leading-none group-hover:text-amber-700 dark:group-hover:text-[#FACC15] transition-colors">
              AfriLugha
            </span>
            <span className="hidden sm:inline-block text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 mt-0.5">
              AI Data &amp; Training Institute
            </span>
          </div>
        </button>

        {/* Zone 2: Context-Aware Navigation (Desktop only) */}
        <nav className="hidden md:flex items-center gap-6 text-[13px]">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className={getDesktopLinkClass('dashboard')}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('markets')}
                className={getDesktopLinkClass('markets')}
              >
                Tasks
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('trade')}
                className={getDesktopLinkClass('trade')}
              >
                Workspace
              </button>
              {canAccessAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavClick('admin')}
                  className={getDesktopLinkClass('admin')}
                >
                  <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
                  <span>Admin Panel</span>
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={getDesktopLinkClass('home')}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('markets')}
                className={getDesktopLinkClass('markets')}
              >
                Tasks
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('how-it-works')}
                className={getDesktopLinkClass('how-it-works')}
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className={getDesktopLinkClass('about')}
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('faq')}
                className={getDesktopLinkClass('faq')}
              >
                Help &amp; FAQ
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Actions, Theme Toggle & Mobile Menu Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            className="p-2 rounded-xl bg-slate-100/90 dark:bg-[#0D1322] text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white border border-slate-200/90 dark:border-slate-800/90 transition-colors cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#FACC15]" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200/90 dark:border-slate-800/90 text-xs text-slate-800 dark:text-slate-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <User className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15] shrink-0" />
                <span className="font-semibold max-w-[130px] truncate">
                  {user?.full_name || user?.fullName || user?.email}
                </span>
              </div>

              {activePage !== 'dashboard' && (
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 bg-[#FACC15] rounded-xl hover:bg-[#EAB308] transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300 bg-slate-100/90 dark:bg-[#0D1322] hover:bg-rose-500/10 border border-slate-200/90 dark:border-slate-800/90 hover:border-rose-500/30 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-3 sm:px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white rounded-xl hover:bg-slate-100/80 dark:hover:bg-[#0D1322] border border-transparent hover:border-slate-200/80 dark:hover:border-slate-800 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 bg-[#FACC15] rounded-xl hover:bg-[#EAB308] transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
              >
                <span>Enroll Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Mobile Menu Hamburger Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-100/90 dark:bg-[#0D1322] text-slate-900 dark:text-white border border-slate-200/90 dark:border-slate-800/90 focus:outline-none cursor-pointer"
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
        <div className="md:hidden bg-white/98 dark:bg-[#090E1A]/98 backdrop-blur-xl border-b border-slate-200/90 dark:border-slate-800/90 px-4 py-5 space-y-4 shadow-xl transition-colors">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-200/80 dark:border-slate-800/90 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            <span>Navigation Directory</span>
            {isAuthenticated && (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3 h-3" />
                Active Session
              </span>
            )}
          </div>

          <nav className="flex flex-col space-y-1.5 text-sm">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className={getMobileLinkClass('dashboard')}
                >
                  <span>Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('markets')}
                  className={getMobileLinkClass('markets')}
                >
                  <span>Tasks</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('trade')}
                  className={getMobileLinkClass('trade')}
                >
                  <span>Workspace</span>
                </button>
                {canAccessAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNavClick('admin')}
                    className={getMobileLinkClass('admin')}
                  >
                    <span className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-amber-600 dark:text-[#FACC15]" />
                      <span>Admin Panel</span>
                    </span>
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('home')}
                  className={getMobileLinkClass('home')}
                >
                  <span>Home</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('markets')}
                  className={getMobileLinkClass('markets')}
                >
                  <span>Tasks</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('how-it-works')}
                  className={getMobileLinkClass('how-it-works')}
                >
                  <span>How It Works</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('about')}
                  className={getMobileLinkClass('about')}
                >
                  <span>About Us</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('faq')}
                  className={getMobileLinkClass('faq')}
                >
                  <span>Help &amp; FAQ</span>
                </button>
              </>
            )}
          </nav>

          {!isAuthenticated && (
            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/90">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register');
                }}
                className="w-full py-3 bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Enroll in Training</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};