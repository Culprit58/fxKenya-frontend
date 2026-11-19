import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { formatKES, formatQuotePrice } from '../data/markets';
import { 
  PieChart, 
  TrendingUp, 
  TrendingDown, 
  Award, 
  Layers, 
  History, 
  Filter,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export const PortfolioPage = () => {
  const { currentBalance, openPositions, tradeHistory, accountMode } = useTrading();

  const [filterMarket, setFilterMarket] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const history = tradeHistory.filter(t => t.accountId === accountMode);
  const open = openPositions.filter(p => p.accountId === accountMode);

  // Stats calculation
  const totalTrades = history.length;
  const winningTrades = history.filter(t => (t.realizedPnL_KES || 0) > 0).length;
  const losingTrades = history.filter(t => (t.realizedPnL_KES || 0) < 0).length;
  const winRate = totalTrades > 0 ? ((winningTrades / totalTrades) * 100).toFixed(1) : '0.0';

  const totalRealizedPnL = history.reduce((acc, curr) => acc + (curr.realizedPnL_KES || 0), 0);
  const totalUnrealizedPnL = open.reduce((acc, curr) => acc + curr.unrealizedPnL_KES, 0);

  // Filtered list
  const filteredHistory = history.filter(t => {
    if (filterMarket !== 'all' && t.instrumentId !== filterMarket) return false;
    if (filterType !== 'all' && t.contractType !== filterType) return false;
    return true;
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Portfolio & Performance Analytics
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Track realized returns, active position exposure, and statistical win rates in KSh.
        </p>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Portfolio Value</span>
          <div className="text-base sm:text-lg font-mono font-bold text-white tabular-nums">
            {formatKES(currentBalance.equity)}
          </div>
          <p className="text-[10px] text-slate-500 font-mono">Current Net Worth</p>
        </div>

        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Realized P/L</span>
          <div
            className={`text-base sm:text-lg font-mono font-bold tabular-nums ${
              totalRealizedPnL >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {totalRealizedPnL >= 0 ? '+' : ''}{formatKES(totalRealizedPnL)}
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
            {totalUnrealizedPnL >= 0 ? '+' : ''}{formatKES(totalUnrealizedPnL)}
          </div>
          <p className="text-[10px] text-slate-500 font-mono">From {open.length} open position(s)</p>
        </div>

        <div className="p-4 bg-[#141416] border border-slate-800 rounded-xl space-y-1">
          <span className="text-xs text-slate-400">Overall Win Rate</span>
          <div className="text-base sm:text-lg font-mono font-bold text-blue-400 tabular-nums">
            {winRate}%
          </div>
          <p className="text-[10px] text-slate-500 font-mono">Success probability</p>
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

      {/* Trade History Filter & Table */}
      <div className="p-5 bg-[#141416] border border-slate-800 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Execution Journal & Audit Log</h3>
          </div>

          <div className="flex items-center gap-2">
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
          <div className="py-12 text-center text-xs text-slate-500">
            No trade history records match your filters in {accountMode.toUpperCase()} mode.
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
                {filteredHistory.map((item) => {
                  const pnl = item.realizedPnL_KES || 0;
                  const isPositive = pnl >= 0;

                  return (
                    <tr key={item.id} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-4 text-slate-500 text-[10px]">{item.id.slice(0, 14)}...</td>
                      <td className="py-2.5 px-4 font-bold text-white font-sans">{item.symbol}</td>
                      <td className="py-2.5 px-4 uppercase text-slate-300 text-[11px]">
                        {item.contractType === 'rise_fall' ? `Rise/Fall (${item.riseFallDirection})` : `CFD ${item.orderType}`}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-200">{formatKES(item.stakeKES)}</td>
                      <td className="py-2.5 px-4 text-right text-slate-400">{formatQuotePrice(item.entryPrice, 2)}</td>
                      <td className="py-2.5 px-4 text-right text-slate-300">{formatQuotePrice(item.currentPrice, 2)}</td>
                      <td
                        className={`py-2.5 px-4 text-right font-bold text-sm ${
                          isPositive ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {isPositive ? '+' : ''}{formatKES(pnl)}
                      </td>
                      <td className="py-2.5 px-4 capitalize text-slate-400">{item.closeReason?.replace('_', ' ')}</td>
                      <td className="py-2.5 px-4 text-right text-slate-500 text-[11px]">
                        {item.closeTime ? new Date(item.closeTime).toLocaleString() : '-'}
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