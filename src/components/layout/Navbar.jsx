import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { TrendingUp, Shield, LogOut, LayoutDashboard, User } from 'lucide-react';

export const Navbar = ({ activePage, setActivePage, onOpenAuth }) => {
  const { isAuthenticated, user, isAdmin, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setActivePage('home');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0c121f]/95 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-4 sm:px-6 h-16">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => setActivePage(isAuthenticated ? 'dashboard' : 'home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group focus:outline-none"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <TrendingUp className="w-4 h-4 stroke-[2.5]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white group-hover:text-blue-400 transition-colors">
            FX Kenya
          </span>
        </button>

        {/* Zone 2: Context-Aware Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          {isAuthenticated ? (
            <>
              <button
                onClick={() => setActivePage('dashboard')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'dashboard' ? 'text-blue-400' : 'hover:text-white'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActivePage('markets')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'markets' ? 'text-blue-400' : 'hover:text-white'
                }`}
              >
                Markets
              </button>
              <button
                onClick={() => setActivePage('trade')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'trade' ? 'text-blue-400' : 'hover:text-white'
                }`}
              >
                Trading Terminal
              </button>
              {(isAdmin || user?.role === 'admin') && (
                <button
                  onClick={() => setActivePage('admin')}
                  className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    activePage === 'admin' ? 'text-amber-400' : 'text-amber-300/80 hover:text-amber-300'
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
                onClick={() => setActivePage('home')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'home' ? 'text-blue-400' : 'hover:text-white'
                }`}
              >
                Home
              </button>
              <button
                onClick={() => setActivePage('markets')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'markets' ? 'text-blue-400' : 'hover:text-white'
                }`}
              >
                Markets
              </button>
              <button
                onClick={() => setActivePage('how-it-works')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'how-it-works' ? 'text-blue-400' : 'hover:text-white'
                }`}
              >
                How It Works
              </button>
              <button
                onClick={() => setActivePage('about')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'about' ? 'text-blue-400' : 'hover:text-white'
                }`}
              >
                About Us
              </button>
              <button
                onClick={() => setActivePage('faq')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  activePage === 'faq' ? 'text-blue-400' : 'hover:text-white'
                }`}
              >
                Help & FAQ
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* Authenticated User Pill */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#101726] border border-slate-800 text-xs text-slate-300">
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-medium max-w-[140px] truncate">
                  {user?.full_name || user?.fullName || user?.email}
                </span>
              </div>

              {activePage !== 'dashboard' && (
                <button
                  onClick={() => setActivePage('dashboard')}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-blue-500/20"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </button>
              )}

              <button
                onClick={handleLogout}
                title="Sign Out"
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-400 hover:text-red-400 bg-slate-900/80 hover:bg-red-500/10 border border-slate-800 hover:border-red-500/30 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Log In
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-blue-500/20"
              >
                Start Trading
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};