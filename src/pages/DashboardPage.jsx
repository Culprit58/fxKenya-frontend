import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import { Watchlist } from '../components/dashboard/Watchlist';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Play,
  Star,
  TrendingUp,
  Trophy,
  Wallet,
  ShieldCheck,
  Users,
  Layers,
  Sparkles,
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

  // Real earnings/account mode by default unless explicitly set to 'demo'
  const effectiveMode = accountMode === 'demo' ? 'demo' : 'real';
  const isRealMode = effectiveMode === 'real';
  const isPhoneVerified = Boolean(user?.phone_verified || user?.phoneVerified);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour >= 18 ? 'Good evening' : 'Good morning';
  }, []);

  const firstName = useMemo(() => {
    const rawName = user?.full_name || user?.fullName || 'Contributor';
    return String(rawName).trim().split(/\s+/)[0] || 'Contributor';
  }, [user]);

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
          fetch(`${API_BASE_URL}/wallet?mode=${effectiveMode}`, { headers }),
          fetch(`${API_BASE_URL}/deposits/history?mode=${effectiveMode}`, { headers }),
          fetch(`${API_BASE_URL}/withdrawals/history?mode=${effectiveMode}`, { headers }),
          fetch(`${API_BASE_URL}/trading/history?mode=${effectiveMode}`, { headers }),
          fetch(`${API_BASE_URL}/referrals/summary?mode=${effectiveMode}`, { headers }),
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

      if (isRealMode && depositsRes.status === 'fulfilled' && depositsRes.value.ok) {
        const dData = await depositsRes.value.json();
        const list = dData.deposits || dData.data || (Array.isArray(dData) ? dData : []);
        const completedSum = list
          .filter((d) => String(d.status).toLowerCase() === 'completed')
          .reduce((sum, d) => sum + Number(d.amount || 0), 0);
        updates.totalDeposited = completedSum;
      }

      if (isRealMode && withdrawalsRes.status === 'fulfilled' && withdrawalsRes.value.ok) {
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
  }, [effectiveMode, isRealMode, token]);

  useEffect(() => {
    if (refreshWallet) {
      refreshWallet('real');
    }
    fetchRealDashboardData();
  }, [effectiveMode, fetchRealDashboardData, refreshWallet]);

  const metrics = useMemo(() => {
    const realWallet =
      currentBalance?.real || currentBalance?.live || currentBalance || {};

    const availableBalance =
      liveData.availableBalance ??
      (isRealMode
        ? realWallet.availableBalance ?? realWallet.balance ?? 0
        : currentBalance?.availableBalance ?? 0);

    const equity =
      liveData.equity ??
      (isRealMode
        ? realWallet.equity ?? availableBalance
        : currentBalance?.equity ?? availableBalance);

    const todayPnL =
      liveData.todayPnL ??
      (isRealMode ? realWallet.todayPnL ?? 0 : currentBalance?.todayPnL ?? 0);

    return {
      availableBalance,
      equity,
      todayPnL,
      totalDeposited: liveData.totalDeposited ?? 0,
      totalWithdrawn: liveData.totalWithdrawn ?? 0,
      referralBalanceKES: liveData.referralBalanceKES ?? 0,
      bonusBalanceKES: liveData.bonusBalanceKES ?? 0,
      verifiedReferralsCount: liveData.verifiedReferralsCount ?? 0,
    };
  }, [liveData, currentBalance, isRealMode]);

  const progressPercent = isPhoneVerified ? 100 : 0;
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (progressPercent / 100) * ringCircumference;

  return (
    <div className="min-h-full bg-[#F4F6FA] dark:bg-[#060911] text-[#0F172A] dark:text-white p-3 sm:p-6 transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Institutional Hero Banner Card (Image Removed) */}
        <div className="relative isolate overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-[#0D1322]/90 backdrop-blur-xl shadow-sm">
          <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-[#FACC15] to-emerald-500" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 sm:p-8">
            <div className="space-y-3.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 dark:bg-[#FACC15]/10 text-amber-800 dark:text-[#FACC15] border border-amber-500/25">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Contributor Command Center
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-[#121A2E] text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-800">
                  Balance:{' '}
                  <strong className="ml-1 font-extrabold text-slate-950 dark:text-white">
                    {formatKES(metrics.equity)}
                  </strong>
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                {greeting},{' '}
                <span className="text-amber-600 dark:text-[#FACC15]">
                  {firstName}!
                </span>
              </h1>

              <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                {isPhoneVerified
                  ? 'Your African language and data annotation credentials are active. Review your allocated queues, track daily earnings, and complete verified production batches.'
                  : 'Complete your training onboarding and verification step to unlock structured AI annotation modules and live task queues.'}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    guardedNavigate(isPhoneVerified ? 'trade' : 'verification')
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-sm shadow-sm transition-all cursor-pointer"
                >
                  <span>
                    {isPhoneVerified ? 'Open Workspace' : 'Continue Training'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    guardedNavigate(isPhoneVerified ? 'tasks' : 'verification')
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200/80 dark:bg-[#121A2E] dark:hover:bg-[#18223A] text-slate-800 dark:text-slate-100 font-bold text-sm border border-slate-200/90 dark:border-slate-800 transition-colors cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-amber-600 dark:text-[#FACC15]" />
                  <span>Browse Task Tracks</span>
                </button>
              </div>

              {lockNotice && (
                <div className="flex items-start gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs font-semibold text-rose-800 dark:text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <span>{lockNotice}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 w-full lg:w-72 shrink-0">
              <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50/90 dark:bg-[#121A2E]/90 border border-slate-200/90 dark:border-slate-800 p-4">
                <div className="w-11 h-11 rounded-2xl bg-[#FACC15] text-slate-950 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-[#FACC15]">
                    AfriLugha Standing
                  </p>
                  <p className="text-sm font-bold text-slate-950 dark:text-white truncate">
                    {isPhoneVerified
                      ? 'Certified Contributor'
                      : 'Contributor Onboarding'}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    {isPhoneVerified
                      ? 'Eligible for paid production queues'
                      : 'Verification required for full access'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50/90 dark:bg-[#121A2E]/90 border border-slate-200/90 dark:border-slate-800 px-4 py-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="font-semibold">Verified Referrals</span>
                </div>
                <span className="font-extrabold text-slate-950 dark:text-white tabular-nums">
                  {metrics.verifiedReferralsCount}
                </span>
              </div>
            </div>
          </div>

          {/* KPI / Status Row */}
          <div className="relative z-10 px-4 sm:px-6 pb-5">
            {!isPhoneVerified ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50/90 dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 p-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-amber-400/20 text-amber-700 dark:text-[#FACC15] flex items-center justify-center shrink-0">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Available Balance
                      </p>
                      <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {formatKES(metrics.availableBalance)}
                      </p>
                      <button
                        type="button"
                        onClick={() => guardedNavigate('verification')}
                        className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        Add Funds
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50/90 dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 p-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-slate-900/10 dark:bg-emerald-500/15 text-slate-800 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Training Fee
                      </p>
                      <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                        KSh 100
                      </p>
                      <button
                        type="button"
                        onClick={() => guardedNavigate('verification')}
                        className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-lg bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 text-[11px] font-bold cursor-pointer"
                      >
                        Not Paid
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => guardedNavigate('tasks')}
                  className="text-left flex items-center justify-between gap-3 rounded-2xl bg-slate-50/90 dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 hover:border-[#FACC15] p-4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Available Tasks
                      </p>
                      <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                        Ready Soon
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Real Today: {metrics.todayPnL >= 0 ? '+' : ''}
                        {formatKES(metrics.todayPnL)}
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <button
                  type="button"
                  onClick={() => guardedNavigate('wallet')}
                  className="text-left flex items-center gap-3.5 rounded-2xl bg-slate-50/90 dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 hover:border-[#FACC15] p-4 transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-amber-400/20 text-amber-700 dark:text-[#FACC15] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Earnings
                    </p>
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {formatKES(metrics.availableBalance)}
                    </p>
                    <p
                      className={`text-[11px] font-bold ${
                        metrics.todayPnL >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      Today: {metrics.todayPnL >= 0 ? '+' : ''}
                      {formatKES(metrics.todayPnL)}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => guardedNavigate('training')}
                  className="text-left flex items-center gap-3.5 rounded-2xl bg-slate-50/90 dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 hover:border-[#FACC15] p-4 transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Training Status
                    </p>
                    <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                      Completed
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => guardedNavigate('tasks')}
                  className="text-left flex items-center gap-3.5 rounded-2xl bg-slate-50/90 dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 hover:border-[#FACC15] p-4 transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-amber-400/20 text-amber-700 dark:text-[#FACC15] flex items-center justify-center shrink-0">
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Qualified
                    </p>
                    <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                      Yes
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Middle Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Qualification &amp; Progress
              </h2>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {isPhoneVerified ? '3 of 3 Milestones' : 'Onboarding Stage'}
              </span>
            </div>

            <div className="flex items-center gap-5 sm:gap-6">
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="text-emerald-500 transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-xl font-extrabold text-slate-900 dark:text-white">
                  {progressPercent}%
                </span>
              </div>

              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>
                    {isPhoneVerified ? 'Account Created' : 'Complete Training'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>
                    {isPhoneVerified ? 'Training Completed' : 'Pass Assessment'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>
                    {isPhoneVerified ? 'Qualified for Tasks' : 'Get Qualified'}
                  </span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs">
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-[#161F33]">
                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  Referral &amp; Bonus
                </p>
                <p className="font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {formatKES(metrics.referralBalanceKES + metrics.bonusBalanceKES)}
                </p>
              </div>
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-[#161F33]">
                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  Total Withdrawn
                </p>
                <p className="font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {formatKES(metrics.totalWithdrawn)}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Quick Actions
              </h2>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    guardedNavigate(isPhoneVerified ? 'trade' : 'verification')
                  }
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-sm transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-lg bg-slate-950/10 flex items-center justify-center">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </span>
                  <span>{isPhoneVerified ? 'Start Tasks' : 'Start Training'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    guardedNavigate(isPhoneVerified ? 'verification' : 'trade')
                  }
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200/80 dark:bg-[#161F33] dark:hover:bg-[#1E293B] text-slate-800 dark:text-slate-100 font-bold text-sm border border-slate-200/80 dark:border-slate-700/70 transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-700 dark:text-[#FACC15] flex items-center justify-center">
                    <ClipboardList className="w-3.5 h-3.5" />
                  </span>
                  <span>{isPhoneVerified ? 'View Training' : 'View Tasks'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900 dark:text-white">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
                <span>Quality &amp; Calibration Standard</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Consistent accuracy across voice prompts, transcription, and NLP tagging keeps your account prioritized for active batches.
              </p>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-3.5 justify-between">
            <button
              type="button"
              onClick={() =>
                guardedNavigate(isPhoneVerified ? 'tasks' : 'verification')
              }
              className="text-left rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 hover:border-[#FACC15] p-4 shadow-sm flex-1 flex flex-col justify-between transition-colors cursor-pointer"
            >
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-2">
                Recent Activity
              </h2>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-700 dark:text-[#FACC15] flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {isPhoneVerified
                      ? 'Training Unlocked'
                      : 'Welcome to AfriLugha!'}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                    {isPhoneVerified
                      ? 'Complete your in-web modules to access live native-language tasks.'
                      : 'Join our community & start earning'}
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                guardedNavigate(isPhoneVerified ? 'tasks' : 'verification')
              }
              className="text-left relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#23328A] to-[#1D4ED8] hover:brightness-105 text-white p-4 shadow-sm flex items-center justify-between gap-2 transition-all cursor-pointer"
            >
              <div className="text-xs font-extrabold leading-snug">
                <p>Your Language.</p>
                <p className="text-[#FACC15]">Your Opportunity.</p>
              </div>
              <svg
                viewBox="0 0 120 120"
                className="w-10 h-10 text-[#FACC15] shrink-0"
                fill="currentColor"
              >
                <path d="M54 10c11 0 21 5 27 13l11 15c3 4 4 9 2 14l-7 17c-2 5-3 10-4 16l-2 15c-1 5-6 9-11 9-4 0-8-3-10-7l-5-12c-2-5-6-8-11-9l-10-2c-6-1-10-7-9-13l3-15c1-5-1-10-4-14l-5-6c-4-5-3-12 2-16l12-9c6-4 12-6 19-6z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Watchlist / Tasks Section */}
        <div
          className={`transition-opacity duration-200 ${
            user && !isPhoneVerified
              ? 'opacity-65 select-none pointer-events-none'
              : ''
          }`}
        >
          <Watchlist onNavigate={guardedNavigate} />
        </div>
      </div>
    </div>
  );
};