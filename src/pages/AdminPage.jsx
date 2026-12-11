import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import API from '../services/api';
import {
  ShieldAlert,
  Search,
  Lock,
  Unlock,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Gift,
  Loader2,
  Percent,
  Save,
} from 'lucide-react';

const ADMIN_ROLES = new Set(['admin', 'superadmin', 'administrator']);
const DEFAULT_WIN_PROBABILITY_PCT = 0.5;

function getUserWinProbPct(u) {
  const raw =
    u?.win_probability ??
    u?.winProbability ??
    u?.win_rate ??
    u?.winRate ??
    DEFAULT_WIN_PROBABILITY_PCT;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return DEFAULT_WIN_PROBABILITY_PCT;
  return Number(num.toFixed(2));
}

export const AdminPage = ({ onNavigate }) => {
  const { openPositions, transactions = [] } = useTrading();
  const { user, kycReview } = useAuth();

  const [searchUser, setSearchUser] = useState('');
  const [activeAdminTab, setActiveAdminTab] = useState('overview');
  const [usersList, setUsersList] = useState([]);
  const [probDrafts, setProbDrafts] = useState({});
  const [savingProbUid, setSavingProbUid] = useState(null);
  const [withdrawalQueue, setWithdrawalQueue] = useState([]);
  const [referralPayouts, setReferralPayouts] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    verifiedUsers: 0,
    totalDepositedKES: 0,
    totalDisbursedKES: 0,
    verificationRevenueKES: 0,
    referralRewardsPaidKES: 0,
  });
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState(null);

  const normalizedRole = String(user?.role || '').toLowerCase().trim();
  const isAdmin = Boolean(user && ADMIN_ROLES.has(normalizedRole));

  const redirectToDashboard = useCallback(() => {
    if (typeof onNavigate === 'function') {
      onNavigate('dashboard');
    } else if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/dashboard') {
        window.history.replaceState(null, '', '/dashboard');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
  }, [onNavigate]);

  useEffect(() => {
    if (!isAdmin) {
      redirectToDashboard();
    }
  }, [isAdmin, redirectToDashboard]);

  const fetchAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setActionMsg(null);

    try {
      const [usersRes, txRes, refRes] = await Promise.allSettled([
        API.get('/admin/users'),
        API.get('/admin/transactions'),
        API.get('/admin/referrals'),
      ]);

      let loadedUsers = [];
      if (usersRes.status === 'fulfilled' && usersRes.value?.success) {
        loadedUsers = usersRes.value.users || usersRes.value.data || [];
      }
      setUsersList(loadedUsers);

      const nextDrafts = {};
      for (const u of loadedUsers) {
        const uid = u.uid || u.id;
        if (uid) {
          nextDrafts[uid] = String(getUserWinProbPct(u));
        }
      }
      setProbDrafts(nextDrafts);

      let loadedWithdrawals = [];
      let totalDep = 0;
      let totalWithdrawn = 0;
      let verFees = 0;

      if (txRes.status === 'fulfilled' && txRes.value?.success) {
        const allTx = txRes.value.transactions || txRes.value.data || [];
        loadedWithdrawals = allTx.filter((t) => t.type === 'withdrawal');
        for (const t of allTx) {
          const amt = Number(t.amount_kes ?? t.amount ?? 0);
          const status = String(t.status || '').toLowerCase();
          if (status === 'completed' || status === 'success' || status === 'verified') {
            if (t.type === 'deposit') totalDep += amt;
            if (t.type === 'withdrawal') totalWithdrawn += amt;
            if (t.type === 'phone_verification' || t.type === 'verification') verFees += amt;
          }
        }
      } else {
        loadedWithdrawals = transactions.filter((t) => t.type === 'withdrawal');
      }
      setWithdrawalQueue(loadedWithdrawals);

      const verifiedCount = loadedUsers.filter((u) => {
        const kycVal = String(u.kyc_status || u.kycStatus || u.kyc || '').toLowerCase();
        return Boolean(u.phone_verified || u.phoneVerified || kycVal === 'verified');
      }).length;

      if (verFees === 0 && verifiedCount > 0) {
        verFees = verifiedCount * 21;
      }

      let loadedReferrals = [];
      let totalRefPaid = 0;
      if (refRes.status === 'fulfilled' && refRes.value?.success) {
        loadedReferrals = refRes.value.payouts || refRes.value.referrals || [];
        for (const r of loadedReferrals) {
          totalRefPaid += Number(
            r.accumulated_kes ??
              r.referral_reward_kes ??
              r.reward_amount_kes ??
              5
          );
        }
      }
      setReferralPayouts(loadedReferrals);

      setStats({
        totalUsers: loadedUsers.length,
        verifiedUsers: verifiedCount,
        totalDepositedKES: totalDep,
        totalDisbursedKES: totalWithdrawn,
        verificationRevenueKES: verFees,
        referralRewardsPaidKES: totalRefPaid,
      });
    } catch (err) {
      setActionMsg({
        type: 'error',
        text: err?.message || 'Unable to load admin records from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [isAdmin, transactions]);

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin, fetchAdminData]);

  const userLookupByIdOrCode = useMemo(() => {
    const map = new Map();
    for (const u of usersList) {
      const uid = u.uid || u.id;
      const label = u.full_name || u.fullName || u.email || uid;
      if (uid) map.set(String(uid), { ...u, label });
      if (u.referral_code) map.set(String(u.referral_code).toUpperCase(), { ...u, label });
    }
    return map;
  }, [usersList]);

  if (!isAdmin) {
    return null;
  }

  const handleSaveWinProbability = async (targetUser) => {
    const uid = targetUser.uid || targetUser.id;
    const rawVal = Number(probDrafts[uid]);
    if (!Number.isFinite(rawVal) || rawVal < 0 || rawVal > 100) {
      setActionMsg({
        type: 'error',
        text: 'Win probability must be a percentage between 0% and 100% (e.g., 0.5).',
      });
      return;
    }

    const cleanProb = Number(rawVal.toFixed(2));
    setSavingProbUid(uid);
    setActionMsg(null);

    try {
      await API.post(`/admin/users/${uid}/win-probability`, {
        win_probability: cleanProb,
        winProbability: cleanProb,
      });

      setUsersList((prev) =>
        prev.map((u) =>
          (u.uid || u.id) === uid
            ? { ...u, win_probability: cleanProb, winProbability: cleanProb }
            : u
        )
      );

      setActionMsg({
        type: 'success',
        text: `Updated ${targetUser.email || uid} win probability to ${cleanProb}%.`,
      });
    } catch (err) {
      setActionMsg({
        type: 'error',
        text: err?.message || 'Failed to update user win probability.',
      });
    } finally {
      setSavingProbUid(null);
    }
  };

  const toggleSuspend = async (targetUser) => {
    const uid = targetUser.uid || targetUser.id;
    const nextSuspended = !(targetUser.isSuspended ?? targetUser.is_suspended ?? false);

    setUsersList((prev) =>
      prev.map((u) =>
        (u.uid || u.id) === uid
          ? { ...u, isSuspended: nextSuspended, is_suspended: nextSuspended }
          : u
      )
    );

    try {
      await API.post(`/admin/users/${uid}/status`, { suspended: nextSuspended });
      setActionMsg({
        type: 'success',
        text: `Account ${nextSuspended ? 'suspended' : 'reactivated'} for ${targetUser.email || uid}.`,
      });
    } catch (err) {
      setActionMsg({
        type: 'error',
        text: err?.message || 'Failed to update user account status.',
      });
      fetchAdminData();
    }
  };

  const handleKycDecision = async (targetUser, decision) => {
    const uid = targetUser.uid || targetUser.id;
    setUsersList((prev) =>
      prev.map((u) =>
        (u.uid || u.id) === uid
          ? { ...u, kyc_status: decision, kycStatus: decision, kyc: decision }
          : u
      )
    );

    try {
      if (kycReview) {
        await kycReview(uid, decision);
      } else {
        await API.post(`/admin/kyc/${uid}`, { status: decision });
      }
      setActionMsg({
        type: 'success',
        text: `KYC marked as ${decision.toUpperCase()} for ${targetUser.email || uid}.`,
      });
    } catch (err) {
      setActionMsg({
        type: 'error',
        text: err?.message || 'Failed to update KYC status.',
      });
      fetchAdminData();
    }
  };

  const handleWithdrawalDecision = async (tx, decision) => {
    const ref = tx.reference || tx.id;
    try {
      const res = await API.post(`/admin/withdrawals/${ref}/${decision}`, {});
      if (res?.success) {
        setWithdrawalQueue((prev) =>
          prev.map((item) =>
            (item.reference || item.id) === ref
              ? { ...item, status: decision === 'approve' ? 'completed' : 'rejected' }
              : item
          )
        );
        setActionMsg({
          type: 'success',
          text: `Withdrawal ${ref} ${decision === 'approve' ? 'approved' : 'rejected'}.`,
        });
      }
    } catch (err) {
      setActionMsg({
        type: 'error',
        text: err?.message || 'Failed to process withdrawal decision.',
      });
    }
  };

  const filteredUsers = usersList.filter((u) => {
    if (!searchUser.trim()) return true;
    const q = searchUser.toLowerCase();
    const name = String(u.full_name || u.fullName || u.name || '').toLowerCase();
    const email = String(u.email || '').toLowerCase();
    const phone = String(u.phone || '').toLowerCase();
    return name.includes(q) || email.includes(q) || phone.includes(q);
  });

  const netVerificationMarginKES = Math.max(
    0,
    stats.verificationRevenueKES - stats.referralRewardsPaidKES
  );

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] transition-colors duration-200">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 text-slate-900 dark:text-slate-100">
        {/* Title & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-600 dark:text-[#FACC15] shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Administrator Oversight Console
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Live account compliance, per-user win probability (0.5% default), KSh 21 totals, and referral accumulation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center p-1 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'users', label: 'Users & Win Prob' },
                { id: 'withdrawals', label: 'Withdrawals' },
                { id: 'referrals', label: 'Referrals & KSh 21' },
                { id: 'trades', label: 'Open Trades' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveAdminTab(t.id)}
                  className={`px-3 py-1.5 text-xs rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                    activeAdminTab === t.id
                      ? 'bg-[#FACC15] text-slate-950 font-extrabold shadow-sm shadow-amber-500/20'
                      : 'font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={fetchAdminData}
              disabled={loading}
              className="px-3.5 py-2 bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-[#161F33] border border-slate-200/90 dark:border-slate-800 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {actionMsg && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-medium flex items-center gap-2.5 border shadow-sm ${
              actionMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            {actionMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 text-rose-500" />
            )}
            <span>{actionMsg.text}</span>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeAdminTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Registered Users
                </span>
                <div className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 dark:text-white">
                  {loading && stats.totalUsers === 0 ? (
                    <Loader2 className="w-5 h-5 animate-spin text-amber-500 dark:text-[#FACC15]" />
                  ) : (
                    stats.totalUsers.toLocaleString()
                  )}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  Default win prob: 0.5%
                </p>
              </div>

              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Verified Accounts
                </span>
                <div className="text-xl sm:text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                  {stats.verifiedUsers.toLocaleString()}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  KSh 21 verified
                </p>
              </div>

              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Deposited Volume
                </span>
                <div className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 dark:text-white">
                  {formatKES(stats.totalDepositedKES)}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  Completed real deposits
                </p>
              </div>

              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Disbursed Payouts
                </span>
                <div className="text-xl sm:text-2xl font-mono font-extrabold text-amber-600 dark:text-[#FACC15]">
                  {formatKES(stats.totalDisbursedKES)}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  Min payout: KSh 1,000
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total KSh 21 Accumulated
                </span>
                <div className="text-xl font-mono font-extrabold text-slate-900 dark:text-white">
                  {formatKES(stats.verificationRevenueKES)}
                </div>
              </div>

              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Referral Amount Accumulated
                </span>
                <div className="text-xl font-mono font-extrabold text-amber-600 dark:text-[#FACC15]">
                  {formatKES(stats.referralRewardsPaidKES)}
                </div>
              </div>

              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Net Verification Margin
                </span>
                <div className="text-xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                  {formatKES(netVerificationMarginKES)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* USERS & WIN PROBABILITY TAB */}
        {activeAdminTab === 'users' && (
          <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  User Accounts, KYC &amp; Win Probability
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  New users default to 0.5% win probability. Adjust percentage (0%–100%) per user below.
                </p>
              </div>
              <div className="relative max-w-xs w-full">
                <Search className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by name, email, or phone..."
                  value={searchUser}
                  onChange={(e) => setSearchUser(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2 text-xs font-medium bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#FACC15] transition-colors"
                />
              </div>
            </div>

            {loading && filteredUsers.length === 0 ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin text-amber-500 dark:text-[#FACC15]" />
                <span>Loading users...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No user records found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-50 dark:bg-[#161F33] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">KYC Status</th>
                      <th className="py-3 px-4">Win Prob (%)</th>
                      <th className="py-3 px-4 text-right">Referral Bal</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/60">
                    {filteredUsers.map((u) => {
                      const uid = u.uid || u.id;
                      const displayName = u.full_name || u.fullName || u.name || 'Trader';
                      const kycState = String(
                        u.kyc_status || u.kycStatus || u.kyc || (u.phone_verified ? 'verified' : 'unverified')
                      ).toLowerCase();
                      const isSuspended = Boolean(u.isSuspended ?? u.is_suspended ?? false);
                      const refBal = Number(u.referral_balance_kes || 0);
                      const draftVal = probDrafts[uid] ?? String(getUserWinProbPct(u));
                      const isSavingProb = savingProbUid === uid;

                      return (
                        <tr
                          key={uid}
                          className="hover:bg-slate-50 dark:hover:bg-[#161F33]/70 transition-colors"
                        >
                          <td className="py-3 px-4 font-sans">
                            <div className="font-bold text-slate-900 dark:text-white">{displayName}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-[10px] px-2.5 py-0.5 rounded-full uppercase font-bold ${
                                kycState === 'verified'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                  : kycState === 'pending'
                                  ? 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15] border border-amber-400/30'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {kycState}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <div className="relative flex items-center">
                                <input
                                  type="number"
                                  step="0.1"
                                  min="0"
                                  max="100"
                                  value={draftVal}
                                  onChange={(e) =>
                                    setProbDrafts((prev) => ({
                                      ...prev,
                                      [uid]: e.target.value,
                                    }))
                                  }
                                  className="w-20 px-2.5 py-1 pr-6 text-xs bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-xl text-amber-700 dark:text-[#FACC15] font-bold focus:outline-none focus:border-[#FACC15]"
                                />
                                <Percent className="w-3 h-3 text-slate-400 absolute right-2 pointer-events-none" />
                              </div>
                              <button
                                type="button"
                                disabled={isSavingProb}
                                onClick={() => handleSaveWinProbability(u)}
                                className="px-2.5 py-1.5 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-slate-950 rounded-xl text-[10px] font-sans font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                title="Save win probability"
                              >
                                {isSavingProb ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Save className="w-3 h-3" />
                                )}
                                <span>Save</span>
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right text-emerald-600 dark:text-emerald-400 font-bold">
                            {formatKES(refBal)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`text-[10px] font-bold ${
                                isSuspended
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              {isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5 font-sans">
                              {kycState === 'pending' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleKycDecision(u, 'verified')}
                                    className="px-2 py-1 text-[10px] bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleKycDecision(u, 'rejected')}
                                    className="px-2 py-1 text-[10px] bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => toggleSuspend(u)}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                  isSuspended
                                    ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15'
                                    : 'text-rose-600 dark:text-rose-400 hover:bg-rose-500/15'
                                }`}
                                title={isSuspended ? 'Unsuspend' : 'Suspend'}
                              >
                                {isSuspended ? (
                                  <Unlock className="w-3.5 h-3.5" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* WITHDRAWALS TAB */}
        {activeAdminTab === 'withdrawals' && (
          <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Withdrawal Requests &amp; Settlements
              </h3>
              <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-[#FACC15]">
                Minimum Payout: KSh 1,000
              </span>
            </div>

            {withdrawalQueue.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No withdrawal requests found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-50 dark:bg-[#161F33] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase">
                    <tr>
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4">Recipient</th>
                      <th className="py-3 px-4">Channel</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/60">
                    {withdrawalQueue.map((tx) => {
                      const ref = tx.reference || tx.id;
                      const amt = Number(tx.netAmountKES ?? tx.amount_kes ?? tx.amount ?? 0);
                      const statusStr = String(tx.status || 'pending').toLowerCase();
                      return (
                        <tr
                          key={ref}
                          className="hover:bg-slate-50 dark:hover:bg-[#161F33]/70 transition-colors"
                        >
                          <td className="py-3 px-4 text-slate-900 dark:text-white font-bold">
                            {ref}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {tx.phoneOrAccount || tx.phone || '—'}
                          </td>
                          <td className="py-3 px-4 uppercase text-slate-500 dark:text-slate-400">
                            {tx.method || 'M-Pesa'}
                          </td>
                          <td className="py-3 px-4 text-right text-emerald-600 dark:text-emerald-400 font-bold">
                            {formatKES(amt)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase font-bold">
                              {statusStr}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center font-sans">
                            {statusStr === 'pending' ? (
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleWithdrawalDecision(tx, 'approve')}
                                  className="px-2.5 py-1 text-[10px] bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleWithdrawalDecision(tx, 'reject')}
                                  className="px-2.5 py-1 text-[10px] bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                Settled
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* REFERRALS & KSH 21 TAB */}
        {activeAdminTab === 'referrals' && (
          <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Gift className="w-4 h-4" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Referrer Accumulation &amp; Total KSh 21 Collected
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                  KSh 21 Total: <strong>{formatKES(stats.verificationRevenueKES)}</strong>
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-800 text-amber-600 dark:text-[#FACC15]">
                  Referral Total: <strong>{formatKES(stats.referralRewardsPaidKES)}</strong>
                </span>
              </div>
            </div>

            {referralPayouts.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No referral reward payouts recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-50 dark:bg-[#161F33] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase">
                    <tr>
                      <th className="py-3 px-4">Referrer</th>
                      <th className="py-3 px-4">Referral Code</th>
                      <th className="py-3 px-4">Referred User</th>
                      <th className="py-3 px-4 text-right">KSh 21 Fee</th>
                      <th className="py-3 px-4 text-right">Amount Accumulated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/60">
                    {referralPayouts.map((item, idx) => {
                      const code = String(item.referral_code || '').toUpperCase();
                      const matchedReferrer =
                        (item.referrer_uid && userLookupByIdOrCode.get(String(item.referrer_uid))) ||
                        (code && userLookupByIdOrCode.get(code));
                      const referrerLabel =
                        item.referrer_name ||
                        item.referrer_email ||
                        matchedReferrer?.label ||
                        item.referrer_uid ||
                        code ||
                        'Referrer';

                      const fee = Number(item.verification_fee_kes ?? 21);
                      const accumulatedAmt = Number(
                        item.accumulated_kes ??
                          matchedReferrer?.referral_balance_kes ??
                          item.referral_reward_kes ??
                          item.reward_amount_kes ??
                          5
                      );

                      return (
                        <tr
                          key={item.id || idx}
                          className="hover:bg-slate-50 dark:hover:bg-[#161F33]/70 transition-colors"
                        >
                          <td className="py-3 px-4 text-slate-900 dark:text-white font-bold font-sans">
                            {referrerLabel}
                          </td>
                          <td className="py-3 px-4 text-amber-600 dark:text-[#FACC15] font-bold">
                            {code || '—'}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {item.referred_phone || item.referred_email || item.referred_uid || '—'}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-900 dark:text-white">
                            {formatKES(fee)}
                          </td>
                          <td className="py-3 px-4 text-right text-emerald-600 dark:text-emerald-400 font-bold">
                            {formatKES(accumulatedAmt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* OPEN TRADES MONITOR TAB */}
        {activeAdminTab === 'trades' && (
          <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Real-Time Open Market Positions
            </h3>
            {openPositions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No active open positions on server.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-50 dark:bg-[#161F33] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase">
                    <tr>
                      <th className="py-3 px-4">Position ID</th>
                      <th className="py-3 px-4">Account</th>
                      <th className="py-3 px-4">Instrument</th>
                      <th className="py-3 px-4 text-right">Stake (KSh)</th>
                      <th className="py-3 px-4 text-right">Unrealized PnL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/60">
                    {openPositions.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50 dark:hover:bg-[#161F33]/70 transition-colors"
                      >
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                          {String(p.id).slice(0, 16)}...
                        </td>
                        <td className="py-3 px-4 uppercase font-bold text-slate-900 dark:text-white">
                          {p.accountId}
                        </td>
                        <td className="py-3 px-4 font-bold text-amber-600 dark:text-[#FACC15] font-sans">
                          {p.symbol}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-200">
                          {formatKES(p.stakeKES)}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-bold ${
                            p.unrealizedPnL_KES >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {p.unrealizedPnL_KES >= 0 ? '+' : ''}
                          {formatKES(p.unrealizedPnL_KES)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};