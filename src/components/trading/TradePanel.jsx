import React, { useState } from 'react';
import { useTrading } from '../../context/TradingContext';
import { formatKES, formatQuotePrice, USD_TO_KES_RATE } from '../../data/markets';
import { 
  ArrowUp, 
  ArrowDown, 
  Clock, 
  ShieldAlert, 
  HelpCircle, 
  Sparkles, 
  ChevronRight,
  TrendingUp,
  Percent
} from 'lucide-react';

export const TradePanel = () => {
  const { selectedMarket, currentBalance, accountMode, openPosition } = useTrading();

  // Mode selection: either CFD or Rise/Fall based on market capability or trader preference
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

  // Sync contract type if market changed
  React.useEffect(() => {
    if (selectedMarket.category === 'rise_fall') {
      setContractType('rise_fall');
    }
  }, [selectedMarket]);

  const payoutRate = selectedMarket.riseFallPayoutRate || 0.93;
  const potentialProfitKES = stakeKES * payoutRate;
  const potentialTotalPayoutKES = stakeKES + potentialProfitKES;

  // Presets for fast Kenyan staking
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

    const res = openPosition({
      contractType,
      orderType: contractType === 'rise_fall' ? (riseFallDir === 'rise' ? 'buy' : 'sell') : orderType,
      stakeKES,
      lotSize,
      takeProfit: tp,
      stopLoss: sl,
      riseFallDirection: riseFallDir,
      durationSeconds: durationSecs,
    });

    setFeedback(res);
    setTimeout(() => {
      setFeedback(null);
    }, 4000);
  };

  // CFD calculations
  const estimatedExposureKES = stakeKES * (selectedMarket.leverage || 100) * lotSize;
  const estimatedMarginKES = stakeKES;

  return (
    <div className="flex flex-col bg-[#0b0f19] border border-slate-800/80 rounded-xl overflow-hidden shadow-lg text-slate-100 p-4 space-y-4">
      
      {/* Contract type tabs */}
      <div className="flex items-center p-1 bg-[#141b2d] rounded-lg border border-slate-700/60">
        <button
          onClick={() => setContractType('cfd')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all text-center whitespace-nowrap ${
            contractType === 'cfd'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Margin / CFD Trade
        </button>
        <button
          onClick={() => setContractType('rise_fall')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all text-center whitespace-nowrap ${
            contractType === 'rise_fall'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Rise / Fall Contract
        </button>
      </div>

      {/* Mode-specific content */}
      {contractType === 'cfd' ? (
        // CFD / FOREX TRADE PANEL
        <div className="space-y-4">
          {/* Buy / Sell direction buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setOrderType('buy')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                orderType === 'buy'
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500'
                  : 'bg-[#121929] border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                <ArrowUp className="w-4 h-4 text-emerald-400" />
                <span>Buy / Long</span>
              </div>
              <div className="text-sm font-mono font-bold text-white mt-1">
                {formatQuotePrice(selectedMarket.currentAsk, selectedMarket.digits)}
              </div>
              <span className="text-[10px] text-slate-400">Ask Price</span>
            </button>

            <button
              onClick={() => setOrderType('sell')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                orderType === 'sell'
                  ? 'bg-red-600/20 border-red-500 text-red-300 ring-1 ring-red-500'
                  : 'bg-[#121929] border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                <ArrowDown className="w-4 h-4 text-red-400" />
                <span>Sell / Short</span>
              </div>
              <div className="text-sm font-mono font-bold text-white mt-1">
                {formatQuotePrice(selectedMarket.currentBid, selectedMarket.digits)}
              </div>
              <span className="text-[10px] text-slate-400">Bid Price</span>
            </button>
          </div>

          {/* Stake in KSh */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-semibold">Trading Stake (KSh)</span>
              <span className="text-blue-400 font-mono font-bold">{formatKES(stakeKES)}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {STAKE_PRESETS.map(preset => (
                <button
                  key={preset}
                  onClick={() => setStakeKES(preset)}
                  className={`py-1 text-xs font-mono rounded border transition-colors ${
                    stakeKES === preset
                      ? 'bg-blue-600 text-white border-blue-500 font-bold'
                      : 'bg-[#141b2d] text-slate-400 hover:text-white border-slate-700/60'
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
              className="w-full px-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Lot Size / Volume */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-semibold">Volume / Lot Size</span>
              <span className="text-slate-400 font-mono">{lotSize} Lot</span>
            </div>
            <div className="flex items-center gap-2">
              {[0.01, 0.05, 0.1, 0.5, 1.0].map(size => (
                <button
                  key={size}
                  onClick={() => setLotSize(size)}
                  className={`flex-1 py-1 text-xs font-mono rounded border transition-colors ${
                    lotSize === size
                      ? 'bg-blue-600/30 text-blue-300 border-blue-500 font-bold'
                      : 'bg-[#141b2d] text-slate-400 hover:text-white border-slate-700/60'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* TP & SL controls */}
          <div className="p-3 bg-[#0d1424] border border-slate-800 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableTP}
                  onChange={(e) => setEnableTP(e.target.checked)}
                  className="rounded border-slate-700 text-blue-600 focus:ring-0"
                />
                <span className="font-medium text-emerald-400">Take Profit</span>
              </label>
              {enableTP && (
                <input
                  type="number"
                  placeholder="Target Price"
                  value={takeProfitPrice}
                  onChange={(e) => setTakeProfitPrice(e.target.value)}
                  className="w-32 px-2 py-1 text-xs font-mono bg-black border border-slate-700 rounded text-right text-emerald-400"
                />
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableSL}
                  onChange={(e) => setEnableSL(e.target.checked)}
                  className="rounded border-slate-700 text-blue-600 focus:ring-0"
                />
                <span className="font-medium text-red-400">Stop Loss</span>
              </label>
              {enableSL && (
                <input
                  type="number"
                  placeholder="Stop Price"
                  value={stopLossPrice}
                  onChange={(e) => setStopLossPrice(e.target.value)}
                  className="w-32 px-2 py-1 text-xs font-mono bg-black border border-slate-700 rounded text-right text-red-400"
                />
              )}
            </div>
          </div>

          {/* Exposure and Leverage Summary */}
          <div className="space-y-1.5 text-[11px] font-mono text-slate-400 pt-1 border-t border-slate-800">
            <div className="flex justify-between">
              <span>Account Mode:</span>
              <span className={`font-bold uppercase ${accountMode === 'demo' ? 'text-amber-400' : 'text-emerald-400'}`}>
                {accountMode} (KES)
              </span>
            </div>
            <div className="flex justify-between">
              <span>Available Balance:</span>
              <span className="text-white font-bold">{formatKES(currentBalance.availableBalance)}</span>
            </div>
            <div className="flex justify-between">
              <span>Instrument Leverage:</span>
              <span className="text-slate-200">1:{selectedMarket.leverage}</span>
            </div>
            <div className="flex justify-between">
              <span>Est. Market Exposure:</span>
              <span className="text-blue-300 font-semibold">{formatKES(estimatedExposureKES)}</span>
            </div>
          </div>

          {/* Feedback */}
          {feedback && (
            <div
              className={`p-2.5 rounded-lg text-xs leading-tight ${
                feedback.success
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border border-red-500/30 text-red-300'
              }`}
            >
              {feedback.message}
            </div>
          )}

          {/* Place CFD Order Button */}
          <button
            onClick={handleExecute}
            className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all shadow-lg ${
              orderType === 'buy'
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                : 'bg-red-600 hover:bg-red-500 shadow-red-600/20'
            }`}
          >
            Confirm {orderType.toUpperCase()} Order ({formatKES(stakeKES)})
          </button>
        </div>
      ) : (
        // RISE / FALL DIRECTIONAL CONTRACT PANEL
        <div className="space-y-4">
          {/* Rise vs Fall Direction Selector */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setRiseFallDir('rise')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                riseFallDir === 'rise'
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500'
                  : 'bg-[#121929] border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                <ArrowUp className="w-4 h-4 text-emerald-400" />
                <span>Rise / Higher</span>
              </div>
              <span className="text-[10px] text-emerald-400/90 mt-1 font-mono">
                +{(payoutRate * 100).toFixed(0)}% Payout
              </span>
            </button>

            <button
              onClick={() => setRiseFallDir('fall')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                riseFallDir === 'fall'
                  ? 'bg-red-600/20 border-red-500 text-red-300 ring-1 ring-red-500'
                  : 'bg-[#121929] border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                <ArrowDown className="w-4 h-4 text-red-400" />
                <span>Fall / Lower</span>
              </div>
              <span className="text-[10px] text-red-400/90 mt-1 font-mono">
                +{(payoutRate * 100).toFixed(0)}% Payout
              </span>
            </button>
          </div>

          {/* Contract Duration Selector */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Contract Duration</span>
              </span>
              <span className="text-blue-400 font-mono font-bold">
                {DURATIONS.find(d => d.secs === durationSecs)?.label}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {DURATIONS.map(d => (
                <button
                  key={d.secs}
                  onClick={() => setDurationSecs(d.secs)}
                  className={`py-1 text-[11px] font-mono rounded border transition-colors ${
                    durationSecs === d.secs
                      ? 'bg-blue-600 text-white border-blue-500 font-bold'
                      : 'bg-[#141b2d] text-slate-400 hover:text-white border-slate-700/60'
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
              <span className="text-slate-300 font-semibold">Stake Amount (KSh)</span>
              <span className="text-blue-400 font-mono font-bold">{formatKES(stakeKES)}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 mb-2">
              {[200, 500, 1000, 5000].map(preset => (
                <button
                  key={preset}
                  onClick={() => setStakeKES(preset)}
                  className={`py-1 text-xs font-mono rounded border transition-colors ${
                    stakeKES === preset
                      ? 'bg-blue-600 text-white border-blue-500 font-bold'
                      : 'bg-[#141b2d] text-slate-400 hover:text-white border-slate-700/60'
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
              className="w-full px-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Potential Payout Card */}
          <div className="p-3 bg-[#0d1424] border border-slate-800 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-400">
              <span>Fixed Payout Rate:</span>
              <span className="text-white font-mono font-bold">{(payoutRate * 100).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Potential Net Profit:</span>
              <span className="text-emerald-400 font-mono font-bold">+{formatKES(potentialProfitKES)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-slate-800/80 pt-1.5">
              <span className="font-semibold text-slate-200">Total Return:</span>
              <span className="text-emerald-400 font-mono font-bold text-sm">
                {formatKES(potentialTotalPayoutKES)}
              </span>
            </div>
          </div>

          {/* Feedback */}
          {feedback && (
            <div
              className={`p-2.5 rounded-lg text-xs leading-tight ${
                feedback.success
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border border-red-500/30 text-red-300'
              }`}
            >
              {feedback.message}
            </div>
          )}

          {/* Purchase Contract Button */}
          <button
            onClick={handleExecute}
            className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all shadow-lg ${
              riseFallDir === 'rise'
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                : 'bg-red-600 hover:bg-red-500 shadow-red-600/20'
            }`}
          >
            Buy {riseFallDir.toUpperCase()} Contract ({formatKES(stakeKES)})
          </button>
        </div>
      )}
    </div>
  );
};