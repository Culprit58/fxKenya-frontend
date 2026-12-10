import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TradingProvider } from './context/TradingContext';
import { ThemeProvider } from './context/ThemeContext';
import { useReferralTracker } from './hooks/useReferralTracker';
import { Navbar } from './components/layout/Navbar';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { AuthModal } from './components/auth/AuthModal';
import { TrendingUp } from 'lucide-react';

// Pages & Auth Views
import { HomePage } from './pages/HomePage';
import { MarketsPage } from './pages/MarketsPage';
import { TradingTerminalPage } from './pages/TradingTerminalPage';
import { DashboardPage } from './pages/DashboardPage';
import { WalletPage } from './pages/WalletPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { VerificationPage } from './pages/VerificationPage';
import { ProfilePage } from './pages/ProfilePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { AboutUsPage } from './pages/AboutUsPage';
import { FaqPage } from './pages/FaqPage';
import { SupportPage } from './pages/SupportPage';
import { LegalPage } from './pages/LegalPage';
import { AdminPage } from './pages/AdminPage';
import { Watchlist } from './components/dashboard/Watchlist';

// Dedicated Auth Pages
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const ADMIN_ROLES = new Set(['admin', 'superadmin', 'administrator']);
const SPLASH_SEEN_KEY = 'fxke_entry_splash_seen_v1';
const UNVERIFIED_ALLOWED_PAGES = new Set(['dashboard', 'verification']);

const VALID_PAGES = new Set([
  'home',
  'markets',
  'trade',
  'dashboard',
  'watchlist',
  'positions',
  'history',
  'wallet',
  'deposits',
  'withdrawals',
  'transactions',
  'notifications',
  'profile',
  'verification',
  'settings',
  'admin',
  'how-it-works',
  'about',
  'faq',
  'support',
  'legal',
  'login',
  'register',
]);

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

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error, info) {
    console.error('FX Kenya UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0b0b0c] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h2 className="text-lg font-bold text-[#f9572a]">
            Display Error Caught
          </h2>
          <p className="text-xs font-mono text-slate-300 max-w-md bg-[#141416] border border-[#242428] p-3 rounded-xl break-words">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#f9572a] hover:bg-[#e0461b] text-white"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function EntrySplash({ onFinish }) {
  const [stage, setStage] = useState('init');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      try {
        sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
      } catch {
        // ignore storage errors
      }
      onFinish();
      return undefined;
    }

    const enterRaf = requestAnimationFrame(() => setStage('active'));

    const exitTimer = setTimeout(() => {
      setStage('exit');
    }, 10000);

    const finishTimer = setTimeout(() => {
      try {
        sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
      } catch {
        // ignore storage errors
      }
      onFinish();
    }, 10000);

    return () => {
      cancelAnimationFrame(enterRaf);
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
    } catch {
      // ignore storage errors
    }
    onFinish();
  };

  return (
    <div
      role="status"
      aria-label="Welcome to FX Kenya"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center px-6 bg-[#0b0b0c] text-white overflow-hidden select-none transition-all duration-500 ease-out ${
        stage === 'exit'
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        @keyframes fxSplashPulse {
          0%, 100% { transform: scale(1); opacity: 0.45; }
          50% { transform: scale(1.12); opacity: 0.8; }
        }
        @keyframes fxSplashBar {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        .fx-splash-orb {
          animation: fxSplashPulse 3s ease-in-out infinite;
        }
        .fx-splash-progress {
          transform-origin: left center;
          animation: fxSplashBar 7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div
        aria-hidden="true"
        className="fx-splash-orb absolute w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#f9572a]/20 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,#0b0b0c_80%)] pointer-events-none"
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md space-y-5">
        <div
          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#f9572a] to-[#d93d12] flex items-center justify-center text-white shadow-2xl shadow-[#f9572a]/40 border border-white/15 transform transition-all duration-700 ease-out ${
            stage === 'active'
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-6 scale-90'
          }`}
        >
          <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 stroke-[2.5]" />
        </div>

        <div
          style={{ transitionDelay: '120ms' }}
          className={`space-y-2 transform transition-all duration-700 ease-out ${
            stage === 'active'
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-5'
          }`}
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Afri <span className="text-[#f9572a]">Lugha</span>
          </h1>

          <p className="text-sm sm:text-base font-semibold text-slate-200 tracking-tight">
            AI Training And Job Marketplace
          </p>

          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
            Finish training and move direct to your job dashboard and tasks &amp;  funded natively in{' '}
            <span className="text-white font-semibold">KSh</span> with instant{' '}
            <span className="text-emerald-400 font-semibold">M-Pesa</span>.
          </p>
        </div>

        <div
          style={{ transitionDelay: '220ms' }}
          className={`w-48 sm:w-56 h-1.5 bg-white/10 rounded-full overflow-hidden transform transition-opacity duration-500 ${
            stage === 'active' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="fx-splash-progress w-full h-full bg-gradient-to-r from-[#f9572a] via-[#ff8764] to-emerald-400 rounded-full" />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="relative z-10 mt-10 px-3.5 py-1.5 rounded-full text-[11px] font-mono text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
      >
        Enter Platform →
      </button>
    </div>
  );
}

function MainApp() {
  const auth = useAuth() || {};
  const user = auth.user || null;
  const isAuthenticated = Boolean(auth.isAuthenticated);
  const token = auth.token || null;

  useReferralTracker();

  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem(SPLASH_SEEN_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const hasSession = Boolean(isAuthenticated || (user && token));
  const isPhoneVerified = Boolean(user?.phone_verified || user?.phoneVerified);
  const isUnverifiedLocked = Boolean(hasSession && user && !isPhoneVerified);

  const isAdmin = Boolean(
    user && ADMIN_ROLES.has(String(user?.role || '').toLowerCase().trim())
  );

  const [currentPage, setCurrentPage] = useState(() => {
    try {
      const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      return VALID_PAGES.has(rawPath) ? rawPath : 'home';
    } catch {
      return 'home';
    }
  });

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState({
    isOpen: false,
    mode: 'login',
  });

  const resolveSafePage = useCallback(
    (page, forceAuthenticated = false) => {
      const target = VALID_PAGES.has(page) ? page : 'home';
      const authed = forceAuthenticated || hasSession;

      if (!authed && PROTECTED_PAGES.has(target)) {
        return 'login';
      }

      if (authed) {
        if (user && !isPhoneVerified) {
          if (UNVERIFIED_ALLOWED_PAGES.has(target)) {
            return target;
          }
          if (target === 'home' || target === 'login' || target === 'register') {
            return 'dashboard';
          }
          return 'verification';
        }

        if (target === 'home' || target === 'login' || target === 'register') {
          return 'dashboard';
        }
      }

      if (target === 'admin' && !isAdmin) {
        return 'dashboard';
      }

      return target;
    },
    [hasSession, user, isPhoneVerified, isAdmin]
  );

  const syncUrlToPage = useCallback((page, replace = false) => {
    try {
      const search = window.location.search || '';
      const targetPath = page === 'home' ? `/${search}` : `/${page}${search}`;
      if (window.location.pathname + window.location.search !== targetPath) {
        if (replace) {
          window.history.replaceState({ page }, '', targetPath);
        } else {
          window.history.pushState({ page }, '', targetPath);
        }
      }
    } catch {
      // ignore history errors
    }
  }, []);

  useEffect(() => {
    const handlePopState = (event) => {
      const rawNext =
        event.state && event.state.page
          ? event.state.page
          : window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase() || 'home';
      setCurrentPage(resolveSafePage(rawNext));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [resolveSafePage]);

  const resolvedPage = resolveSafePage(currentPage);

  useEffect(() => {
    if (resolvedPage !== currentPage) {
      setCurrentPage(resolvedPage);
    }
    syncUrlToPage(resolvedPage, true);
  }, [resolvedPage, currentPage, syncUrlToPage]);

  const handleNavigate = useCallback(
    (page, { forceAuthenticated = false } = {}) => {
      const safePage = resolveSafePage(page, forceAuthenticated);
      setCurrentPage(safePage);
      syncUrlToPage(safePage, false);
      try {
        window.scrollTo(0, 0);
      } catch {
        // ignore scroll errors
      }
    },
    [resolveSafePage, syncUrlToPage]
  );

  const handleOpenAuth = (mode) => {
    if (mode === 'login') {
      handleNavigate('login');
    } else if (mode === 'register') {
      handleNavigate('register');
    } else {
      setAuthModalState({ isOpen: true, mode });
    }
  };

  const handleCloseAuth = () => {
    setAuthModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const isDashboardView = [
    'dashboard',
    'watchlist',
    'positions',
    'history',
    'wallet',
    'deposits',
    'withdrawals',
    'transactions',
    'notifications',
    'profile',
    'verification',
    'settings',
    'admin',
  ].includes(resolvedPage);

  const activeView =
    resolvedPage === 'deposits' || resolvedPage === 'withdrawals' || resolvedPage === 'transactions'
      ? 'wallet'
      : resolvedPage === 'positions' || resolvedPage === 'history'
      ? 'portfolio'
      : resolvedPage;

  return (
    <div
      className={`min-h-screen bg-[#f6f6f7] dark:bg-[#0b0b0c] text-[#121214] dark:text-white flex flex-col font-sans transition-colors duration-200 ${
        hasSession ? 'pb-16 lg:pb-0' : ''
      }`}
    >
      {showSplash && <EntrySplash onFinish={handleSplashFinish} />}

      {isDashboardView ? (
        <div className="flex-1 flex overflow-hidden">
          <Sidebar
            currentPage={resolvedPage}
            onNavigate={handleNavigate}
            isOpenMobile={isMobileSidebarOpen}
            onCloseMobile={() => setIsMobileSidebarOpen(false)}
          />

          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
            <Header
              currentPage={resolvedPage}
              onNavigate={handleNavigate}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            />

            <main className="flex-1">
              {activeView === 'dashboard' && (
                <DashboardPage onNavigate={handleNavigate} />
              )}
              {!isUnverifiedLocked && activeView === 'watchlist' && (
                <div className="p-4 sm:p-6 max-w-7xl mx-auto">
                  <Watchlist onNavigate={handleNavigate} />
                </div>
              )}
              {!isUnverifiedLocked && activeView === 'wallet' && <WalletPage />}
              {!isUnverifiedLocked && activeView === 'portfolio' && <PortfolioPage />}
              {activeView === 'verification' && (
                <VerificationPage onNavigate={handleNavigate} />
              )}
              {!isUnverifiedLocked && activeView === 'profile' && <ProfilePage />}
              {!isUnverifiedLocked && activeView === 'settings' && <ProfilePage />}
              {!isUnverifiedLocked && activeView === 'admin' && isAdmin && (
                <AdminPage onNavigate={handleNavigate} />
              )}
              {activeView === 'notifications' && (
                <DashboardPage onNavigate={handleNavigate} />
              )}
            </main>
          </div>
        </div>
      ) : resolvedPage === 'login' || resolvedPage === 'register' ? (
        <div className="flex-1 flex flex-col">
          <Navbar
            activePage={resolvedPage}
            setActivePage={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />
          <main className="flex-1 flex items-center justify-center">
            {resolvedPage === 'login' ? (
              <LoginPage
                onSwitchToRegister={() => handleNavigate('register')}
                onSuccess={() =>
                  handleNavigate(isPhoneVerified ? 'dashboard' : 'verification', {
                    forceAuthenticated: true,
                  })
                }
              />
            ) : (
              <RegisterPage
                onSwitchToLogin={() => handleNavigate('login')}
                onSuccess={() =>
                  handleNavigate(isPhoneVerified ? 'dashboard' : 'verification', {
                    forceAuthenticated: true,
                  })
                }
              />
            )}
          </main>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <Navbar
            activePage={resolvedPage}
            setActivePage={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />

          <main className="flex-1">
            {!hasSession && resolvedPage === 'home' && (
              <HomePage
                onNavigate={handleNavigate}
                onOpenAuth={handleOpenAuth}
              />
            )}
            {resolvedPage === 'markets' && (
              <MarketsPage onNavigate={handleNavigate} />
            )}
            {hasSession && !isUnverifiedLocked && resolvedPage === 'trade' && (
              <TradingTerminalPage />
            )}
            {resolvedPage === 'how-it-works' && (
              <HowItWorksPage
                onOpenAuth={handleOpenAuth}
                onNavigate={handleNavigate}
              />
            )}
            {resolvedPage === 'about' && <AboutUsPage />}
            {resolvedPage === 'faq' && <FaqPage />}
            {resolvedPage === 'support' && <SupportPage />}
            {resolvedPage === 'legal' && <LegalPage />}
          </main>

          {resolvedPage !== 'trade' && (
            <footer className="bg-white dark:bg-[#141416] border-t border-[#e5e5e8] dark:border-[#242428] py-10 px-4 sm:px-6 text-xs text-[#6e6e73] dark:text-[#8e8e93] transition-colors duration-200">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <div className="text-[#121214] dark:text-white font-bold text-sm tracking-tight mb-1 flex items-center gap-2">
                    <img
                      src="/logo.jpeg"
                      alt="AfriLugha"
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[#e5e5e8] dark:border-[#242428] shadow-sm group-hover:scale-105 group-hover:border-[#f9572a]/60 transition-all duration-300"
                    />
                    <span>AfriLugha, Native language AI training platform</span>
                  </div>
                  <p className="text-[#6e6e73] dark:text-[#8e8e93]">
                    © 2026 AfriLugha Technologies Ltd. All rights reserved. Registered in Nairobi, Kenya.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-5 font-medium">
                  <button
                    onClick={() => handleNavigate('legal')}
                    className="hover:text-[#f9572a] dark:hover:text-[#f9572a] transition-colors"
                  >
                    Terms &amp; Conditions
                  </button>
                  <button
                    onClick={() => handleNavigate('legal')}
                    className="hover:text-[#f9572a] dark:hover:text-[#f9572a] transition-colors"
                  >
                    Risk Disclosure
                  </button>
                  <button
                    onClick={() => handleNavigate('legal')}
                    className="hover:text-[#f9572a] dark:hover:text-[#f9572a] transition-colors"
                  >
                    Privacy Policy
                  </button>
                  <button
                    onClick={() => handleNavigate('faq')}
                    className="hover:text-[#f9572a] dark:hover:text-[#f9572a] transition-colors"
                  >
                    Help &amp; FAQ
                  </button>
                  <button
                    onClick={() => handleNavigate('support')}
                    className="hover:text-[#f9572a] dark:hover:text-[#f9572a] transition-colors"
                  >
                    Contact Us
                  </button>
                </div>
              </div>
            </footer>
          )}
        </div>
      )}

      {hasSession && (
        <MobileBottomNav
          activePage={resolvedPage}
          setActivePage={handleNavigate}
        />
      )}

      <AuthModal
        isOpen={authModalState.isOpen}
        initialMode={authModalState.mode}
        onClose={handleCloseAuth}
        onSuccess={() => {
          handleNavigate(isPhoneVerified ? 'dashboard' : 'verification', {
            forceAuthenticated: true,
          });
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <TradingProvider>
            <MainApp />
          </TradingProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
