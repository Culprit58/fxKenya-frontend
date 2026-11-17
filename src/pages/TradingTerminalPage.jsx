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
  Layers
} from 'lucide-react';

export const TradingTerminalPage = () => {
  const { 
    accountMode, 
    currentBalance, 
    resetDemoBalance, 
    refreshWallet,
    selectedMarket 
  } = useTrading();

  const [showAssetSelectorMobile, setShowAssetSelectorMobile] = useState(false);

  // Binance Pay Quick Deposit Modal States
  const [isBinanceModalOpen, setIsBinanceModalOpen] = useState(false);
  const [depositAmountKES, setDepositAmountKES] = useState('5000');
  const [binanceData, setBinanceData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [depositError, setDepositError] = useState('');
  const [copied, setCopied] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  // Sync wallet & margin state from backend when entering terminal or changing mode
  useEffect(() => {
    if (refreshWallet) {
      refreshWallet();
    }
  }, [accountMode]);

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

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] p-2 sm:p-4 gap-3 bg-[#070a12] overflow-hidden">
      
      {/* Top terminal bar: Mode status + Quick indicators */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#0d1320] border border-slate-800/80 rounded-lg text-xs shrink-0">
        <div className="flex items-center gap-3">
          {/* Mobile/Tablet Asset Drawer Trigger */}
          <button
            type="button"
            onClick={() => setShowAssetSelectorMobile(!showAssetSelectorMobile)}
            className="xl:hidden flex items-center gap-1.5 px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 text-white font-semibold rounded-md border border-slate-700 text-[11px]"
          >
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>{selectedMarket?.symbol || 'Markets'}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          <div className="flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                accountMode === 'demo' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'
              }`}
            />
            <span className="font-bold text-white uppercase text-[11px] tracking-wide">
              {accountMode === 'demo' ? 'DEMO ACCOUNT (VIRTUAL FUNDS)' : 'REAL LIVE TRADING ACCOUNT'}
            </span>
          </div>

          <span className="text-slate-600 hidden sm:inline">|</span>
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-slate-400">
            <span>Free Margin:</span>
            <span className="text-white font-semibold">{formatKES(currentBalance.freeMargin)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {accountMode === 'demo' ? (
            <button
              onClick={resetDemoBalance}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-md transition-colors"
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
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-md transition-colors shadow-sm"
            >
              <PlusCircle className="w-3 h-3" />
              <span>Binance Pay Deposit</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Market Selector Overlay */}
      {showAssetSelectorMobile && (
        <div className="xl:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Select Instrument</span>
            <button
              onClick={() => setShowAssetSelectorMobile(false)}
              className="p-1.5 bg-slate-800 rounded-lg text-slate-300 hover:text-white"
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

        {/* Right: Trade Execution Panel (3 cols on xl, 4 on lg) */}
        <div className="col-span-1 lg:col-span-4 xl:col-span-3 h-full overflow-y-auto">
          <TradePanel />
        </div>
      </div>

      {/* Bottom: Open Positions & Settlement History Table */}
      <div className="h-48 sm:h-56 shrink-0 overflow-hidden">
        <PositionsTable />
      </div>

      {/* Binance Pay Quick Deposit Modal */}
      {isBinanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#101726] border border-slate-700/80 rounded-2xl shadow-2xl p-6 text-slate-100 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-bold">
                  ₿
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Binance Pay Quick Deposit</h3>
                  <p className="text-[11px] text-slate-400">Top up live trading margin via USDT</p>
                </div>
              </div>
              <button 
                onClick={() => setIsBinanceModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {depositError && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{depositError}</span>
              </div>
            )}

            {!binanceData ? (
              <form onSubmit={handleGenerateBinanceDeposit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Deposit Amount (KSh)
                  </label>
                  <input
                    type="number"
                    min="500"
                    step="100"
                    required
                    value={depositAmountKES}
                    onChange={(e) => setDepositAmountKES(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Converted automatically to USDT at live exchange rates.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  {isGenerating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isGenerating ? 'Generating Deposit Details...' : 'Proceed with Binance Pay'}</span>
                </button>
              </form>
            ) : (
              <div className="space-y-4 text-center">
                <div className="p-4 bg-[#080c14] border border-slate-800 rounded-xl space-y-3">
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Reference ID:</span>
                    <span className="text-slate-200">{binanceData.reference}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Amount in KSh:</span>
                    <span className="text-white font-bold">{formatKES(binanceData.amount_kes)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Equivalent USDT:</span>
                    <span className="text-amber-400 font-bold">{binanceData.usdt_amount} USDT</span>
                  </div>

                  <div className="py-2 border-t border-b border-slate-800/60">
                    <p className="text-[11px] text-slate-400 mb-2">
                      Send USDT ({binanceData.network || 'TRC20 / BEP20'}) to address:
                    </p>
                    <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span className="text-[11px] font-mono text-white truncate">{binanceData.wallet_address}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(binanceData.wallet_address)}
                        className="p-1 text-slate-400 hover:text-white shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {copied && <span className="text-[10px] text-emerald-400 mt-1 block">Copied to clipboard!</span>}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmBinancePayment}
                  disabled={verifyingPayment}
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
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