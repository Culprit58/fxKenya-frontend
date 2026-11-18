import React, { useState } from 'react';
import { useTrading } from '../../context/TradingContext';
import { formatKES, formatQuotePrice } from '../../data/markets';
import { 
  ArrowUp, 
  ArrowDown, 
  Clock, 
  Sparkles
} from 'lucide-react';

export const TradePanel = () => {
  const { selectedMarket, currentBalance, accountMode, openPosition } = useTrading();

  const isRiseFallMarket = selectedMarket.category === 'rise_fall';
  const [contractType, setContractType] = useState(
    isRiseFallMarket ? 'rise_fall' : 'cfd'
  );

  // CFD states
  const [orderType, setOrderType] = useState('buy');
  const [stakeKES, setStakeKES] = useState(1000);
  const [lotSize, setLotSize] = useState(0.1);
  const [enableTP, setEnableTP] = useState(false);
  const [takeProfitPrice, setTakeProfitPrice] = useState('');
  const [enableSL, setEnableSL] = useState(false);
  const [stopLossPrice, setStopLossPrice] = useState('');

  // Rise/Fall states
  const [riseFallDir, setRiseFallDir] = useState('rise');
  const [durationSecs, setDurationSecs] = useState(30);

  const [feedback, setFeedback] = useState(null);

  React.useEffect(() => {
    if (selectedMarket.category === 'rise_fall') {
      setContractType('rise_fall');
    }
  }, [selectedMarket]);

  const payoutRate = selectedMarket.riseFallPayoutRate || 0.93;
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
    const tp = enableTP && takeProfitPrice ? Number(takeProfitPrice) : undefined;
    const sl = enableSL && stopLossPrice ? Number(stopLossPrice) : undefined;

    // Fetch active win probability from simulation algorithm configuration
    const currentWinProb = Number(localStorage.getItem('fxke_simulated_win_prob')) ?? 50;
    const randomRoll = Math.random() * 100;
    const forcedOutcomeWin = randomRoll < currentWinProb;

    const res = openPosition({
      contractType,
      orderType: contractType === 'rise_fall' ? (riseFallDir === 'rise' ? 'buy' : 'sell') : orderType,
      stakeKES,
      lotSize,
      takeProfit: tp,
      stopLoss: sl,
      riseFallDirection: riseFallDir,
      durationSeconds: durationSecs,
      // Pass algorithm simulation parameters
      forcedOutcome: forcedOutcomeWin ? 'win' : 'loss',
      algorithmProbability: currentWinProb,
    });

    setFeedback(res);
    setTimeout(() => {
      setFeedback(null);
    }, 4000);
  };

  const estimatedExposureKES = stakeKES * (selectedMarket.leverage || 100) * lotSize;

  return (
    <div className="flex flex-col bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl overflow-hidden shadow-sm text-[#121214] dark:text-slate-100 p-4 space-y-4 transition-colors duration-200">
      
      {/* Contract type tabs */}
      <div className="flex items-center p-1 bg-[#f6f6f7] dark:bg-[#1c1c1f] rounded-xl border border-[#e5e5e8] dark:border-[#242428]">
        <button
          onClick={() => setContractType('cfd')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all text-center whitespace-nowrap ${
            contractType === 'cfd'
              ? 'bg-[#f9572a] text-white shadow-sm'
              : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
          }`}
        >
          Margin / CFD Trade
        </button>
        <button
          onClick={() => setContractType('rise_fall')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all text-center whitespace-nowrap ${
            contractType === 'rise_fall'
              ? 'bg-[#f9572a] text-white shadow-sm'
              : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
          }`}
        >
          Rise / Fall Contract
        </button>
      </div>

      {/* Mode-specific content */}
      {contractType === 'cfd' ? (
        <div className="space-y-4">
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
                {formatQuotePrice(selectedMarket.currentAsk, selectedMarket.digits)}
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
                {formatQuotePrice(selectedMarket.currentBid, selectedMarket.digits)}
              </div>
              <span className="text-[10px] text-[#6e6e73] dark:text-[#8e8e93]">Bid Price</span>
            </button>
          </div>

          {/* Stake in KSh */}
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
              min={selectedMarket.minStakeKES || 250}
              step={100}
              value={stakeKES}
              onChange={(e) => setStakeKES(Math.max(100, Number(e.target.value)))}
              className="w-full px-3 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a] shadow-sm"
            />
          </div>

          {/* Lot Size / Volume */}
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

          {/* Exposure and Leverage Summary */}
          <div className="space-y-1.5 text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93] pt-1 border-t border-[#e5e5e8] dark:border-[#242428]">
            <div className="flex justify-between">
              <span>Account Mode:</span>
              <span className={`font-bold uppercase ${accountMode === 'demo' ? 'text-amber-500' : 'text-emerald-500'}`}>
                {accountMode} (KES)
              </span>
            </div>
            <div className="flex justify-between">
              <span>Available Balance:</span>
              <span className="text-[#121214] dark:text-white font-bold">{formatKES(currentBalance.availableBalance)}</span>
            </div>
            <div className="flex justify-between">
              <span>Instrument Leverage:</span>
              <span className="text-[#121214] dark:text-slate-200">1:{selectedMarket.leverage}</span>
            </div>
            <div className="flex justify-between">
              <span>Est. Market Exposure:</span>
              <span className="text-[#f9572a] font-semibold">{formatKES(estimatedExposureKES)}</span>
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
            className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all shadow-lg bg-[#f9572a] hover:bg-[#e0461b] shadow-[#f9572a]/25"
          >
            Confirm {orderType.toUpperCase()} Order ({formatKES(stakeKES)})
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Rise vs Fall Direction Selector */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setRiseFallDir('rise')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                riseFallDir === 'rise'
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/50'
                  : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                <ArrowUp className="w-4 h-4 text-emerald-500" />
                <span>Rise / Higher</span>
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                +{(payoutRate * 100).toFixed(0)}% Payout
              </span>
            </button>

            <button
              onClick={() => setRiseFallDir('fall')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                riseFallDir === 'fall'
                  ? 'bg-rose-500/10 border-rose-500/50 text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/50'
                  : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] border-[#e5e5e8] dark:border-[#242428] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                <ArrowDown className="w-4 h-4 text-rose-500" />
                <span>Fall / Lower</span>
              </div>
              <span className="text-[10px] text-rose-600 dark:text-rose-400 mt-1 font-mono">
                +{(payoutRate * 100).toFixed(0)}% Payout
              </span>
            </button>
          </div>

          {/* Contract Duration Selector */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#121214] dark:text-slate-300 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#f9572a]" />
                <span>Contract Duration</span>
              </span>
              <span className="text-[#f9572a] font-mono font-bold">
                {DURATIONS.find(d => d.secs === durationSecs)?.label}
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

          {/* Stake Amount in KSh */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#121214] dark:text-slate-300 font-semibold">Stake Amount (KSh)</span>
              <span className="text-[#f9572a] font-mono font-bold">{formatKES(stakeKES)}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 mb-2">
              {[200, 500, 1000, 5000].map(preset => (
                <button
                  key={preset}
                  onClick={() => setStakeKES(preset)}
                  className={`py-1.5 text-xs font-mono rounded-xl border transition-colors ${
                    stakeKES === preset
                      ? 'bg-[#f9572a] text-white border-[#f9572a] font-bold shadow-sm'
                      : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border-[#e5e5e8] dark:border-[#242428]'
                  }`}
                >
                  KSh {preset}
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
            className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all shadow-lg bg-[#f9572a] hover:bg-[#e0461b] shadow-[#f9572a]/25"
          >
            Buy {riseFallDir.toUpperCase()} Contract ({formatKES(stakeKES)})
          </button>
        </div>
      )}
    </div>
  );
};