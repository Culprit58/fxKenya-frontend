import React, { useState } from 'react';
import { useTrading } from '../../context/TradingContext';
import { formatKES, formatQuotePrice } from '../../data/markets';
import { 
  Layers, 
  History, 
  ArrowUp, 
  ArrowDown, 
  X, 
  Clock, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

export const PositionsTable = () => {
  const { openPositions, tradeHistory, closePosition, accountMode } = useTrading();
  const [activeTab, setActiveTab] = useState('open');

  const filteredOpen = openPositions.filter(p => p.accountId === accountMode);
  const filteredHistory = tradeHistory.filter(p => p.accountId === accountMode);

  return (
    <div className="flex flex-col bg-[#0b0f19] border border-slate-800/80 rounded-xl overflow-hidden shadow-lg text-slate-100">
      
      {/* Header Tabs */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800/80 bg-[#0d1320]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('open')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'open'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Open Positions</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-white/20">
              {filteredOpen.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'history'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Settled History</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-slate-800 text-slate-300">
              {filteredHistory.length}
            </span>
          </button>
        </div>

        <div className="text-[11px] font-mono text-slate-400 hidden sm:block">
          Account: <span className="text-white uppercase font-bold">{accountMode}</span> (KSh)
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto min-h-[160px]">
        {activeTab === 'open' ? (
          filteredOpen.length === 0 ? (
            <div className="py-10 text-center text-slate-500 text-xs">
              <Layers className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              <p>No open positions in your {accountMode.toUpperCase()} account.</p>
              <p className="text-[11px] text-slate-600 mt-1">
                Select an instrument and execute a Buy/Sell or Rise/Fall contract to start trading.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#090d16] text-slate-400 border-b border-slate-800/80 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Instrument</th>
                  <th className="py-2.5 px-4 font-semibold">Type</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Stake (KSh)</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Entry Price</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Current Price</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Target / Expiry</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Live P/L (KSh)</th>
                  <th className="py-2.5 px-4 font-semibold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredOpen.map(pos => {
                  const isPositive = pos.unrealizedPnL_KES >= 0;
                  const isRiseFall = pos.contractType === 'rise_fall';

                  // Calculate remaining seconds if Rise/Fall
                  const remainingSecs = pos.expiryTime
                    ? Math.max(0, Math.ceil((pos.expiryTime - Date.now()) / 1000))
                    : 0;

                  return (
                    <tr key={pos.id} className="hover:bg-slate-800/30 transition-colors">
                      {/* Instrument */}
                      <td className="py-2.5 px-4 font-bold text-white font-sans">
                        <div className="flex items-center gap-1.5">
                          <span>{pos.symbol}</span>
                          {isRiseFall && (
                            <span className="text-[10px] text-blue-400 font-mono">
                              ({pos.riseFallDirection?.toUpperCase()})
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Type */}
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                            pos.orderType === 'buy' ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {pos.orderType === 'buy' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                          {pos.contractType === 'rise_fall' 
                            ? (pos.riseFallDirection === 'rise' ? 'RISE' : 'FALL') 
                            : (pos.orderType === 'buy' ? 'BUY' : 'SELL')}
                        </span>
                      </td>

                      {/* Stake */}
                      <td className="py-2.5 px-4 text-right text-slate-200 tabular-nums">
                        {formatKES(pos.stakeKES)}
                      </td>

                      {/* Entry Price */}
                      <td className="py-2.5 px-4 text-right text-slate-300 tabular-nums">
                        {formatQuotePrice(pos.entryPrice, 4)}
                      </td>

                      {/* Current Price */}
                      <td className="py-2.5 px-4 text-right text-white font-semibold tabular-nums">
                        {formatQuotePrice(pos.currentPrice, 4)}
                      </td>

                      {/* Target / Expiry */}
                      <td className="py-2.5 px-4 text-right text-slate-400">
                        {isRiseFall ? (
                          <span className="text-amber-400 font-bold flex items-center justify-end gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{remainingSecs}s</span>
                          </span>
                        ) : (
                          <span>
                            {pos.takeProfit ? `TP: ${pos.takeProfit}` : '-'} / {pos.stopLoss ? `SL: ${pos.stopLoss}` : '-'}
                          </span>
                        )}
                      </td>

                      {/* Live PnL */}
                      <td
                        className={`py-2.5 px-4 text-right font-bold tabular-nums text-sm ${
                          isPositive ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {isPositive ? '+' : ''}{formatKES(pos.unrealizedPnL_KES)}
                      </td>

                      {/* Close Action */}
                      <td className="py-2.5 px-4 text-center">
                        <button
                          onClick={() => closePosition(pos.id, 'manual')}
                          className="px-2.5 py-1 text-[11px] font-sans font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-red-600/80 rounded transition-colors"
                        >
                          Close
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : (
          filteredHistory.length === 0 ? (
            <div className="py-10 text-center text-slate-500 text-xs">
              <History className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              <p>No settled trades yet in this session.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#090d16] text-slate-400 border-b border-slate-800/80 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Instrument</th>
                  <th className="py-2.5 px-4 font-semibold">Type</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Stake (KSh)</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Entry / Exit</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Realized P/L</th>
                  <th className="py-2.5 px-4 font-semibold">Exit Reason</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Settled Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredHistory.map(pos => {
                  const pnl = pos.realizedPnL_KES || 0;
                  const isPositive = pnl >= 0;

                  return (
                    <tr key={pos.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-2.5 px-4 font-bold text-white font-sans">
                        {pos.symbol}
                      </td>

                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                            pos.orderType === 'buy' ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {pos.orderType === 'buy' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                          {pos.contractType === 'rise_fall'
                            ? (pos.riseFallDirection === 'rise' ? 'RISE' : 'FALL')
                            : (pos.orderType === 'buy' ? 'BUY' : 'SELL')}
                        </span>
                      </td>

                      <td className="py-2.5 px-4 text-right text-slate-300 tabular-nums">
                        {formatKES(pos.stakeKES)}
                      </td>

                      <td className="py-2.5 px-4 text-right text-slate-400 tabular-nums">
                        {formatQuotePrice(pos.entryPrice, 2)} → {formatQuotePrice(pos.currentPrice, 2)}
                      </td>

                      <td
                        className={`py-2.5 px-4 text-right font-bold tabular-nums ${
                          isPositive ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {isPositive ? '+' : ''}{formatKES(pnl)}
                      </td>

                      <td className="py-2.5 px-4 text-slate-400 capitalize">
                        {pos.closeReason?.replace('_', ' ') || 'Manual'}
                      </td>

                      <td className="py-2.5 px-4 text-right text-slate-500 text-[11px]">
                        {pos.closeTime ? new Date(pos.closeTime).toLocaleTimeString() : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        )}
      </div>
    </div>
  );
};