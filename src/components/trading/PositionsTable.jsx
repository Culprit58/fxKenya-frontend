import React, { useState } from 'react';
import { useTrading } from '../../context/TradingContext';
import { formatKES, formatQuotePrice } from '../../data/markets';
import { 
  Layers, 
  History, 
  ArrowUp, 
  ArrowDown, 
  Clock
} from 'lucide-react';

export const PositionsTable = () => {
  const { openPositions, tradeHistory, closePosition, accountMode } = useTrading();
  const [activeTab, setActiveTab] = useState('open');

  const filteredOpen = openPositions.filter(p => p.accountId === accountMode);
  const filteredHistory = tradeHistory.filter(p => p.accountId === accountMode);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl overflow-hidden shadow-sm text-[#121214] dark:text-slate-100 transition-colors duration-200">
      
      {/* Header Tabs */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#e5e5e8] dark:border-[#242428] bg-[#f6f6f7] dark:bg-[#0b0b0c] shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('open')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
              activeTab === 'open'
                ? 'bg-[#f9572a] text-white shadow-sm shadow-[#f9572a]/20'
                : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white hover:bg-[#e5e5e8]/50 dark:hover:bg-[#1c1c1f]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Open Positions</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
              activeTab === 'open'
                ? 'bg-white/20 text-white'
                : 'bg-[#e5e5e8] dark:bg-[#1c1c1f] text-[#121214] dark:text-slate-300'
            }`}>
              {filteredOpen.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
              activeTab === 'history'
                ? 'bg-[#f9572a] text-white shadow-sm shadow-[#f9572a]/20'
                : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white hover:bg-[#e5e5e8]/50 dark:hover:bg-[#1c1c1f]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Settled History</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
              activeTab === 'history'
                ? 'bg-white/20 text-white'
                : 'bg-[#e5e5e8] dark:bg-[#1c1c1f] text-[#121214] dark:text-slate-300'
            }`}>
              {filteredHistory.length}
            </span>
          </button>
        </div>

        <div className="text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93] hidden sm:block">
          Account: <span className="text-[#121214] dark:text-white uppercase font-bold">{accountMode}</span> (KSh)
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto min-h-[160px]">
        {activeTab === 'open' ? (
          filteredOpen.length === 0 ? (
            <div className="py-10 text-center text-[#6e6e73] dark:text-[#8e8e93] text-xs">
              <Layers className="w-8 h-8 mx-auto mb-2 text-slate-400 dark:text-slate-600" />
              <p className="font-medium text-[#121214] dark:text-slate-300">
                No open positions in your {accountMode.toUpperCase()} account.
              </p>
              <p className="text-[11px] mt-1">
                Select an instrument and execute a Buy/Sell or Rise/Fall contract to start trading.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] border-b border-[#e5e5e8] dark:border-[#242428] uppercase text-[10px] tracking-wider sticky top-0">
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
              <tbody className="divide-y divide-[#e5e5e8] dark:divide-[#242428]">
                {filteredOpen.map(pos => {
                  const isPositive = pos.unrealizedPnL_KES >= 0;
                  const isRiseFall = pos.contractType === 'rise_fall';

                  const remainingSecs = pos.expiryTime
                    ? Math.max(0, Math.ceil((pos.expiryTime - Date.now()) / 1000))
                    : 0;

                  return (
                    <tr key={pos.id} className="hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f] transition-colors">
                      {/* Instrument */}
                      <td className="py-2.5 px-4 font-bold text-[#121214] dark:text-white font-sans">
                        <div className="flex items-center gap-1.5">
                          <span>{pos.symbol}</span>
                          {isRiseFall && (
                            <span className="text-[10px] text-[#f9572a] font-mono">
                              ({pos.riseFallDirection?.toUpperCase()})
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Type */}
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                            pos.orderType === 'buy'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {pos.orderType === 'buy' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                          {pos.sideLabel
                            ? pos.sideLabel.toUpperCase()
                            : pos.contractType === 'rise_fall'
                            ? (pos.riseFallDirection === 'rise' ? 'RISE' : 'FALL')
                            : (pos.orderType === 'buy' ? 'BUY' : 'SELL')}
                        </span>
                      </td>

                      {/* Stake */}
                      <td className="py-2.5 px-4 text-right text-[#121214] dark:text-slate-200 tabular-nums">
                        {formatKES(pos.stakeKES)}
                      </td>

                      {/* Entry Price */}
                      <td className="py-2.5 px-4 text-right text-[#6e6e73] dark:text-slate-300 tabular-nums">
                        {formatQuotePrice(pos.entryPrice, 4)}
                      </td>

                      {/* Current Price */}
                      <td className="py-2.5 px-4 text-right text-[#121214] dark:text-white font-semibold tabular-nums">
                        {formatQuotePrice(pos.currentPrice, 4)}
                      </td>

                      {/* Target / Expiry */}
                      <td className="py-2.5 px-4 text-right text-[#6e6e73] dark:text-[#8e8e93]">
                        {pos.expiryTime ? (
                          <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center justify-end gap-1">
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
                          isPositive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isPositive ? '+' : ''}{formatKES(pos.unrealizedPnL_KES)}
                      </td>

                      {/* Close Action */}
                      <td className="py-2.5 px-4 text-center">
                        <button
                          onClick={() => closePosition(pos.id, 'manual')}
                          className="px-3 py-1 text-[11px] font-sans font-semibold text-[#121214] dark:text-slate-300 hover:text-white bg-[#f0f0f2] dark:bg-[#1c1c1f] hover:bg-rose-600 dark:hover:bg-rose-600 border border-[#e5e5e8] dark:border-[#242428] hover:border-transparent rounded-lg transition-colors"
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
            <div className="py-10 text-center text-[#6e6e73] dark:text-[#8e8e93] text-xs">
              <History className="w-8 h-8 mx-auto mb-2 text-slate-400 dark:text-slate-600" />
              <p className="font-medium text-[#121214] dark:text-slate-300">No settled trades yet in this session.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] border-b border-[#e5e5e8] dark:border-[#242428] uppercase text-[10px] tracking-wider sticky top-0">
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
              <tbody className="divide-y divide-[#e5e5e8] dark:divide-[#242428]">
                {filteredHistory.map(pos => {
                  const pnl = pos.realizedPnL_KES || 0;
                  const isPositive = pnl >= 0;

                  return (
                    <tr key={pos.id} className="hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f] transition-colors">
                      <td className="py-2.5 px-4 font-bold text-[#121214] dark:text-white font-sans">
                        {pos.symbol}
                      </td>

                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                            pos.orderType === 'buy'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {pos.orderType === 'buy' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                          {pos.sideLabel
                            ? pos.sideLabel.toUpperCase()
                            : pos.contractType === 'rise_fall'
                            ? (pos.riseFallDirection === 'rise' ? 'RISE' : 'FALL')
                            : (pos.orderType === 'buy' ? 'BUY' : 'SELL')}
                        </span>
                      </td>

                      <td className="py-2.5 px-4 text-right text-[#121214] dark:text-slate-300 tabular-nums">
                        {formatKES(pos.stakeKES)}
                      </td>

                      <td className="py-2.5 px-4 text-right text-[#6e6e73] dark:text-slate-400 tabular-nums">
                        {formatQuotePrice(pos.entryPrice, 2)} → {formatQuotePrice(pos.currentPrice, 2)}
                      </td>

                      <td
                        className={`py-2.5 px-4 text-right font-bold tabular-nums ${
                          isPositive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isPositive ? '+' : ''}{formatKES(pnl)}
                      </td>

                      <td className="py-2.5 px-4 text-[#6e6e73] dark:text-slate-400 capitalize">
                        {pos.closeReason?.replace('_', ' ') || 'Manual'}
                      </td>

                      <td className="py-2.5 px-4 text-right text-[#6e6e73] dark:text-[#8e8e93] text-[11px]">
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