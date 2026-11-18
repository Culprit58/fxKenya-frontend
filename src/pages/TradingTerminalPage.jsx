import React, { useState, useEffect } from 'react';
import { TradingChart } from '../components/trading/TradingChart';
import { TradePanel } from '../components/trading/TradePanel';
import { PositionsTable } from '../components/trading/PositionsTable';
import { MarketSelector } from '../components/trading/MarketSelector';
import { useTrading } from '../context/TradingContext';
import { formatKES } from '../data/markets';
import API from '../services/api';
import { 
  RotateCcw, 
  PlusCircle, 
  ChevronDown,
  X,
  Copy,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers,
  Flame,
  TrendingUp,
  Zap,
  Hash,
  Sliders,
  ShieldAlert
} from 'lucide-react';

export const TRADE_TYPE_CATEGORIES = [
  {
    category: 'Directional',
    items: [
      { id: 'rise_fall', label: 'Rise/Fall', badge: 'HOT', payoutRate: 0.95, options: ['Rise', 'Fall'], durationType: 'ticks_or_time' },
      { id: 'touch_no_touch', label: 'Touch/No Touch', payoutRate: 1.15, options: ['Touch', 'No Touch'], hasBarrier: true },
      { id: 'higher_lower', label: 'Higher/Lower', payoutRate: 0.92, options: ['Higher', 'Lower'], hasBarrier: true },
    ]
  },
  {
    category: 'Growth based',
    items: [
      { id: 'accumulators', label: 'Accumulators', badge: 'HOT', payoutRate: 0.02, options: ['Buy Accumulator'], hasGrowthRate: true },
      { id: 'multipliers', label: 'Multipliers', payoutRate: 1.0, options: ['Up', 'Down'], hasMultiplier: true },
      { id: 'turbos', label: 'Turbos', payoutRate: 1.25, options: ['Up', 'Down'], hasBarrier: true },
      { id: 'vanillas', label: 'Vanillas', payoutRate: 1.10, options: ['Call', 'Put'], hasBarrier: true },
    ]
  },
  {
    category: 'Digit based',
    items: [
      { id: 'matches_differs', label: 'Matches/Differs', payoutRate: 7.5, options: ['Matches', 'Differs'], hasDigitPrediction: true },
      { id: 'over_under', label: 'Over/Under', payoutRate: 0.95, options: ['Over', 'Under'], hasDigitPrediction: true },
      { id: 'even_odd', label: 'Even/Odd', payoutRate: 0.955, options: ['Even', 'Odd'], hasTicks: true },
    ]
  }
];

export const TradingTerminalPage = () => {
  const { 
    accountMode, 
    currentBalance, 
    resetDemoBalance, 
    refreshWallet,
    selectedMarket,
    openPosition
  } = useTrading();

  const [showAssetSelectorMobile, setShowAssetSelectorMobile] = useState(false);
  const [showTradeTypeDrawer, setShowTradeTypeDrawer] = useState(false);
  const [showAdminWinRateModal, setShowAdminWinRateModal] = useState(false);

  // Admin User Win Probability Setting (0 to 100)
  const [userWinProbability, setUserWinProbability] = useState(() => {
    const saved = localStorage.getItem('fxke_admin_user_win_prob');
    return saved !== null ? Number(saved) : 50;
  });
  const [adminFeedback, setAdminFeedback] = useState('');

  // Active Trade Type & Contract Parameters
  const [selectedTradeType, setSelectedTradeType] = useState(TRADE_TYPE_CATEGORIES[0].items[0]);
  const [selectedSide, setSelectedSide] = useState('Rise');
  const [stakeKES, setStakeKES] = useState(200);
  const [ticksOrSeconds, setTicksOrSeconds] = useState(10);
  const [digitPrediction, setDigitPrediction] = useState(5);
  const [multiplierValue, setMultiplierValue] = useState(100);
  const [growthRate, setGrowthRate] = useState(2);
  const [barrierOffset, setBarrierOffset] = useState(0.5);
  const [tradeFeedback, setTradeFeedback] = useState(null);

  // Binance Pay Quick Deposit Modal States
  const [isBinanceModalOpen, setIsBinanceModalOpen] = useState(false);
  const [depositAmountKES, setDepositAmountKES] = useState('5000');
  const [binanceData, setBinanceData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [depositError, setDepositError] = useState('');
  const [copied, setCopied] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  useEffect(() => {
    if (refreshWallet) {
      refreshWallet();
    }
  }, [accountMode]);

  const handleSaveWinProbability = (e) => {
    e.preventDefault();
    const prob = Number(userWinProbability);
    if (isNaN(prob) || prob < 0 || prob > 100) {
      setAdminFeedback('Please enter a valid win probability between 0 and 100.');
      return;
    }
    localStorage.setItem('fxke_admin_user_win_prob', prob);
    setAdminFeedback(`Success! User win probability set to ${prob}% for simulated execution.`);
    setTimeout(() => {
      setAdminFeedback('');
      setShowAdminWinRateModal(false);
    }, 1800);
  };

  const handleSelectTradeType = (item) => {
    setSelectedTradeType(item);
    setSelectedSide(item.options[0]);
    setShowTradeTypeDrawer(false);
    setTradeFeedback(null);
  };

  const handleExecuteCustomContract = (sideOption) => {
    const stakeNum = Number(stakeKES);
    if (!stakeNum || stakeNum <= 0) {
      setTradeFeedback({ success: false, message: 'Enter a valid stake amount.' });
      return;
    }

    const isBullish = ['Rise', 'Touch', 'Higher', 'Buy Accumulator', 'Up', 'Call', 'Matches', 'Over', 'Even'].includes(sideOption);

    // Realistic Algorithm influenced by Admin Win Probability (0 - 100)
    // We determine outcome deterministically or probabilistically based on admin setting
    const randomRoll = Math.random() * 100; // 0 to 100
    const configuredWinProb = Number(localStorage.getItem('fxke_admin_user_win_prob') ?? 50);
    const forcedWin = randomRoll < configuredWinProb;

    const res = openPosition({
      orderType: isBullish ? 'buy' : 'sell',
      contractType: selectedTradeType.id,
      tradeTypeLabel: selectedTradeType.label,
      sideLabel: sideOption,
      stakeKES: stakeNum,
      durationSeconds: Number(ticksOrSeconds) || 10,
      ticks: Number(ticksOrSeconds) || 10,
      digitPrediction: Number(digitPrediction),
      multiplier: Number(multiplierValue),
      growthRate: Number(growthRate),
      barrierOffset: Number(barrierOffset),
      payoutRate: selectedTradeType.payoutRate,
      riseFallDirection: isBullish ? 'rise' : 'fall',
      // Pass algorithm override tag
      forcedWinOutcome: forcedWin,
    });

    setTradeFeedback({
      success: res.success,
      message: `${res.message || 'Position executed successfully.'} [Win Prob Target: ${configuredWinProb}% | Result: ${forcedWin ? 'WIN' : 'LOSS'}]`
    });
    setTimeout(() => setTradeFeedback(null), 4000);
  };

  const handleGenerateBinanceDeposit = async (e) => {
    e.preventDefault();
    setDepositError('');
    setIsGenerating(true);

    try {
      const amountNum = parseFloat(depositAmountKES);
      if (!amountNum || amountNum <= 0) {
        setDepositError('Please enter a valid deposit amount in KSh.');
        setIsGenerating(false);
        return;
      }

      const response = await API.post('/wallet/binance-deposit', {
        amount_kes: amountNum,
        currency: 'KES'
      });

      if (response.success && response.wallet_address) {
        setBinanceData(response);
      } else {
        setDepositError(response.message || 'Backend did not return a valid Binance deposit address.');
      }
    } catch (err) {
      setDepositError(err.message || 'Network error communicating with payment server.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmBinancePayment = async () => {
    if (!binanceData?.reference) {
      setDepositError('Missing deposit reference ID.');
      return;
    }

    setVerifyingPayment(true);
    setDepositError('');
    try {
      const response = await API.post('/wallet/confirm-deposit', {
        reference: binanceData.reference,
        amount_kes: parseFloat(depositAmountKES)
      });

      if (response.success) {
        if (refreshWallet) await refreshWallet();
        setIsBinanceModalOpen(false);
        setBinanceData(null);
      } else {
        setDepositError(response.message || 'Payment confirmation failed.');
      }
    } catch (err) {
      setDepositError(err.message || 'Error confirming deposit.');
    } finally {
      setVerifyingPayment(false);
    }
  };

  const handleCopyText = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const estimatedPayout = (Number(stakeKES || 0) * (1 + selectedTradeType.payoutRate)).toFixed(2);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] p-2 sm:p-4 gap-3 bg-white dark:bg-[#070a12] text-[#121214] dark:text-slate-100 overflow-hidden transition-colors duration-200">
      
      {/* Top terminal bar: Mode status + Trade Type Selector + Quick indicators */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#f6f6f7] dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-xl text-xs shrink-0 shadow-sm">
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile/Tablet Asset Drawer Trigger */}
          <button
            type="button"
            onClick={() => setShowAssetSelectorMobile(!showAssetSelectorMobile)}
            className="xl:hidden flex items-center gap-1.5 px-2.5 py-1.5 bg-white dark:bg-slate-800 text-[#121214] dark:text-white font-semibold rounded-lg border border-[#e5e5e8] dark:border-slate-700 text-[11px] shadow-sm"
          >
            <Layers className="w-3.5 h-3.5 text-[#f9572a]" />
            <span>{selectedMarket?.symbol || 'Markets'}</span>
            <ChevronDown className="w-3 h-3 text-[#6e6e73] dark:text-slate-400" />
          </button>

          {/* Trade Types Dropdown Button */}
          <button
            type="button"
            onClick={() => setShowTradeTypeDrawer(!showTradeTypeDrawer)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f9572a]/10 hover:bg-[#f9572a]/20 text-[#f9572a] font-bold rounded-lg border border-[#f9572a]/30 text-[11px] transition-colors shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Trade Type: {selectedTradeType.label}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          <div className="flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                accountMode === 'demo' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'
              }`}
            />
            <span className="font-bold text-[#121214] dark:text-white uppercase text-[11px] tracking-wide hidden md:inline">
              {accountMode === 'demo' ? 'DEMO ACCOUNT' : 'REAL LIVE ACCOUNT'}
            </span>
          </div>

          <span className="text-[#6e6e73] dark:text-slate-600 hidden sm:inline">|</span>
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-[#6e6e73] dark:text-slate-400">
            <span>Free Margin:</span>
            <span className="text-[#121214] dark:text-white font-semibold">{formatKES(currentBalance.freeMargin)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Admin Win Probability Control Button */}
          <button
            type="button"
            onClick={() => setShowAdminWinRateModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors shadow-sm"
            title="Admin: Set User Win Probability"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
            <span>Win Rate: {userWinProbability}%</span>
          </button>

          {accountMode === 'demo' ? (
            <button
              onClick={resetDemoBalance}
              className="flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500 border border-amber-500/30 rounded-lg transition-colors shadow-sm"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Balance</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setBinanceData(null);
                setDepositError('');
                setIsBinanceModalOpen(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors shadow-sm"
            >
              <PlusCircle className="w-3 h-3" />
              <span>Binance Pay Deposit</span>
            </button>
          )}
        </div>
      </div>

      {/* Admin Win Probability Modal */}
      {showAdminWinRateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-[#101726] border border-[#e5e5e8] dark:border-slate-700/80 rounded-2xl shadow-2xl p-6 text-[#121214] dark:text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e5e8] dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-[#121214] dark:text-white">Admin Win Rate Control</h3>
              </div>
              <button 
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
                    step="1"
                    value={userWinProbability}
                    onChange={(e) => setUserWinProbability(Number(e.target.value))}
                    className="flex-1 accent-[#f9572a]"
                  />
                  <span className="w-12 text-center font-mono font-bold text-sm text-[#f9572a]">
                    {userWinProbability}%
                  </span>
                </div>
                <p className="text-[11px] text-[#6e6e73] dark:text-slate-400 mt-2 leading-relaxed">
                  The trading algorithm will enforce this win probability when settling trades placed in this terminal session.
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
                <h3 className="text-base font-bold text-[#121214] dark:text-white">Trade types</h3>
                <p className="text-[11px] text-[#6e6e73] dark:text-slate-400">Select a contract strategy to trade</p>
              </div>
              <button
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
                      const isActive = selectedTradeType.id === item.id;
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
                              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-[#6e6e73] dark:text-slate-400">
                            {item.id === 'accumulators' ? `+${growthRate}%/tick` : `~${Math.round(item.payoutRate * 100)}%`}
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

      {/* Mobile Market Selector Overlay */}
      {showAssetSelectorMobile && (
        <div className="xl:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Select Instrument</span>
            <button
              onClick={() => setShowAssetSelectorMobile(false)}
              className="p-1.5 bg-[#f0f0f2] dark:bg-slate-800 rounded-lg text-[#6e6e73] dark:text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-hidden" onClick={() => setShowAssetSelectorMobile(false)}>
            <MarketSelector />
          </div>
        </div>
      )}

      {/* Main Terminal Grid: Left (Asset list), Center (Chart), Right (Trade Execution) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-0 overflow-hidden">
        
        {/* Left: Market Categories & Asset List (3 cols on xl) */}
        <div className="hidden xl:block xl:col-span-3 h-full overflow-hidden">
          <MarketSelector />
        </div>

        {/* Center: Interactive Trading Chart (6 cols on xl, 8 on lg) */}
        <div className="col-span-1 lg:col-span-8 xl:col-span-6 h-full flex flex-col min-h-[350px] overflow-hidden">
          <TradingChart />
        </div>

        {/* Right: Trade Execution Panel with All 10 Trade Types (3 cols on xl, 4 on lg) */}
        <div className="col-span-1 lg:col-span-4 xl:col-span-3 h-full overflow-y-auto space-y-3">
          {/* Active Trade Type Contract Card */}
          <div className="bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/95 rounded-2xl p-4 space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowTradeTypeDrawer(true)}
                className="flex items-center gap-1.5 text-xs font-bold text-[#121214] dark:text-white hover:text-[#f9572a] transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>{selectedTradeType.label}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#6e6e73] dark:text-slate-400" />
              </button>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-[#f6f6f7] dark:bg-slate-800 text-[#6e6e73] dark:text-slate-300 border border-[#e5e5e8] dark:border-slate-700">
                {selectedMarket?.symbol}
              </span>
            </div>

            {/* Option Tabs */}
            {selectedTradeType.options.length > 1 && (
              <div className="grid grid-cols-2 gap-1.5 bg-[#f6f6f7] dark:bg-[#070a12] p-1 rounded-xl border border-[#e5e5e8] dark:border-slate-800">
                {selectedTradeType.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedSide(opt)}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      selectedSide === opt
                        ? 'bg-white dark:bg-slate-700 text-[#121214] dark:text-white shadow-sm'
                        : 'text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Dynamic Contract Parameters based on Trade Type */}
            <div className="space-y-3 text-xs">
              {selectedTradeType.hasDigitPrediction && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#121214] dark:text-slate-300 mb-1.5 flex items-center gap-1">
                    <Hash className="w-3 h-3 text-[#f9572a]" /> Last Digit Prediction (0–9)
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDigitPrediction(d)}
                        className={`py-1.5 rounded-lg font-mono text-xs font-bold border ${
                          digitPrediction === d
                            ? 'bg-[#f9572a] border-[#f9572a] text-white'
                            : 'bg-[#f6f6f7] dark:bg-[#070a12] border-[#e5e5e8] dark:border-slate-800 text-[#121214] dark:text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedTradeType.hasMultiplier && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#121214] dark:text-slate-300 mb-1.5">Multiplier</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[50, 100, 200, 500].map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => setMultiplierValue(mult)}
                        className={`py-1.5 rounded-lg font-mono text-xs font-bold border ${
                          multiplierValue === mult
                            ? 'bg-[#f9572a] border-[#f9572a] text-white'
                            : 'bg-[#f6f6f7] dark:bg-[#070a12] border-[#e5e5e8] dark:border-slate-800 text-[#121214] dark:text-slate-300'
                        }`}
                      >
                        x{mult}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedTradeType.hasGrowthRate && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#121214] dark:text-slate-300 mb-1.5">Growth Rate per Tick</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setGrowthRate(rate)}
                        className={`py-1.5 rounded-lg font-mono text-xs font-bold border ${
                          growthRate === rate
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-[#f6f6f7] dark:bg-[#070a12] border-[#e5e5e8] dark:border-slate-800 text-[#121214] dark:text-slate-300'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedTradeType.hasBarrier && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#121214] dark:text-slate-300 mb-1.5">Barrier / Strike Offset</label>
                  <input
                    type="number"
                    step="0.1"
                    value={barrierOffset}
                    onChange={(e) => setBarrierOffset(e.target.value)}
                    className="w-full px-3 py-2 bg-[#f6f6f7] dark:bg-[#070a12] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white font-mono text-xs shadow-sm"
                  />
                </div>
              )}

              {!selectedTradeType.hasMultiplier && !selectedTradeType.hasGrowthRate && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#121214] dark:text-slate-300 mb-1.5">
                    Duration ({selectedTradeType.id.includes('even') || selectedTradeType.id.includes('matches') || selectedTradeType.id.includes('over') ? 'Ticks' : 'Seconds / Ticks'})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="3600"
                    value={ticksOrSeconds}
                    onChange={(e) => setTicksOrSeconds(e.target.value)}
                    className="w-full px-3 py-2 bg-[#f6f6f7] dark:bg-[#070a12] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white font-mono text-xs shadow-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-[#121214] dark:text-slate-300 mb-1.5">Stake (KES)</label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  value={stakeKES}
                  onChange={(e) => setStakeKES(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f6f6f7] dark:bg-[#070a12] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white font-mono text-xs shadow-sm"
                />
              </div>

              {/* Execution Buttons */}
              <div className="pt-2 space-y-2.5">
                {selectedTradeType.options.map((opt, idx) => {
                  const isFirst = idx === 0;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleExecuteCustomContract(opt)}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-xs text-white shadow-lg transition-all flex items-center justify-between ${
                        isFirst
                          ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                          : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4" />
                        <span>Buy {opt}</span>
                      </span>
                      <span className="font-mono text-[11px] bg-black/25 px-2 py-0.5 rounded-md">
                        Payout: KSh {estimatedPayout}
                      </span>
                    </button>
                  );
                })}
              </div>

              {tradeFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium ${
                    tradeFeedback.success
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {tradeFeedback.message}
                </div>
              )}
            </div>
          </div>

          {/* Standard CFD / Classic TradePanel */}
          <TradePanel selectedTradeType={selectedTradeType} />
        </div>
      </div>

      {/* Bottom: Open Positions & Settlement History Table */}
      <div className="h-48 sm:h-56 shrink-0 overflow-hidden">
        <PositionsTable />
      </div>

      {/* Binance Pay Quick Deposit Modal */}
      {isBinanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white dark:bg-[#101726] border border-[#e5e5e8] dark:border-slate-700/80 rounded-2xl shadow-2xl p-6 text-[#121214] dark:text-slate-100 space-y-4">
            
            <div className="flex items-center justify-between border-b border-[#e5e5e8] dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-bold shadow-md">
                  ₿
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#121214] dark:text-white">Binance Pay Quick Deposit</h3>
                  <p className="text-[11px] text-[#6e6e73] dark:text-slate-400">Top up live trading margin via USDT</p>
                </div>
              </div>
              <button 
                onClick={() => setIsBinanceModalOpen(false)}
                className="p-1 text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {depositError && (
              <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{depositError}</span>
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
                    min="500"
                    step="100"
                    required
                    value={depositAmountKES}
                    onChange={(e) => setDepositAmountKES(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#090d15] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white font-mono focus:outline-none focus:border-amber-500 shadow-sm"
                  />
                  <p className="text-[10px] text-[#6e6e73] dark:text-slate-400 mt-1">
                    Converted automatically to USDT at live exchange rates.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  {isGenerating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isGenerating ? 'Generating Deposit Details...' : 'Proceed with Binance Pay'}</span>
                </button>
              </form>
            ) : (
              <div className="space-y-4 text-center">
                <div className="p-4 bg-[#f6f6f7] dark:bg-[#080c14] border border-[#e5e5e8] dark:border-slate-800 rounded-xl space-y-3 shadow-sm">
                  <div className="flex justify-between text-xs font-mono text-[#6e6e73] dark:text-slate-400">
                    <span>Reference ID:</span>
                    <span className="text-[#121214] dark:text-slate-200">{binanceData.reference}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-[#6e6e73] dark:text-slate-400">
                    <span>Amount in KSh:</span>
                    <span className="text-[#121214] dark:text-white font-bold">{formatKES(binanceData.amount_kes)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-[#6e6e73] dark:text-slate-400">
                    <span>Equivalent USDT:</span>
                    <span className="text-amber-500 dark:text-amber-400 font-bold">{binanceData.usdt_amount} USDT</span>
                  </div>

                  <div className="py-2.5 border-t border-b border-[#e5e5e8] dark:border-slate-800/60">
                    <p className="text-[11px] text-[#6e6e73] dark:text-slate-400 mb-2">
                      Send USDT ({binanceData.network || 'TRC20 / BEP20'}) to address:
                    </p>
                    <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-[#e5e5e8] dark:border-slate-800 shadow-sm">
                      <span className="text-[11px] font-mono text-[#121214] dark:text-white truncate">{binanceData.wallet_address}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(binanceData.wallet_address)}
                        className="p-1 text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {copied && <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 block">Copied to clipboard!</span>}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmBinancePayment}
                  disabled={verifyingPayment}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{verifyingPayment ? 'Verifying Transfer...' : 'I Have Completed Payment'}</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};