import React, { useState, useEffect } from 'react';
import { useTrading } from '../../context/TradingContext';
import { formatKES, formatQuotePrice } from '../../data/markets';
import { 
  ArrowUp, 
  ArrowDown, 
  Clock, 
  Hash,
  TrendingUp
} from 'lucide-react';

export const TradePanel = ({ selectedTradeType }) => {
  const { selectedMarket, currentBalance, accountMode, openPosition } = useTrading();

  // Fallback to rise_fall if no prop is provided
  const activeType = selectedTradeType || {
    id: 'rise_fall',
    label: 'Rise/Fall',
    payoutRate: 0.95,
    options: ['Rise', 'Fall']
  };

  const isCfd = activeType.id === 'cfd';
  const isRiseFall = activeType.id === 'rise_fall' || activeType.id === 'higher_lower' || activeType.id === 'touch_no_touch';

  // CFD specific states
  const [orderType, setOrderType] = useState('buy');
  const [lotSize, setLotSize] = useState(0.1);
  const [enableTP, setEnableTP] = useState(false);
  const [takeProfitPrice, setTakeProfitPrice] = useState('');
  const [enableSL, setEnableSL] = useState(false);
  const [stopLossPrice, setStopLossPrice] = useState('');

  // General Contract states
  const [stakeKES, setStakeKES] = useState(1000);
  const [selectedSide, setSelectedSide] = useState(activeType.options?.[0] || 'Rise');
  const [durationSecs, setDurationSecs] = useState(30);
  const [digitPrediction, setDigitPrediction] = useState(5);
  const [multiplierValue, setMultiplierValue] = useState(100);
  const [growthRate, setGrowthRate] = useState(2);
  const [barrierOffset, setBarrierOffset] = useState(0.5);

  const [feedback, setFeedback] = useState(null);

  // Sync default side when trade type changes
  useEffect(() => {
    if (activeType.options && activeType.options.length > 0) {
      setSelectedSide(activeType.options[0]);
    }
  }, [activeType]);

  const payoutRate = activeType.payoutRate || selectedMarket?.riseFallPayoutRate || 0.93;
  const potentialProfitKES = stakeKES * payoutRate;
  const potentialTotalPayoutKES = stakeKES + potentialProfitKES;

  const STAKE_PRESETS = [250, 500, 1000, 2500, 5000, 10000];
  const DURATIONS = [
    { label: '5 Ticks', secs: 5 },
    { label: '15 Sec', secs: 15 },
    { label: '30 Sec', secs: 30 },
    { label: '1 Min', secs: 60 },
    { label: '5 Min', secs: 300 },
  ];

  const handleExecute = () => {
    setFeedback(null);
    const stakeNum = Number(stakeKES);
    if (!stakeNum || stakeNum <= 0) {
      setFeedback({ success: false, message: 'Please enter a valid stake amount.' });
      return;
    }

    const tp = enableTP && takeProfitPrice ? Number(takeProfitPrice) : undefined;
    const sl = enableSL && stopLossPrice ? Number(stopLossPrice) : undefined;

    // Fetch active win probability from simulation algorithm configuration
    const currentWinProb = Number(localStorage.getItem('fxke_admin_user_win_prob')) ?? 50;
    const randomRoll = Math.random() * 100;
    const forcedOutcomeWin = randomRoll < currentWinProb;

    const isBullish = ['Rise', 'Touch', 'Higher', 'Buy Accumulator', 'Up', 'Call', 'Matches', 'Over', 'Even'].includes(selectedSide);

    const res = openPosition({
      contractType: activeType.id,
      orderType: activeType.id === 'cfd' ? orderType : (isBullish ? 'buy' : 'sell'),
      tradeTypeLabel: activeType.label,
      sideLabel: selectedSide,
      stakeKES: stakeNum,
      lotSize,
      takeProfit: tp,
      stopLoss: sl,
      riseFallDirection: isBullish ? 'rise' : 'fall',
      durationSeconds: durationSecs,
      ticks: durationSecs,
      digitPrediction: Number(digitPrediction),
      multiplier: Number(multiplierValue),
      growthRate: Number(growthRate),
      barrierOffset: Number(barrierOffset),
      payoutRate,
      forcedOutcome: forcedOutcomeWin ? 'win' : 'loss',
      algorithmProbability: currentWinProb,
    });

    setFeedback(res);
    setTimeout(() => {
      setFeedback(null);
    }, 4000);
  };

  const estimatedExposureKES = stakeKES * (selectedMarket?.leverage || 100) * lotSize;

  return (
    <div className="flex flex-col bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl overflow-hidden shadow-sm text-[#121214] dark:text-slate-100 p-3.5 sm:p-4 space-y-4 transition-colors duration-200 max-h-[78vh] sm:max-h-none overflow-y-auto scrollbar-thin">
      
      {/* Active Contract Type Banner */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#f6f6f7] dark:bg-[#1c1c1f] rounded-xl border border-[#e5e5e8] dark:border-[#242428] shrink-0">
        <span className="text-xs font-semibold text-[#6e6e73] dark:text-[#8e8e93]">Active Strategy:</span>
        <span className="text-xs font-bold text-[#f9572a] uppercase tracking-wide">{activeType.label}</span>
      </div>

      {/* Mode-specific content based on selectedTradeType */}
      {activeType.id === 'cfd' ? (
        <div className="space-y-4 pb-2">
          {/* Buy / Sell direction buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setOrderType('buy')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                orderType === 'buy'
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/50'
                  : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                <ArrowUp className="w-4 h-4 text-emerald-500" />
                <span>Buy / Long</span>
              </div>
              <div className="text-sm font-mono font-bold text-[#121214] dark:text-white mt-1">
                {formatQuotePrice(selectedMarket?.currentAsk, selectedMarket?.digits)}
              </div>
              <span className="text-[10px] text-[#6e6e73] dark:text-[#8e8e93]">Ask Price</span>
            </button>

            <button
              onClick={() => setOrderType('sell')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                orderType === 'sell'
                  ? 'bg-rose-500/10 border-rose-500/50 text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/50'
                  : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                <ArrowDown className="w-4 h-4 text-rose-500" />
                <span>Sell / Short</span>
              </div>
              <div className="text-sm font-mono font-bold text-[#121214] dark:text-white mt-1">
                {formatQuotePrice(selectedMarket?.currentBid, selectedMarket?.digits)}
              </div>
              <span className="text-[10px] text-[#6e6e73] dark:text-[#8e8e93]">Bid Price</span>
            </button>
          </div>

          {/* Stake Presets */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#121214] dark:text-slate-300 font-semibold">Trading Stake (KSh)</span>
              <span className="text-[#f9572a] font-mono font-bold">{formatKES(stakeKES)}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {STAKE_PRESETS.map(preset => (
                <button
                  key={preset}
                  onClick={() => setStakeKES(preset)}
                  className={`py-1.5 text-xs font-mono rounded-xl border transition-colors ${
                    stakeKES === preset
                      ? 'bg-[#f9572a] text-white border-[#f9572a] font-bold shadow-sm'
                      : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border-[#e5e5e8] dark:border-[#242428]'
                  }`}
                >
                  KSh {preset >= 1000 ? `${preset / 1000}k` : preset}
                </button>
              ))}
            </div>
            <input
              type="number"
              min={selectedMarket?.minStakeKES || 250}
              step={100}
              value={stakeKES}
              onChange={(e) => setStakeKES(Math.max(100, Number(e.target.value)))}
              className="w-full px-3 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a] shadow-sm"
            />
          </div>

          {/* Lot Size */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#121214] dark:text-slate-300 font-semibold">Volume / Lot Size</span>
              <span className="text-[#6e6e73] dark:text-[#8e8e93] font-mono">{lotSize} Lot</span>
            </div>
            <div className="flex items-center gap-2">
              {[0.01, 0.05, 0.1, 0.5, 1.0].map(size => (
                <button
                  key={size}
                  onClick={() => setLotSize(size)}
                  className={`flex-1 py-1.5 text-xs font-mono rounded-xl border transition-colors ${
                    lotSize === size
                      ? 'bg-[#f9572a]/15 text-[#f9572a] border-[#f9572a]/40 font-bold'
                      : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border-[#e5e5e8] dark:border-[#242428]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* TP & SL controls */}
          <div className="p-3 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableTP}
                  onChange={(e) => setEnableTP(e.target.checked)}
                  className="rounded border-[#e5e5e8] dark:border-[#242428] text-[#f9572a] focus:ring-0"
                />
                <span className="font-medium text-emerald-600 dark:text-emerald-400">Take Profit</span>
              </label>
              {enableTP && (
                <input
                  type="number"
                  placeholder="Target Price"
                  value={takeProfitPrice}
                  onChange={(e) => setTakeProfitPrice(e.target.value)}
                  className="w-32 px-2.5 py-1 text-xs font-mono bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-lg text-right text-emerald-600 dark:text-emerald-400"
                />
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableSL}
                  onChange={(e) => setEnableSL(e.target.checked)}
                  className="rounded border-[#e5e5e8] dark:border-[#242428] text-[#f9572a] focus:ring-0"
                />
                <span className="font-medium text-rose-600 dark:text-rose-400">Stop Loss</span>
              </label>
              {enableSL && (
                <input
                  type="number"
                  placeholder="Stop Price"
                  value={stopLossPrice}
                  onChange={(e) => setStopLossPrice(e.target.value)}
                  className="w-32 px-2.5 py-1 text-xs font-mono bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-lg text-right text-rose-600 dark:text-rose-400"
                />
              )}
            </div>
          </div>

          <button
            onClick={handleExecute}
            className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all shadow-lg bg-[#f9572a] hover:bg-[#e0461b] shadow-[#f9572a]/25"
          >
            Confirm CFD Order ({formatKES(stakeKES)})
          </button>
        </div>
      ) : (
        <div className="space-y-4 pb-2">
          {/* Direction / Option Tabs (e.g. Rise/Fall, Touch/No Touch, Over/Under, etc.) */}
          {activeType.options && activeType.options.length > 1 && (
            <div className="grid grid-cols-2 gap-2">
              {activeType.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setSelectedSide(opt)}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                    selectedSide === opt
                      ? 'bg-[#f9572a]/15 border-[#f9572a] text-[#f9572a] font-bold ring-1 ring-[#f9572a]'
                      : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
                  }`}
                >
                  <span className="text-xs uppercase">{opt}</span>
                  <span className="text-[10px] opacity-80 mt-0.5 font-mono">
                    ~{(payoutRate * 100).toFixed(0)}% Payout
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Digit Prediction Selector if applicable */}
          {activeType.hasDigitPrediction && (
            <div>
              <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-[#f9572a]" /> Last Digit Prediction (0–9)
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDigitPrediction(d)}
                    className={`py-2 rounded-xl font-mono text-xs font-bold border ${
                      digitPrediction === d
                        ? 'bg-[#f9572a] border-[#f9572a] text-white shadow-sm'
                        : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] text-[#6e6e73] dark:text-slate-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Multiplier Selector */}
          {activeType.hasMultiplier && (
            <div>
              <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">Multiplier</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[50, 100, 200, 500].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setMultiplierValue(mult)}
                    className={`py-2 rounded-xl font-mono text-xs font-bold border ${
                      multiplierValue === mult
                        ? 'bg-[#f9572a] border-[#f9572a] text-white shadow-sm'
                        : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] text-[#6e6e73] dark:text-slate-300'
                    }`}
                  >
                    x{mult}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Growth Rate Selector */}
          {activeType.hasGrowthRate && (
            <div>
              <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">Growth Rate per Tick</label>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setGrowthRate(rate)}
                    className={`py-2 rounded-xl font-mono text-xs font-bold border ${
                      growthRate === rate
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm'
                        : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] text-[#6e6e73] dark:text-slate-300'
                    }`}
                  >
                    {rate}%
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Barrier Offset */}
          {activeType.hasBarrier && (
            <div>
              <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">Barrier / Strike Offset</label>
              <input
                type="number"
                step="0.1"
                value={barrierOffset}
                onChange={(e) => setBarrierOffset(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white"
              />
            </div>
          )}

          {/* Duration Selector */}
          {!activeType.hasMultiplier && !activeType.hasGrowthRate && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#121214] dark:text-slate-300 font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#f9572a]" />
                  <span>Contract Duration</span>
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {DURATIONS.map(d => (
                  <button
                    key={d.secs}
                    onClick={() => setDurationSecs(d.secs)}
                    className={`py-1.5 text-[11px] font-mono rounded-xl border transition-colors ${
                      durationSecs === d.secs
                        ? 'bg-[#f9572a] text-white border-[#f9572a] font-bold shadow-sm'
                        : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border-[#e5e5e8] dark:border-[#242428]'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stake Amount in KSh */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#121214] dark:text-slate-300 font-semibold">Stake Amount (KSh)</span>
              <span className="text-[#f9572a] font-mono font-bold">{formatKES(stakeKES)}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {STAKE_PRESETS.slice(0, 3).map(preset => (
                <button
                  key={preset}
                  onClick={() => setStakeKES(preset)}
                  className={`py-1.5 text-xs font-mono rounded-xl border transition-colors ${
                    stakeKES === preset
                      ? 'bg-[#f9572a] text-white border-[#f9572a] font-bold shadow-sm'
                      : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border-[#e5e5e8] dark:border-[#242428]'
                  }`}
                >
                  KSh {preset >= 1000 ? `${preset / 1000}k` : preset}
                </button>
              ))}
            </div>
            <input
              type="number"
              min={100}
              step={100}
              value={stakeKES}
              onChange={(e) => setStakeKES(Math.max(100, Number(e.target.value)))}
              className="w-full px-3 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a] shadow-sm"
            />
          </div>

          {/* Potential Payout Card */}
          <div className="p-3 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-2 text-xs">
            <div className="flex justify-between items-center text-[#6e6e73] dark:text-[#8e8e93]">
              <span>Fixed Payout Rate:</span>
              <span className="text-[#121214] dark:text-white font-mono font-bold">{(payoutRate * 100).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between items-center text-[#6e6e73] dark:text-[#8e8e93]">
              <span>Potential Net Profit:</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">+{formatKES(potentialProfitKES)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-[#e5e5e8] dark:border-[#242428] pt-1.5">
              <span className="font-semibold text-[#121214] dark:text-slate-200">Total Return:</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold text-sm">
                {formatKES(potentialTotalPayoutKES)}
              </span>
            </div>
          </div>

          {feedback && (
            <div
              className={`p-2.5 rounded-xl text-xs leading-tight ${
                feedback.success
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400'
              }`}
            >
              {feedback.message}
            </div>
          )}

          <button
            onClick={handleExecute}
            className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all shadow-lg bg-[#f9572a] hover:bg-[#e0461b] shadow-[#f9572a]/25 flex items-center justify-center gap-1.5"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Buy {selectedSide} ({formatKES(stakeKES)})</span>
          </button>
        </div>
      )}
    </div>
  );
};