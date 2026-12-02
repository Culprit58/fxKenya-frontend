import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import { Watchlist } from '../components/dashboard/Watchlist';
import {
  Gift,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:5000/api/v1';

export const DashboardPage = ({ onNavigate }) => {
  const { currentBalance, accountMode, refreshWallet } = useTrading();
  const { user, token } = useAuth();

  const [liveData, setLiveData] = useState({
    availableBalance: null,
    equity: null,
    todayPnL: null,
    marginUsed: null,
    marginLevelPercent: null,
    totalDeposited: null,
    totalWithdrawn: null,
    referralBalanceKES: null,
    bonusBalanceKES: null,
    verifiedReferralsCount: null,
  });
  const [lockNotice, setLockNotice] = useState('');

  const isDemo = accountMode === 'demo';
  const isPhoneVerified = Boolean(user?.phone_verified || user?.phoneVerified);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour >= 18 ? 'Good evening' : 'Good morning';
  }, []);

  const guardedNavigate = useCallback(
    (destination) => {
      if (!isPhoneVerified && destination !== 'verification') {
        setLockNotice(
          'Complete the one-time KSh 100 training fee first to unlock in-web training and task navigation.'
        );
        return;
      }
      setLockNotice('');
      if (typeof onNavigate === 'function') {
        onNavigate(destination);
      }
    },
    [isPhoneVerified, onNavigate]
  );

  const fetchRealDashboardData = useCallback(async () => {
    const authToken =
      token ||
      localStorage.getItem('fxke_token') ||
      sessionStorage.getItem('fxke_token') ||
      localStorage.getItem('fx_kenya_token') ||
      localStorage.getItem('token');
    if (!authToken) return;

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    };

    try {
      const [walletRes, depositsRes, withdrawalsRes, tradesRes, referralRes] =
        await Promise.allSettled([
          fetch(`${API_BASE_URL}/wallet?mode=${accountMode}`, { headers }),
          fetch(`${API_BASE_URL}/deposits/history`, { headers }),
          fetch(`${API_BASE_URL}/withdrawals/history`, { headers }),
          fetch(`${API_BASE_URL}/trading/history?mode=${accountMode}`, { headers }),
          fetch(`${API_BASE_URL}/referrals/summary`, { headers }),
        ]);

      const updates = {};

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
          updates.marginLevelPercent =
            wallet.marginLevelPercent ?? wallet.margin_level ?? 100;
          if (wallet.totalDeposited !== undefined || wallet.total_deposited !== undefined) {
            updates.totalDeposited = Number(
              wallet.totalDeposited ?? wallet.total_deposited ?? 0
            );
          }
          if (wallet.totalWithdrawn !== undefined || wallet.total_withdrawn !== undefined) {
            updates.totalWithdrawn = Number(
              wallet.totalWithdrawn ?? wallet.total_withdrawn ?? 0
            );
          }
        }
      }

      if (!isDemo && depositsRes.status === 'fulfilled' && depositsRes.value.ok) {
        const dData = await depositsRes.value.json();
        const list = dData.deposits || dData.data || (Array.isArray(dData) ? dData : []);
        const completedSum = list
          .filter((d) => String(d.status).toLowerCase() === 'completed')
          .reduce((sum, d) => sum + Number(d.amount || 0), 0);
        updates.totalDeposited = completedSum;
      }

      if (!isDemo && withdrawalsRes.status === 'fulfilled' && withdrawalsRes.value.ok) {
        const wdData = await withdrawalsRes.value.json();
        const list =
          wdData.withdrawals || wdData.data || (Array.isArray(wdData) ? wdData : []);
        const completedSum = list
          .filter((w) =>
            ['completed', 'paid', 'approved'].includes(String(w.status).toLowerCase())
          )
          .reduce((sum, w) => sum + Number(w.amount || 0), 0);
        updates.totalWithdrawn = completedSum;
      }

      if (tradesRes.status === 'fulfilled' && tradesRes.value.ok) {
        const tData = await tradesRes.value.json();
        const list =
          tData.trades || tData.history || tData.data || (Array.isArray(tData) ? tData : []);

        if (updates.todayPnL === undefined || updates.todayPnL === 0) {
          const startOfDay = new Date();
          startOfDay.setHours(0, 0, 0, 0);
          const todaySum = list
            .filter((t) => {
              const ts = t.closeTime || t.closed_at;
              if (!ts) return false;
              const dateObj =
                typeof ts === 'number' && ts < 1e12 ? new Date(ts * 1000) : new Date(ts);
              return dateObj >= startOfDay;
            })
            .reduce(
              (sum, t) => sum + Number(t.realizedPnL_KES ?? t.realized_pnl ?? 0),
              0
            );
          updates.todayPnL = todaySum;
        }
      }

      if (referralRes.status === 'fulfilled' && referralRes.value.ok) {
        const rData = await referralRes.value.json();
        if (rData?.success !== false) {
          updates.referralBalanceKES = Number(
            rData.referral_balance_kes ?? rData.referralBalanceKES ?? 0
          );
          updates.bonusBalanceKES = Number(
            rData.bonus_balance_kes ?? rData.bonusBalanceKES ?? 0
          );
          updates.verifiedReferralsCount = Number(
            rData.verified_referrals_count ?? rData.verifiedReferralsCount ?? 0
          );
        }
      }

      setLiveData((prev) => ({ ...prev, ...updates }));
    } catch (err) {
      console.error('Failed to sync live dashboard metrics:', err);
    }
  }, [accountMode, isDemo, token]);

  useEffect(() => {
    if (refreshWallet) {
      refreshWallet();
    }
    fetchRealDashboardData();
  }, [accountMode, fetchRealDashboardData, refreshWallet]);

  const metrics = useMemo(() => {
    const availableBalance =
      liveData.availableBalance ?? currentBalance.availableBalance ?? 0;
    const equity = liveData.equity ?? currentBalance.equity ?? availableBalance;
    const todayPnL = liveData.todayPnL ?? currentBalance.todayPnL ?? 0;

    return {
      availableBalance,
      equity,
      todayPnL,
    };
  }, [liveData, currentBalance]);

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 transition-colors duration-200">
      {user && !isPhoneVerified && (
        <div className="p-4 sm:p-5 bg-white dark:bg-[#141416] border-2 border-[#f9572a] rounded-2xl shadow-lg shadow-[#f9572a]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#f9572a] text-white text-[11px] font-extrabold uppercase tracking-wider">
              <Gift className="w-3.5 h-3.5" />
              <span>Training Fee • KSh 100</span>
            </div>
            <div className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-[#121214] dark:text-white">
              <ShieldCheck className="w-5 h-5 text-[#f9572a] shrink-0" />
              <span>Native Language AI Contributor Certification</span>
            </div>
            <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-300">
              Pay a one-time training fee of KSh 100 via M-Pesa to unlock your online training modules. Complete the training and qualification assessment to become eligible for available native-language AI data tasks.
            </p>
            {lockNotice && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{lockNotice}</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => guardedNavigate('verification')}
            className="px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold bg-[#f9572a] hover:bg-[#e0461b] text-white shadow-lg shadow-[#f9572a]/25 shrink-0 transition-all flex items-center justify-center gap-2"
          >
            <Gift className="w-4 h-4" />
            <span>Unlock Training – KSh 100</span>
          </button>
        </div>
      )}

      <div
        className={`space-y-4 sm:space-y-6 transition-opacity duration-200 ${
          user && !isPhoneVerified ? 'opacity-60 select-none' : ''
        }`}
      >
        <div className="flex flex-col gap-3.5 p-4 sm:p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-2xl font-extrabold text-[#121214] dark:text-white truncate">
                  {greeting}, {user?.full_name || user?.fullName || 'Contributor'}
                </h1>
                <span
                  className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full border ${
                    isDemo
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {isDemo ? 'Practice Mode' : 'Active Contributor'}
                </span>
              </div>
              <p className="text-xs font-mono font-bold text-[#f9572a]">
                Total Balance: {formatKES(metrics.equity)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl">
            <span className="text-[11px] text-[#6e6e73] dark:text-slate-400">
              Available Earnings
            </span>
            <div className="text-base sm:text-lg font-mono font-bold text-[#121214] dark:text-white mt-0.5">
              {formatKES(metrics.availableBalance)}
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl">
            <span className="text-[11px] text-[#6e6e73] dark:text-slate-400">
              Today&apos;s Earnings
            </span>
            <div
              className={`text-base sm:text-lg font-mono font-bold mt-0.5 ${
                metrics.todayPnL >= 0 ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {metrics.todayPnL >= 0 ? '+' : ''}
              {formatKES(metrics.todayPnL)}
            </div>
          </div>
        </div>

        {user && isPhoneVerified && (
          <div className="p-4 bg-white dark:bg-[#141416] border border-emerald-500/25 rounded-2xl flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-500">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Training Unlocked</span>
              </div>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400">
                Complete your in-web modules to access live native-language tasks.
              </p>
            </div>
          </div>
        )}

        <div className={!isPhoneVerified ? 'pointer-events-none' : ''}>
          <Watchlist onNavigate={guardedNavigate} />
        </div>
      </div>
    </div>
  );
};
