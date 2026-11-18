import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TradingProvider } from './context/TradingContext';
import { ThemeProvider } from './context/ThemeContext';
import { RiskBanner } from './components/common/RiskBanner';
import { Navbar } from './components/layout/Navbar';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { AuthModal } from './components/auth/AuthModal';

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

function MainApp() {
  const { isAuthenticated } = useAuth();
  
  // Initialize current page based on clean URL path on initial load
  const [currentPage, setCurrentPage] = useState(() => {
    const path = window.location.pathname.replace('/', '').toLowerCase();
    const validPages = [
      'home', 'markets', 'trade', 'dashboard', 'watchlist', 'positions',
      'history', 'wallet', 'deposits', 'withdrawals', 'transactions',
      'notifications', 'profile', 'verification', 'settings', 'admin',
      'how-it-works', 'about', 'faq', 'support', 'legal', 'login', 'register'
    ];
    return validPages.includes(path) ? path : 'home';
  });

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState({
    isOpen: false,
    mode: 'login',
  });

  // Sync state changes with browser URL and history navigation
  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state && event.state.page) {
        setCurrentPage(event.state.page);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    const path = page === 'home' ? '/' : `/${page}`;
    window.history.pushState({ page }, '', path);
    window.scrollTo(0, 0);
  };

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
    setAuthModalState(prev => ({ ...prev, isOpen: false }));
  };

  // Determine if current view is a dashboard/terminal view with sidebar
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
  ].includes(currentPage);

  // Quick alias routing
  const activeView = currentPage === 'deposits' || currentPage === 'withdrawals' || currentPage === 'transactions'
    ? 'wallet'
    : currentPage === 'positions' || currentPage === 'history'
    ? 'portfolio'
    : currentPage;

  return (
    <div className="min-h-screen bg-[#f6f6f7] dark:bg-[#0b0b0c] text-[#121214] dark:text-white flex flex-col font-sans transition-colors duration-200 pb-16 lg:pb-0">
      {/* Top Regulatory Risk Disclosure */}
      <RiskBanner />

      {/* Conditional Layout: Dashboard vs Public vs Dedicated Auth Pages */}
      {isDashboardView ? (
        <div className="flex-1 flex overflow-hidden">
          {/* Persistent Sidebar */}
          <Sidebar
            currentPage={currentPage}
            onNavigate={handleNavigate}
            isOpenMobile={isMobileSidebarOpen}
            onCloseMobile={() => setIsMobileSidebarOpen(false)}
          />

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
            <Header
              currentPage={currentPage}
              onNavigate={handleNavigate}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            />

            <main className="flex-1">
              {activeView === 'dashboard' && (
                <DashboardPage
                  onNavigate={handleNavigate}
                />
              )}
              {activeView === 'watchlist' && (
                <div className="p-4 sm:p-6 max-w-7xl mx-auto">
                  <Watchlist onNavigate={handleNavigate} />
                </div>
              )}
              {activeView === 'wallet' && (
                <WalletPage />
              )}
              {activeView === 'portfolio' && <PortfolioPage />}
              {activeView === 'verification' && <VerificationPage />}
              {activeView === 'profile' && <ProfilePage />}
              {activeView === 'settings' && <ProfilePage />}
              {activeView === 'admin' && <AdminPage />}
              {activeView === 'notifications' && (
                <DashboardPage
                  onNavigate={handleNavigate}
                />
              )}
            </main>
          </div>
        </div>
      ) : currentPage === 'login' || currentPage === 'register' ? (
        // Dedicated Full-Page Login & Register Views
        <div className="flex-1 flex flex-col">
          <Navbar
            activePage={currentPage}
            setActivePage={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />
          <main className="flex-1 flex items-center justify-center">
            {currentPage === 'login' ? (
              <LoginPage
                onSwitchToRegister={() => handleNavigate('register')}
                onSuccess={() => handleNavigate('dashboard')}
              />
            ) : (
              <RegisterPage
                onSwitchToLogin={() => handleNavigate('login')}
                onSuccess={() => handleNavigate('dashboard')}
              />
            )}
          </main>
        </div>
      ) : (
        // Public Website or Trading Terminal view
        <div className="flex-1 flex flex-col">
          <Navbar
            activePage={currentPage}
            setActivePage={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />

          <main className="flex-1">
            {currentPage === 'home' && (
              <HomePage
                onNavigate={handleNavigate}
                onOpenAuth={handleOpenAuth}
              />
            )}
            {currentPage === 'markets' && (
              <MarketsPage onNavigate={handleNavigate} />
            )}
            {currentPage === 'trade' && (
              <TradingTerminalPage />
            )}
            {currentPage === 'how-it-works' && (
              <HowItWorksPage
                onOpenAuth={handleOpenAuth}
                onNavigate={handleNavigate}
              />
            )}
            {currentPage === 'about' && <AboutUsPage />}
            {currentPage === 'faq' && <FaqPage />}
            {currentPage === 'support' && <SupportPage />}
            {currentPage === 'legal' && <LegalPage />}
          </main>

          {/* Footer on public pages (excluding the dense trade terminal) */}
          {currentPage !== 'trade' && (
            <footer className="bg-white dark:bg-[#141416] border-t border-[#e5e5e8] dark:border-[#242428] py-10 px-4 sm:px-6 text-xs text-[#6e6e73] dark:text-[#8e8e93] transition-colors duration-200">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <div className="text-[#121214] dark:text-white font-bold text-sm tracking-tight mb-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#f9572a]" />
                    <span>FX Kenya Multi-Market Platform</span>
                  </div>
                  <p className="text-[#6e6e73] dark:text-[#8e8e93]">
                    © 2026 FX Kenya Technologies Ltd. All rights reserved. Registered in Nairobi, Kenya.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-5 font-medium">
                  <button
                    onClick={() => handleNavigate('legal')}
                    className="hover:text-[#f9572a] dark:hover:text-[#f9572a] transition-colors"
                  >
                    Terms & Conditions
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
                    Help & FAQ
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

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav activePage={currentPage} setActivePage={handleNavigate} />

      {/* Modals */}
      <AuthModal
        isOpen={authModalState.isOpen}
        initialMode={authModalState.mode}
        onClose={handleCloseAuth}
        onSuccess={() => {
          handleNavigate('dashboard');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TradingProvider>
          <MainApp />
        </TradingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}