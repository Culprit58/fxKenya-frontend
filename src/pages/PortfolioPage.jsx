import React, { useState, useMemo } from 'react';
import { useTrading } from '../context/TradingContext';
import { formatKES, formatQuotePrice } from '../data/markets';
import {
  TrendingUp,
  TrendingDown,
  Layers,
  History,
  Loader2,
  Briefcase,
} from 'lucide-react';

export const PortfolioPage = () => {
  const {
    currentBalance,
    openPositions = [],
    tradeHistory = [],
    accountMode = 'demo',
    loading = false,
    isLoading = false,
  } = useTrading();

  const [filterMarket, setFilterMarket] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const isBusy = Boolean(loading || isLoading);

  const history = useMemo(
    () =>
      tradeHistory.filter(
        (t) => !t.accountId || t.accountId === accountMode
      ),
    [tradeHistory, accountMode]
  );

  const open = useMemo(
    () =>
      openPositions.filter(
        (p) => !p.accountId || p.accountId === accountMode
      ),
    [openPositions, accountMode]
  );

  const instrumentOptions = useMemo(() => {
    const map = new Map();
    [...open, ...history].forEach((t) => {
      if (t.instrumentId) {
        map.set(t.instrumentId, t.symbol || t.instrumentId);
      }
    });
    return Array.from(map.entries());
  }, [open, history]);

  // Stats calculation
  const totalTrades = history.length;
  const winningTrades = history.filter((t) => Number(t.realizedPnL_KES ?? t.pnlKES ?? 0) > 0).length;
  const losingTrades = history.filter((t) => Number(t.realizedPnL_KES ?? t.pnlKES ?? 0) < 0).length;
  const winRate = totalTrades > 0 ? ((winningTrades / totalTrades) * 100).toFixed(1) : '0.0';

  const totalRealizedPnL = history.reduce(
    (acc, curr) => acc + Number(curr.realizedPnL_KES ?? curr.pnlKES ?? 0),
    0
  );
  const totalUnrealizedPnL = open.reduce(
    (acc, curr) => acc + Number(curr.unrealizedPnL_KES ?? curr.pnlKES ?? 0),
    0
  );
  const totalExposureKES = open.reduce(
    (acc, curr) => acc + Number(curr.stakeKES ?? curr.amountKES ?? 0),
    0
  );

  const equityValue = Number(
    currentBalance?.equity ?? currentBalance?.balance ?? 0
  );

  // Filtered history list
  const filteredHistory = useMemo(
    () =>
      history.filter((t) => {
        if (filterMarket !== 'all' && t.instrumentId !== filterMarket) return false;
        if (filterType !== 'all' && t.contractType !== filterType) return false;
        return true;
      }),
    [history, filterMarket, filterType]
  );

  if (isBusy && history.length === 0 && open.length === 0) {
    return (
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Portfolio & Performance Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Loading your {String(accountMode).toUpperCase()} positions, realized returns, and trading history...
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#141416] border border-slate-800 text-xs text-slate-300">
            <Loader2 className="w-4 h-4 animate-spin text-[#f9572a]" />
            <span>Syncing Portfolio...</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-2 animate-pulse"
            >
              <div className="h-3 w-20 bg-slate-800 rounded" />
              <div className="h-5 w-24 bg-slate-800 rounded" />
              <div className="h-2.5 w-16 bg-slate-800/70 rounded" />
            </div>
          ))}
        </div>

        <div className="p-8 bg-[#141416] border border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-[#f9572a]" />
          <span>Fetching trade execution history...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Portfolio & Performance Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Track realized returns, active position exposure, and statistical win rates in KSh.
          </p>
        </div>

        {isBusy && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#141416] border border-slate-800 text-xs text-slate-300 self-start sm:self-auto">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#f9572a]" />
            <span>Updating...</span>
          </div>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Portfolio Value</span>
          <div className="text-base sm:text-lg font-mono font-bold text-white tabular-nums">
            {formatKES(equityValue)}
          </div>
          <p className="text-[10px] text-slate-500 font-mono">
            {String(accountMode).toUpperCase()} Net Worth
          </p>
        </div>

        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Realized P/L</span>
          <div
            className={`text-base sm:text-lg font-mono font-bold tabular-nums ${
              totalRealizedPnL >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {totalRealizedPnL >= 0 ? '+' : ''}
            {formatKES(totalRealizedPnL)}
          </div>
          <p className="text-[10px] text-slate-500 font-mono">All settled trades</p>
        </div>

        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Unrealized P/L</span>
          <div
            className={`text-base sm:text-lg font-mono font-bold tabular-nums ${
              totalUnrealizedPnL >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {totalUnrealizedPnL >= 0 ? '+' : ''}
            {formatKES(totalUnrealizedPnL)}
          </div>
          <p className="text-[10px] text-slate-500 font-mono">
            Exposure: {formatKES(totalExposureKES)}
          </p>
        </div>

        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Overall Win Rate</span>
          <div className="text-base sm:text-lg font-mono font-bold text-blue-400 tabular-nums">
            {winRate}%
          </div>
          <p className="text-[10px] text-slate-500 font-mono">
            {winningTrades}W / {losingTrades}L ({totalTrades} trades)
          </p>
        </div>

        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Winning Trades</span>
          <div className="text-base sm:text-lg font-mono font-bold text-emerald-400 tabular-nums">
            {winningTrades}
          </div>
          <p className="text-[10px] text-slate-500 font-mono">Profitable executions</p>
        </div>

        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Losing Trades</span>
          <div className="text-base sm:text-lg font-mono font-bold text-red-400 tabular-nums">
            {losingTrades}
          </div>
          <p className="text-[10px] text-slate-500 font-mono">Risk contained</p>
        </div>
      </div>

      {/* Open Positions Summary */}
      <div className="p-5 bg-[#141416] border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#f9572a]" />
            <h3 className="text-sm font-bold text-white">
              Active Positions ({open.length})
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Total Active Stake: {formatKES(totalExposureKES)}
          </span>
        </div>

        {open.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
            No open positions in {String(accountMode).toUpperCase()} mode.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#090d16] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
                <tr>
                  <th className="py-2.5 px-4">Instrument</th>
                  <th className="py-2.5 px-4">Contract</th>
                  <th className="py-2.5 px-4 text-right">Stake (KSh)</th>
                  <th className="py-2.5 px-4 text-right">Entry Price</th>
                  <th className="py-2.5 px-4 text-right">Mark Price</th>
                  <th className="py-2.5 px-4 text-right">Unrealized P/L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {open.map((pos, idx) => {
                  const uPnl = Number(pos.unrealizedPnL_KES ?? pos.pnlKES ?? 0);
                  const isPos = uPnl >= 0;
                  return (
                    <tr key={pos.id || idx} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-4 font-bold text-white font-sans">
                        {pos.symbol || pos.instrumentId || 'PAIR'}
                      </td>
                      <td className="py-2.5 px-4 uppercase text-slate-300 text-[11px]">
                        {pos.contractType === 'rise_fall'
                          ? `Rise/Fall (${pos.riseFallDirection || 'up'})`
                          : `CFD ${pos.orderType || 'buy'}`}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-200">
                        {formatKES(Number(pos.stakeKES ?? pos.amountKES ?? 0))}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-400">
                        {formatQuotePrice(Number(pos.entryPrice ?? 0), 2)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-300">
                        {formatQuotePrice(Number(pos.currentPrice ?? pos.entryPrice ?? 0), 2)}
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-bold ${
                          isPos ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        <span className="inline-flex items-center justify-end gap-1">
                          {isPos ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          {isPos ? '+' : ''}
                          {formatKES(uPnl)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Trade History Filter & Table */}
      <div className="p-5 bg-[#141416] border border-slate-800 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">
              Execution Journal & Audit Log ({filteredHistory.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterMarket}
              onChange={(e) => setFilterMarket(e.target.value)}
              className="px-2.5 py-1 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-slate-300"
            >
              <option value="all">All Instruments</option>
              {instrumentOptions.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-2.5 py-1 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-slate-300"
            >
              <option value="all">All Types (CFD & Rise/Fall)</option>
              <option value="cfd">CFD Orders Only</option>
              <option value="rise_fall">Rise/Fall Contracts</option>
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
            <Layers className="w-6 h-6 text-slate-600" />
            <span>
              No trade history records match your filters in{' '}
              {String(accountMode).toUpperCase()} mode.
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#090d16] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
                <tr>
                  <th className="py-2.5 px-4">Trade ID</th>
                  <th className="py-2.5 px-4">Instrument</th>
                  <th className="py-2.5 px-4">Contract</th>
                  <th className="py-2.5 px-4 text-right">Stake (KSh)</th>
                  <th className="py-2.5 px-4 text-right">Entry Price</th>
                  <th className="py-2.5 px-4 text-right">Exit Price</th>
                  <th className="py-2.5 px-4 text-right">Realized P/L</th>
                  <th className="py-2.5 px-4">Reason</th>
                  <th className="py-2.5 px-4 text-right">Settled Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredHistory.map((item, idx) => {
                  const pnl = Number(item.realizedPnL_KES ?? item.pnlKES ?? 0);
                  const isPositive = pnl >= 0;
                  const tradeId = String(item.id || `trade-${idx}`);

                  return (
                    <tr key={tradeId} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-4 text-slate-500 text-[10px]">
                        {tradeId.slice(0, 14)}...
                      </td>
                      <td className="py-2.5 px-4 font-bold text-white font-sans">
                        {item.symbol || item.instrumentId || 'PAIR'}
                      </td>
                      <td className="py-2.5 px-4 uppercase text-slate-300 text-[11px]">
                        {item.contractType === 'rise_fall'
                          ? `Rise/Fall (${item.riseFallDirection || 'up'})`
                          : `CFD ${item.orderType || 'buy'}`}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-200">
                        {formatKES(Number(item.stakeKES ?? item.amountKES ?? 0))}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-400">
                        {formatQuotePrice(Number(item.entryPrice ?? 0), 2)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-300">
                        {formatQuotePrice(Number(item.currentPrice ?? item.entryPrice ?? 0), 2)}
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-bold text-sm ${
                          isPositive ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {formatKES(pnl)}
                      </td>
                      <td className="py-2.5 px-4 capitalize text-slate-400">
                        {String(item.closeReason || 'settled').replace(/_/g, ' ')}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-500 text-[11px]">
                        {item.closeTime
                          ? new Date(item.closeTime).toLocaleString()
                          : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};