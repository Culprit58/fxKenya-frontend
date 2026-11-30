import React, { useState, useEffect } from 'react';
import { TradingChart } from '../components/trading/TradingChart';
import { TradePanel } from '../components/trading/TradePanel';
import { PositionsTable } from '../components/trading/PositionsTable';
import { MarketSelector } from '../components/trading/MarketSelector';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import API from '../services/api';
import {
  RotateCcw,
  PlusCircle,
  ChevronDown,
  X,
  Layers,
  Flame,
  Sliders,
  ShieldAlert,
  Loader2,
  Copy,
  Check,
  Wallet,
} from 'lucide-react';

const DEFAULT_WIN_PROBABILITY = 0.5;

export const TRADE_TYPE_CATEGORIES = [
  {
    category: 'Directional',
    items: [
      {
        id: 'rise_fall',
        label: 'Rise/Fall',
        badge: 'HOT',
        payoutRate: 0.95,
        options: ['Rise', 'Fall'],
        durationType: 'ticks_or_time',
      },
      {
        id: 'touch_no_touch',
        label: 'Touch/No Touch',
        payoutRate: 1.15,
        options: ['Touch', 'No Touch'],
        hasBarrier: true,
      },
      {
        id: 'higher_lower',
        label: 'Higher/Lower',
        payoutRate: 0.92,
        options: ['Higher', 'Lower'],
        hasBarrier: true,
      },
    ],
  },
  {
    category: 'Growth based',
    items: [
      {
        id: 'accumulators',
        label: 'Accumulators',
        badge: 'HOT',
        payoutRate: 0.02,
        options: ['Buy Accumulator'],
        hasGrowthRate: true,
      },
      {
        id: 'multipliers',
        label: 'Multipliers',
        payoutRate: 1.0,
        options: ['Up', 'Down'],
        hasMultiplier: true,
      },
      {
        id: 'turbos',
        label: 'Turbos',
        payoutRate: 1.25,
        options: ['Up', 'Down'],
        hasBarrier: true,
      },
      {
        id: 'vanillas',
        label: 'Vanillas',
        payoutRate: 1.1,
        options: ['Call', 'Put'],
        hasBarrier: true,
      },
    ],
  },
  {
    category: 'Digit based',
    items: [
      {
        id: 'matches_differs',
        label: 'Matches/Differs',
        payoutRate: 7.5,
        options: ['Matches', 'Differs'],
        hasDigitPrediction: true,
      },
      {
        id: 'over_under',
        label: 'Over/Under',
        payoutRate: 0.95,
        options: ['Over', 'Under'],
        hasDigitPrediction: true,
      },
      {
        id: 'even_odd',
        label: 'Even/Odd',
        payoutRate: 0.955,
        options: ['Even', 'Odd'],
        hasTicks: true,
      },
    ],
  },
];

export const TradingTerminalPage = () => {
  const trading = useTrading() || {};
  const accountMode = trading.accountMode || 'real';
  const currentBalance = trading.currentBalance || {};
  const openPositions = Array.isArray(trading.openPositions)
    ? trading.openPositions
    : [];
  const resetDemoBalance = trading.resetDemoBalance;
  const refreshWallet = trading.refreshWallet;
  const selectedMarket = trading.selectedMarket;

  const { user } = useAuth() || {};

  const [showAssetSelectorMobile, setShowAssetSelectorMobile] = useState(false);
  const [showTradeTypeDrawer, setShowTradeTypeDrawer] = useState(false);
  const [showAdminWinRateModal, setShowAdminWinRateModal] = useState(false);
  const [isResettingDemo, setIsResettingDemo] = useState(false);

  // Admin User Win Probability Setting (0 to 100, default 0.5%)
  const [userWinProbability, setUserWinProbability] = useState(() => {
    try {
      const saved = localStorage.getItem('fxke_admin_user_win_prob');
      if (saved !== null && saved !== '' && !Number.isNaN(Number(saved))) {
        return Number(saved);
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_WIN_PROBABILITY;
  });
  const [adminFeedback, setAdminFeedback] = useState('');

  // Active Trade Type
  const [selectedTradeType, setSelectedTradeType] = useState(
    TRADE_TYPE_CATEGORIES[0].items[0]
  );

  // Binance Pay Quick Deposit Modal States
  const [isBinanceModalOpen, setIsBinanceModalOpen] = useState(false);
  const [depositAmountKES, setDepositAmountKES] = useState('5000');
  const [binanceData, setBinanceData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [depositError, setDepositError] = useState('');
  const [copied, setCopied] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  useEffect(() => {
    const profileProb = user?.win_probability ?? user?.winProbability;
    if (
      profileProb !== undefined &&
      profileProb !== null &&
      !Number.isNaN(Number(profileProb))
    ) {
      const parsed = Number(profileProb);
      setUserWinProbability(parsed);
      try {
        localStorage.setItem('fxke_admin_user_win_prob', String(parsed));
      } catch {
        // ignore storage errors
      }
    }
  }, [user]);

  useEffect(() => {
    if (typeof refreshWallet === 'function') {
      refreshWallet();
    }
  }, [accountMode, refreshWallet]);

  const activePositionsForMode = openPositions.filter(
    (p) => p && p.status === 'open' && p.accountId === accountMode
  );
  const floatingPnL = activePositionsForMode.reduce(
    (sum, p) => sum + Number(p?.unrealizedPnL_KES || 0),
    0
  );

  const handleResetDemoClick = async () => {
    if (typeof resetDemoBalance !== 'function' || isResettingDemo) return;
    setIsResettingDemo(true);
    try {
      await resetDemoBalance();
    } finally {
      setIsResettingDemo(false);
    }
  };

  const handleSaveWinProbability = (e) => {
    e.preventDefault();
    const prob = Number(userWinProbability ?? DEFAULT_WIN_PROBABILITY);
    if (Number.isNaN(prob) || prob < 0 || prob > 100) {
      setAdminFeedback('Please enter a valid win probability between 0 and 100.');
      return;
    }
    try {
      localStorage.setItem('fxke_admin_user_win_prob', String(prob));
    } catch {
      // ignore storage errors
    }
    setAdminFeedback(
      `Success! User win probability set to ${prob}% for simulated execution.`
    );
    setTimeout(() => {
      setAdminFeedback('');
      setShowAdminWinRateModal(false);
    }, 1800);
  };

  const handleSelectTradeType = (item) => {
    setSelectedTradeType(item);
    setShowTradeTypeDrawer(false);
  };

  const handleGenerateBinanceDeposit = async (e) => {
    e.preventDefault();
    if (isGenerating) return;
    setDepositError('');
    setIsGenerating(true);

    try {
      const amountNum = parseFloat(depositAmountKES);
      if (!amountNum || amountNum <= 0) {
        setDepositError('Please enter a valid deposit amount in KSh.');
        return;
      }

      const response = await API.post('/wallet/binance-deposit', {
        amount_kes: amountNum,
        currency: 'KES',
      });

      if (response?.success && response?.wallet_address) {
        setBinanceData(response);
      } else {
        setDepositError(
          response?.message || 'Backend did not return a valid Binance deposit address.'
        );
      }
    } catch (err) {
      setDepositError(
        err?.message || 'Network error communicating with payment server.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmBinancePayment = async () => {
    if (verifyingPayment) return;
    if (!binanceData?.reference) {
      setDepositError('Missing deposit reference ID.');
      return;
    }

    setVerifyingPayment(true);
    setDepositError('');
    try {
      const response = await API.post('/wallet/confirm-deposit', {
        reference: binanceData.reference,
        amount_kes: parseFloat(depositAmountKES),
      });

      if (response?.success) {
        if (typeof refreshWallet === 'function') await refreshWallet();
        setIsBinanceModalOpen(false);
        setBinanceData(null);
      } else {
        setDepositError(response?.message || 'Payment confirmation failed.');
      }
    } catch (err) {
      setDepositError(err?.message || 'Error confirming deposit.');
    } finally {
      setVerifyingPayment(false);
    }
  };

  const handleCopyText = (text) => {
    if (!text || !navigator?.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] w-full p-2 sm:p-4 gap-3 bg-[#f6f6f7] dark:bg-[#141416] text-[#121214] dark:text-slate-100 overflow-x-hidden transition-colors duration-200">
      {/* Top terminal bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-xl text-xs shrink-0 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setShowAssetSelectorMobile(!showAssetSelectorMobile)}
            className="xl:hidden flex items-center gap-1.5 px-2.5 py-1.5 bg-[#f6f6f7] dark:bg-slate-800 text-[#121214] dark:text-white font-semibold rounded-lg border border-[#e5e5e8] dark:border-slate-700 text-[11px] shadow-sm"
          >
            <Layers className="w-3.5 h-3.5 text-[#f9572a]" />
            <span>{selectedMarket?.symbol || 'Markets'}</span>
            <ChevronDown className="w-3 h-3 text-[#6e6e73] dark:text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => setShowTradeTypeDrawer(!showTradeTypeDrawer)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f9572a]/10 hover:bg-[#f9572a]/20 text-[#f9572a] font-bold rounded-lg border border-[#f9572a]/30 text-[11px] transition-colors shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Trade Type: {selectedTradeType?.label || 'Rise/Fall'}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          <div className="flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                accountMode === 'demo'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-emerald-400 animate-pulse'
              }`}
            />
            <span className="font-bold text-[#121214] dark:text-white uppercase text-[11px] tracking-wide hidden md:inline">
              {accountMode === 'demo' ? 'DEMO ACCOUNT' : 'REAL LIVE ACCOUNT'}
            </span>
          </div>

          <span className="text-[#6e6e73] dark:text-slate-600 hidden sm:inline">|</span>

          <div className="flex items-center gap-1 text-[11px] font-mono text-[#6e6e73] dark:text-slate-400">
            <Wallet className="w-3.5 h-3.5 text-[#f9572a]" />
            <span>Balance:</span>
            <span className="text-[#121214] dark:text-white font-bold">
              {formatKES(currentBalance?.availableBalance ?? 0)}
            </span>
          </div>

          <span className="text-[#6e6e73] dark:text-slate-600 hidden sm:inline">|</span>

          <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-[#6e6e73] dark:text-slate-400">
            <span>Equity:</span>
            <span className="text-[#f9572a] font-bold">
              {formatKES(currentBalance?.equity ?? 0)}
            </span>
          </div>

          <span className="text-[#6e6e73] dark:text-slate-600 hidden md:inline">|</span>

          <div className="hidden md:flex items-center gap-1 text-[11px] font-mono text-[#6e6e73] dark:text-slate-400">
            <span>Floating P/L:</span>
            <span
              className={`font-bold ${
                floatingPnL >= 0 ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {floatingPnL >= 0 ? '+' : ''}
              {formatKES(floatingPnL)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {accountMode === 'demo' && (
            <button
              type="button"
              onClick={handleResetDemoClick}
              disabled={isResettingDemo}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30 transition-colors"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 ${isResettingDemo ? 'animate-spin' : ''}`}
              />
              <span>Reset Demo</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Market Selector Drawer */}
      {showAssetSelectorMobile && (
        <div className="xl:hidden bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-xl p-2 shadow-sm">
          <div className="flex items-center justify-between px-2 py-1 border-b border-[#e5e5e8] dark:border-slate-800 mb-2">
            <span className="text-xs font-bold text-[#121214] dark:text-white">
              Select Market
            </span>
            <button
              type="button"
              onClick={() => setShowAssetSelectorMobile(false)}
              className="p-1 text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <MarketSelector />
        </div>
      )}

      {/* Main Trading Workspace: Market Sidebar + Chart + Order Ticket */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 flex-1 min-h-[460px]">
        <div className="hidden xl:block xl:col-span-3 bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-sm">
          <MarketSelector />
        </div>

        <div className="xl:col-span-6 bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-sm min-h-[340px]">
          <TradingChart selectedTradeType={selectedTradeType} />
        </div>

        <div className="xl:col-span-3 bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-sm">
          <TradePanel selectedTradeType={selectedTradeType} />
        </div>
      </div>

      {/* Open Positions & Closed Trade History */}
      <div className="bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-sm">
        <PositionsTable />
      </div>

      {/* Binance Pay Deposit Modal */}
      {isBinanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-[#101726] border border-[#e5e5e8] dark:border-slate-700/80 rounded-2xl shadow-2xl p-6 text-[#121214] dark:text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e5e8] dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-[#121214] dark:text-white">
                  Binance Pay Deposit
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsBinanceModalOpen(false);
                  setBinanceData(null);
                  setDepositError('');
                }}
                className="p-1 text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {depositError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-medium">
                {depositError}
              </div>
            )}

            {!binanceData ? (
              <form onSubmit={handleGenerateBinanceDeposit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">
                    Deposit Amount (KSh)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="1"
                    required
                    value={depositAmountKES}
                    onChange={(e) => setDepositAmountKES(e.target.value)}
                    disabled={isGenerating}
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#090d15] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {isGenerating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {isGenerating
                      ? 'Generating Deposit Address...'
                      : 'Generate Deposit Address'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="p-3.5 bg-[#f6f6f7] dark:bg-[#090d15] border border-[#e5e5e8] dark:border-slate-800 rounded-xl space-y-2 font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6e6e73] dark:text-slate-400">
                      Address:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(binanceData.wallet_address)}
                      className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold"
                    >
                      <span className="truncate max-w-[190px]">
                        {binanceData.wallet_address}
                      </span>
                      {copied ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6e6e73] dark:text-slate-400">
                      Reference:
                    </span>
                    <span className="font-bold text-[#121214] dark:text-white">
                      {binanceData.reference}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmBinancePayment}
                  disabled={verifyingPayment}
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {verifyingPayment && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {verifyingPayment ? 'Confirming Deposit...' : 'Confirm Payment'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Win Probability Modal */}
      {showAdminWinRateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-[#101726] border border-[#e5e5e8] dark:border-slate-700/80 rounded-2xl shadow-2xl p-6 text-[#121214] dark:text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e5e8] dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-bold text-[#121214] dark:text-white">
                  Win Probability Config
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminWinRateModal(false)}
                className="p-1 text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {adminFeedback && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                {adminFeedback}
              </div>
            )}

            <form onSubmit={handleSaveWinProbability} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1">
                  User Win Probability (0% to 100%)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="0.5"
                    value={userWinProbability}
                    onChange={(e) => setUserWinProbability(Number(e.target.value))}
                    className="flex-1 accent-[#f9572a]"
                  />
                  <span className="w-14 text-center font-mono font-bold text-sm text-[#f9572a]">
                    {userWinProbability}%
                  </span>
                </div>
                <p className="text-[11px] text-[#6e6e73] dark:text-slate-400 mt-2 leading-relaxed">
                  The trading algorithm will enforce this win probability when settling
                  trades placed in this terminal session.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminWinRateModal(false)}
                  className="flex-1 py-2.5 px-4 bg-[#f0f0f2] dark:bg-slate-800 hover:bg-[#e5e5e8] dark:hover:bg-slate-700 text-[#121214] dark:text-slate-300 font-semibold text-xs rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-[#f9572a] hover:bg-[#e0461b] text-white font-bold text-xs rounded-xl shadow-lg transition-all"
                >
                  Save Probability
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Trade Types Drawer */}
      {showTradeTypeDrawer && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-start p-4 sm:p-6">
          <div className="w-full max-w-sm bg-white dark:bg-[#0f1624] border border-[#e5e5e8] dark:border-slate-700/80 rounded-2xl shadow-2xl p-5 text-[#121214] dark:text-slate-100 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#e5e5e8] dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#121214] dark:text-white">
                  Trade types
                </h3>
                <p className="text-[11px] text-[#6e6e73] dark:text-slate-400">
                  Select a contract strategy to trade
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTradeTypeDrawer(false)}
                className="p-1.5 bg-[#f0f0f2] dark:bg-slate-800 hover:bg-[#e5e5e8] dark:hover:bg-slate-700 rounded-lg text-[#6e6e73] dark:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {TRADE_TYPE_CATEGORIES.map((group) => (
                <div key={group.category} className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73] dark:text-slate-400 px-2">
                    {group.category}
                  </div>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const isActive = selectedTradeType?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectTradeType(item)}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold transition-all ${
                            isActive
                              ? 'bg-[#f9572a]/25 text-[#121214] dark:text-white border-l-4 border-[#f9572a]'
                              : 'hover:bg-[#f6f6f7] dark:hover:bg-slate-800/70 text-[#6e6e73] dark:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{item.label}</span>
                            {item.badge === 'HOT' && (
                              <Flame className="w-3.5 h-3.5 text-[#f9572a] fill-[#f9572a]" />
                            )}
                          </div>
                          <span className="text-[11px] font-mono text-emerald-500 font-bold">
                            +{Math.round((item.payoutRate || 0.95) * 100)}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
