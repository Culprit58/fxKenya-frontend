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

  // Greeting based on time of day (18:00+ evening, else morning)
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour >= 18 ? 'Good evening' : 'Good morning';
  }, []);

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

  // Merge live API metrics with context fallback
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

  const handleManualRefresh = () => {
    if (refreshWallet) refreshWallet();
    fetchRealDashboardData();
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 transition-colors duration-200">
      
      {/* Top Welcome & Account Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#121214] dark:text-white">
              {greeting}, {user?.full_name || user?.fullName || 'Trader'}
            </h1>
            <span
              className={`text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-full border ${
                isDemo
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
              }`}
            >
              {isDemo ? 'Demo Mode' : 'Real Live Account'}
            </span>
          </div>
          <p className="text-xs font-mono font-bold text-[#f9572a]">
            Equity Balance: {formatKES(metrics.equity)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleManualRefresh}
            disabled={isLoading}
            title="Sync Live Balances"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#6e6e73] dark:text-slate-300 hover:text-[#121214] dark:hover:text-white bg-[#f0f0f2] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl transition-colors disabled:opacity-50 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#f9572a]' : ''}`} />
            <span className="hidden md:inline">Sync</span>
          </button>

          {isDemo ? (
            <button
              onClick={() => {
                resetDemoBalance();
                fetchRealDashboardData();
              }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-600 dark:text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500 border border-amber-500/30 rounded-xl transition-colors shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset KSh 1M</span>
            </button>
          ) : (
            <button
              onClick={() => onNavigate('deposits')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shadow-sm shadow-emerald-600/20"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Deposit</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('trade')}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#f9572a] hover:bg-[#e0461b] rounded-xl transition-colors shadow-sm shadow-[#f9572a]/25"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Launch Terminal</span>
          </button>
        </div>
      </div>

      {/* Real-Time Market Watchlist */}
      <Watchlist onNavigate={onNavigate} />

    </div>
  );
};