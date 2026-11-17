import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import { Watchlist } from '../components/dashboard/Watchlist';
import { 
  Wallet, 
  TrendingUp, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Layers, 
  ChevronRight, 
  PlusCircle, 
  RotateCcw,
  PieChart,
  History,
  RefreshCw
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api/v1';

export const DashboardPage = ({ onNavigate }) => {
  const { currentBalance, accountMode, resetDemoBalance, openPositions, tradeHistory, refreshWallet } = useTrading();
  const { user, token } = useAuth();

  const [liveData, setLiveData] = useState({
    availableBalance: null,
    equity: null,
    todayPnL: null,
    marginUsed: null,
    marginLevelPercent: null,
    totalDeposited: null,
    totalWithdrawn: null,
    openTrades: null,
    closedTrades: null,
  });
  const [isLoading, setIsLoading] = useState(false);

  const isDemo = accountMode === 'demo';

  // Fetch real wallet, deposit/withdrawal totals, and trade records directly from Flask API
  const fetchRealDashboardData = useCallback(async () => {
    const authToken = token || localStorage.getItem('fx_kenya_token') || localStorage.getItem('token');
    if (!authToken) return;

    setIsLoading(true);
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    };

    try {
      const [walletRes, depositsRes, withdrawalsRes, tradesRes, positionsRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/wallet?mode=${accountMode}`, { headers }),
        fetch(`${API_BASE_URL}/deposits/history`, { headers }),
        fetch(`${API_BASE_URL}/withdrawals/history`, { headers }),
        fetch(`${API_BASE_URL}/trading/history?mode=${accountMode}`, { headers }),
        fetch(`${API_BASE_URL}/trading/positions?mode=${accountMode}`, { headers }),
      ]);

      const updates = {};

      // 1. Live Wallet & Equity Metrics
      if (walletRes.status === 'fulfilled' && walletRes.value.ok) {
        const wData = await walletRes.value.json();
        const wallet = wData.wallet || wData.data || wData;
        if (wallet.balance !== undefined || wallet.availableBalance !== undefined) {
          const bal = Number(wallet.availableBalance ?? wallet.balance ?? 0);
          const unrealized = Number(wallet.unrealizedPnL ?? 0);
          updates.availableBalance = bal;
          updates.equity = Number(wallet.equity ?? bal + unrealized);
          updates.todayPnL = Number(wallet.todayPnL ?? wallet.today_pnl ?? 0);
          updates.marginUsed = Number(wallet.marginUsed ?? wallet.margin_used ?? 0);
          updates.marginLevelPercent = wallet.marginLevelPercent ?? wallet.margin_level ?? 100;
          if (wallet.totalDeposited !== undefined || wallet.total_deposited !== undefined) {
            updates.totalDeposited = Number(wallet.totalDeposited ?? wallet.total_deposited ?? 0);
          }
          if (wallet.totalWithdrawn !== undefined || wallet.total_withdrawn !== undefined) {
            updates.totalWithdrawn = Number(wallet.totalWithdrawn ?? wallet.total_withdrawn ?? 0);
          }
        }
      }

      // 2. Real Completed M-Pesa Deposits Sum
      if (!isDemo && depositsRes.status === 'fulfilled' && depositsRes.value.ok) {
        const dData = await depositsRes.value.json();
        const list = dData.deposits || dData.data || (Array.isArray(dData) ? dData : []);
        const completedSum = list
          .filter((d) => String(d.status).toLowerCase() === 'completed')
          .reduce((sum, d) => sum + Number(d.amount || 0), 0);
        updates.totalDeposited = completedSum;
      }

      // 3. Real Completed Withdrawals Sum
      if (!isDemo && withdrawalsRes.status === 'fulfilled' && withdrawalsRes.value.ok) {
        const wdData = await withdrawalsRes.value.json();
        const list = wdData.withdrawals || wdData.data || (Array.isArray(wdData) ? wdData : []);
        const completedSum = list
          .filter((w) => ['completed', 'paid', 'approved'].includes(String(w.status).toLowerCase()))
          .reduce((sum, w) => sum + Number(w.amount || 0), 0);
        updates.totalWithdrawn = completedSum;
      }

      // 4. Real Closed Trade History
      if (tradesRes.status === 'fulfilled' && tradesRes.value.ok) {
        const tData = await tradesRes.value.json();
        const list = tData.trades || tData.history || tData.data || (Array.isArray(tData) ? tData : []);
        updates.closedTrades = list;

        // Calculate intraday settled P/L if not returned directly by wallet endpoint
        if (updates.todayPnL === undefined || updates.todayPnL === 0) {
          const startOfDay = new Date();
          startOfDay.setHours(0, 0, 0, 0);
          const todaySum = list
            .filter((t) => {
              const ts = t.closeTime || t.closed_at;
              if (!ts) return false;
              const dateObj = typeof ts === 'number' && ts < 1e12 ? new Date(ts * 1000) : new Date(ts);
              return dateObj >= startOfDay;
            })
            .reduce((sum, t) => sum + Number(t.realizedPnL_KES ?? t.realized_pnl ?? 0), 0);
          updates.todayPnL = todaySum;
        }
      }

      // 5. Real Open Positions
      if (positionsRes.status === 'fulfilled' && positionsRes.value.ok) {
        const pData = await positionsRes.value.json();
        const list = pData.positions || pData.data || (Array.isArray(pData) ? pData : []);
        updates.openTrades = list;
      }

      setLiveData((prev) => ({ ...prev, ...updates }));
    } catch (err) {
      console.error('Failed to sync live dashboard metrics:', err);
    } finally {
      setIsLoading(false);
    }
  }, [accountMode, isDemo, token]);

  useEffect(() => {
    if (refreshWallet) {
      refreshWallet();
    }
    fetchRealDashboardData();
  }, [accountMode, fetchRealDashboardData]);

  // Merge live API metrics with context fallback so nothing breaks if an endpoint is still initializing
  const metrics = useMemo(() => {
    const availableBalance = liveData.availableBalance ?? currentBalance.availableBalance ?? 0;
    const equity = liveData.equity ?? currentBalance.equity ?? availableBalance;
    const todayPnL = liveData.todayPnL ?? currentBalance.todayPnL ?? 0;
    const marginUsed = liveData.marginUsed ?? currentBalance.marginUsed ?? 0;
    const marginLevelPercent = liveData.marginLevelPercent ?? currentBalance.marginLevelPercent ?? 100;
    const totalDeposited = isDemo
      ? (currentBalance.totalDeposited ?? 1000000)
      : (liveData.totalDeposited ?? currentBalance.totalDeposited ?? 0);
    const totalWithdrawn = isDemo
      ? (currentBalance.totalWithdrawn ?? 0)
      : (liveData.totalWithdrawn ?? currentBalance.totalWithdrawn ?? 0);

    return {
      availableBalance,
      equity,
      todayPnL,
      marginUsed,
      marginLevelPercent,
      totalDeposited,
      totalWithdrawn,
    };
  }, [liveData, currentBalance, isDemo]);

  const accountTrades = useMemo(() => {
    if (Array.isArray(liveData.closedTrades)) {
      return liveData.closedTrades;
    }
    return tradeHistory.filter((p) => p.accountId === accountMode);
  }, [liveData.closedTrades, tradeHistory, accountMode]);

  const openCount = useMemo(() => {
    if (Array.isArray(liveData.openTrades)) {
      return liveData.openTrades.length;
    }
    return openPositions.filter((p) => p.accountId === accountMode).length;
  }, [liveData.openTrades, openPositions, accountMode]);

  const recentTrades = accountTrades.slice(0, 5);

  // Build real equity trajectory points from closed trades
  const equityBars = useMemo(() => {
    const recentClosed = [...accountTrades].slice(0, 14).reverse();
    if (recentClosed.length === 0) return [];

    const startingBase = isDemo ? 1000000 : Math.max(metrics.totalDeposited || 1, 1);
    let runningEquity = startingBase;

    const points = recentClosed.map((trade) => {
      const pnl = Number(trade.realizedPnL_KES ?? trade.realized_pnl ?? 0);
      runningEquity += pnl;
      return Math.max(runningEquity, 0);
    });

    const maxVal = Math.max(...points, 1);
    const minVal = Math.min(...points, 0);
    const range = maxVal - minVal || 1;

    return points.map((val) => ({
      value: val,
      heightPercent: Math.max(15, Math.min(100, Math.round(((val - minVal) / range) * 80 + 15))),
    }));
  }, [accountTrades, isDemo, metrics.totalDeposited]);

  const handleManualRefresh = () => {
    if (refreshWallet) refreshWallet();
    fetchRealDashboardData();
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Top Welcome & Account Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#0e1422] border border-slate-800 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              Welcome back, {user?.full_name || user?.fullName || 'Trader'}
            </h1>
            <span
              className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full border ${
                isDemo
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              }`}
            >
              {isDemo ? 'Demo Mode' : 'Real Live Account'}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Universal account currency: <strong>Kenyan Shillings (KES / KSh)</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleManualRefresh}
            disabled={isLoading}
            title="Sync Live Balances"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-xl transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
            <span className="hidden md:inline">Sync</span>
          </button>

          {isDemo ? (
            <button
              onClick={() => {
                resetDemoBalance();
                fetchRealDashboardData();
              }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Virtual KSh 1M</span>
            </button>
          ) : (
            <button
              onClick={() => onNavigate('deposits')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shadow-md shadow-emerald-600/20"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Deposit via M-Pesa</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('trade')}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors shadow-md shadow-blue-600/20"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Launch Terminal</span>
          </button>
        </div>
      </div>

      {/* 6 Key Overview KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 bg-[#0b0f19] border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Available Balance</span>
            <Wallet className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-base sm:text-lg font-mono font-bold text-white tabular-nums">
            {formatKES(metrics.availableBalance)}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Unencumbered</div>
        </div>

        <div className="p-4 bg-[#0b0f19] border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Equity</span>
            <PieChart className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-base sm:text-lg font-mono font-bold text-emerald-400 tabular-nums">
            {formatKES(metrics.equity)}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Balance + Unrealized</div>
        </div>

        <div className="p-4 bg-[#0b0f19] border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Today's P/L</span>
            <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div
            className={`text-base sm:text-lg font-mono font-bold tabular-nums ${
              metrics.todayPnL >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {metrics.todayPnL >= 0 ? '+' : ''}{formatKES(metrics.todayPnL)}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Settled intraday</div>
        </div>

        <div className="p-4 bg-[#0b0f19] border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Open Trades</span>
            <Layers className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-base sm:text-lg font-mono font-bold text-white tabular-nums">
            {openCount} Position{openCount === 1 ? '' : 's'}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            Margin: {formatKES(metrics.marginUsed)}
          </div>
        </div>

        <div className="p-4 bg-[#0b0f19] border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Deposits</span>
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-base sm:text-lg font-mono font-bold text-slate-200 tabular-nums">
            {formatKES(metrics.totalDeposited)}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Via M-Pesa / PayHero</div>
        </div>

        <div className="p-4 bg-[#0b0f19] border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Withdrawals</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-base sm:text-lg font-mono font-bold text-slate-200 tabular-nums">
            {formatKES(metrics.totalWithdrawn)}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Processed payouts</div>
        </div>
      </div>

      {/* Live Account Equity Trajectory */}
      <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Account Equity Trajectory</h3>
            <p className="text-xs text-slate-400">Net equity progression across closed trades (KSh)</p>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400">
            Margin Level: {metrics.marginLevelPercent}%
          </span>
        </div>

        <div className="h-40 w-full bg-[#080c14] border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between text-[11px] font-mono text-slate-500">
            <span>Current Equity: {formatKES(metrics.equity)}</span>
            <span>Realized P/L: {formatKES(metrics.todayPnL)}</span>
          </div>

          {equityBars.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 font-mono">
              Execute and close trades to populate live equity history.
            </div>
          ) : (
            <div className="flex items-end h-24 gap-1.5 pt-4">
              {equityBars.map((bar, idx) => (
                <div
                  key={idx}
                  title={formatKES(bar.value)}
                  style={{ height: `${bar.heightPercent}%` }}
                  className="flex-1 bg-gradient-to-t from-blue-600/30 to-blue-500 rounded-t hover:bg-blue-400 transition-colors"
                />
              ))}
            </div>
          )}

          <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-800/60">
            <span>Earliest Trade</span>
            <span>Midpoint</span>
            <span>Latest (Live)</span>
          </div>
        </div>
      </div>

      {/* Real-Time Market Watchlist */}
      <Watchlist onNavigate={onNavigate} />

      {/* Recent Trading Activity */}
      <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Recent Trading Activity</h3>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <span>View Full History</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTrades.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500">
            No closed trades recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="text-[10px] uppercase text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="py-2 px-3">Instrument</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3 text-right">Stake (KSh)</th>
                  <th className="py-2 px-3 text-right">Realized P/L</th>
                  <th className="py-2 px-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {recentTrades.map((t, index) => {
                  const pnl = Number(t.realizedPnL_KES ?? t.realized_pnl ?? 0);
                  const stake = Number(t.stakeKES ?? t.stake_kes ?? t.amount ?? 0);
                  const closeTs = t.closeTime || t.closed_at;
                  const formattedTime = closeTs
                    ? new Date(typeof closeTs === 'number' && closeTs < 1e12 ? closeTs * 1000 : closeTs).toLocaleTimeString()
                    : '-';

                  return (
                    <tr key={t.id || index} className="hover:bg-slate-800/30">
                      <td className="py-2 px-3 text-white font-bold">{t.symbol}</td>
                      <td className="py-2 px-3 uppercase text-slate-300">
                        {t.contractType === 'rise_fall' ? t.riseFallDirection : (t.orderType || t.order_type || t.type)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-300">{formatKES(stake)}</td>
                      <td
                        className={`py-2 px-3 text-right font-bold ${
                          pnl >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {pnl >= 0 ? '+' : ''}{formatKES(pnl)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-500 text-[10px]">
                        {formattedTime}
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