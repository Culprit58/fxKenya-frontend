import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import { MpesaModal } from '../components/wallet/MpesaModal';
import {
  Wallet,
  ArrowUpRight,
  Receipt,
  Smartphone,
  Building2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Loader2,
} from 'lucide-react';

const MIN_PAYOUT_KES = 1000;

export const WalletPage = () => {
  const {
    currentBalance,
    accountMode,
    transactions = [],
    requestWithdrawal,
    refreshWallet,
    minPayoutKES = MIN_PAYOUT_KES,
  } = useTrading();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [isMpesaModalOpen, setIsMpesaModalOpen] = useState(false);

  // Withdrawal states
  const [withdrawMethod, setWithdrawMethod] = useState('mpesa');
  const [recipientNumber, setRecipientNumber] = useState('');
  const [bankName, setBankName] = useState('Equity Bank');
  const [withdrawAmount, setWithdrawAmount] = useState(MIN_PAYOUT_KES);
  const [withdrawFeedback, setWithdrawFeedback] = useState(null);
  const [isSubmittingWithdraw, setIsSubmittingWithdraw] = useState(false);

  const isDemo = accountMode === 'demo';
  const effectiveMinPayout = Number(minPayoutKES) || MIN_PAYOUT_KES;
  const availableBal = Number(currentBalance?.availableBalance ?? 0);

  // Fee calculation
  const withdrawalFee =
    withdrawMethod === 'mpesa'
      ? Math.min(100, Math.max(15, withdrawAmount * 0.005))
      : 250;
  const netDisbursement = Math.max(0, withdrawAmount - withdrawalFee);

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    setWithdrawFeedback(null);
    if (isDemo || isSubmittingWithdraw) return;

    if (Number(withdrawAmount) < effectiveMinPayout) {
      setWithdrawFeedback({
        success: false,
        message: `Minimum payout is ${formatKES(effectiveMinPayout)}.`,
      });
      return;
    }

    if (availableBal < Number(withdrawAmount)) {
      setWithdrawFeedback({
        success: false,
        message: `Insufficient available balance (${formatKES(availableBal)}). Minimum payout is ${formatKES(effectiveMinPayout)}.`,
      });
      return;
    }

    const recipient =
      withdrawMethod === 'mpesa'
        ? recipientNumber.trim()
        : `${bankName} - ${recipientNumber.trim()}`;

    setIsSubmittingWithdraw(true);
    try {
      const res = await requestWithdrawal(recipient, Number(withdrawAmount), withdrawMethod);
      setWithdrawFeedback(
        res || {
          success: true,
          message: 'Withdrawal request submitted for processing.',
        }
      );
      if (refreshWallet) refreshWallet();
    } catch (err) {
      setWithdrawFeedback({
        success: false,
        message: err?.message || 'Unable to submit withdrawal request.',
      });
    } finally {
      setIsSubmittingWithdraw(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] transition-colors duration-200">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 text-slate-900 dark:text-slate-100">
        {/* Page Title & Navigation tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Earnings Wallet &amp; Payouts
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Manage your task earnings, payouts, and records in Kenyan Shillings (KSh). Minimum payout is {formatKES(effectiveMinPayout)}.
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center p-1 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: Wallet },
              { id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight },
              { id: 'ledger', label: 'Ledger Records', icon: Receipt },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setWithdrawFeedback(null);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#FACC15] text-slate-950 shadow-sm shadow-amber-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode Warning if on Demo */}
        {isDemo && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3 text-amber-800 dark:text-amber-200 text-xs shadow-sm">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-amber-700 dark:text-amber-300 font-bold block">
                Practice Mode Active:
              </strong>
              <p>
                You are currently viewing virtual practice funds (
                {formatKES(availableBal)}). Virtual practice funds
                cannot be withdrawn. Switch to{' '}
                <strong>Real Account</strong> in the top header to manage real
                task earnings.
              </p>
            </div>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Primary Balance Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Available Liquid Balance
                </span>
                <div className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {formatKES(availableBal)}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  Min payout: {formatKES(effectiveMinPayout)}
                </p>
              </div>

              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Account Equity
                </span>
                <div className="text-xl sm:text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatKES(currentBalance?.equity ?? availableBal)}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  Includes active task &amp; session valuations
                </p>
              </div>

              <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-1 shadow-sm">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Processed Withdrawals
                </span>
                <div className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 dark:text-slate-200 tabular-nums">
                  {formatKES(currentBalance?.totalWithdrawn ?? 0)}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  Disbursed to M-Pesa / Bank account
                </p>
              </div>
            </div>

            {/* Payout Readiness & Settlement Schedule */}
            <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Payout Destination &amp; Threshold Progress
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Direct M-Pesa B2C settlement once your verified task balance reaches {formatKES(effectiveMinPayout)}.
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                  <Clock className="w-3.5 h-3.5 text-amber-500 dark:text-[#FACC15]" />
                  <span>M-Pesa Settlement: Instant – 15 mins</span>
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">
                    Minimum Payout Threshold ({formatKES(effectiveMinPayout)})
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {Math.min(100, Math.round((availableBal / effectiveMinPayout) * 100))}% Unlocked
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-[#161F33] rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(0, (availableBal / effectiveMinPayout) * 100))}%`,
                    }}
                    className="h-full bg-gradient-to-r from-[#FACC15] to-emerald-500 rounded-full transition-all duration-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Verified M-Pesa Line
                  </span>
                  <span className="text-xs font-mono font-extrabold text-slate-900 dark:text-white">
                    {user?.verified_phone || user?.phone || 'Registered Line'}
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Payout Fee Schedule
                  </span>
                  <span className="text-xs font-mono font-extrabold text-amber-600 dark:text-[#FACC15]">
                    0.5% (KSh 15 – KSh 100)
                  </span>
                </div>
              </div>
            </div>

            {/* Payout Action Card */}
            <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-amber-600 dark:text-[#FACC15]">
                  <ArrowUpRight className="w-5 h-5" />
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Withdrawal Request
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                  Minimum payout is {formatKES(effectiveMinPayout)}. Withdraw completed task earnings directly to your registered Safaricom M-Pesa line or Kenyan bank account.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('withdraw')}
                className="px-5 py-3 bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <span>Request Payout (Min {formatKES(effectiveMinPayout)})</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: WITHDRAW */}
        {activeTab === 'withdraw' && (
          <div className="max-w-xl mx-auto p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-5 shadow-sm">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Request Earnings Withdrawal
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Minimum payout is {formatKES(effectiveMinPayout)}. Withdraw to your verified M-Pesa line or commercial bank account.
              </p>
            </div>

            {withdrawFeedback && (
              <div
                className={`p-3 rounded-2xl text-xs font-medium flex items-center gap-2 ${
                  withdrawFeedback.success
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
                }`}
              >
                {withdrawFeedback.success ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{withdrawFeedback.message}</span>
              </div>
            )}

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Payout Method
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('mpesa')}
                    className={`p-3 text-xs font-bold rounded-2xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      withdrawMethod === 'mpesa'
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-sm'
                        : 'bg-slate-50 dark:bg-[#161F33] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>M-Pesa B2C</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('bank_transfer')}
                    className={`p-3 text-xs font-bold rounded-2xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      withdrawMethod === 'bank_transfer'
                        ? 'bg-amber-400/15 border-[#FACC15] text-amber-700 dark:text-[#FACC15] shadow-sm'
                        : 'bg-slate-50 dark:bg-[#161F33] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Bank Wire</span>
                  </button>
                </div>
              </div>

              {withdrawMethod === 'mpesa' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    Recipient M-Pesa Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={recipientNumber}
                    onChange={(e) => setRecipientNumber(e.target.value)}
                    placeholder="0712345678"
                    className="w-full px-3.5 py-2.5 text-xs font-mono font-medium bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-[#FACC15] shadow-sm transition-colors"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                      Select Bank
                    </label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-[#FACC15] shadow-sm transition-colors"
                    >
                      <option value="Equity Bank">Equity Bank</option>
                      <option value="KCB Bank">KCB Bank</option>
                      <option value="Co-operative Bank">Co-operative Bank</option>
                      <option value="NCBA Bank">NCBA Bank</option>
                      <option value="Absa Kenya">Absa Kenya</option>
                      <option value="Standard Chartered">Standard Chartered</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                      Account Number
                    </label>
                    <input
                      type="text"
                      required
                      value={recipientNumber}
                      onChange={(e) => setRecipientNumber(e.target.value)}
                      placeholder="Enter account number..."
                      className="w-full px-3.5 py-2.5 text-xs font-mono font-medium bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-[#FACC15] shadow-sm transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Withdrawal Amount (KSh · Min {formatKES(effectiveMinPayout)})
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    Available: {formatKES(availableBal)}
                  </span>
                </div>
                <input
                  type="number"
                  required
                  min={effectiveMinPayout}
                  max={Math.max(effectiveMinPayout, availableBal)}
                  value={withdrawAmount}
                  onChange={(e) =>
                    setWithdrawAmount(Math.max(0, Number(e.target.value)))
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-medium bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-[#FACC15] shadow-sm transition-colors"
                />
                {Number(withdrawAmount) > 0 && Number(withdrawAmount) < effectiveMinPayout && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                    Minimum payout is {formatKES(effectiveMinPayout)}.
                  </p>
                )}
              </div>

              <div className="p-3.5 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-1.5 text-xs font-mono shadow-sm">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Requested Amount:</span>
                  <span className="text-slate-900 dark:text-white font-semibold">
                    {formatKES(withdrawAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Transaction Processing Fee:</span>
                  <span className="text-amber-600 dark:text-[#FACC15] font-semibold">
                    {formatKES(withdrawalFee)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-900 dark:text-slate-200 border-t border-slate-200 dark:border-slate-800 pt-1.5 font-extrabold">
                  <span>Net Disbursement:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {formatKES(netDisbursement)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={
                  isDemo ||
                  isSubmittingWithdraw ||
                  Number(withdrawAmount) < effectiveMinPayout ||
                  availableBal < Number(withdrawAmount)
                }
                className="w-full py-3 px-4 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmittingWithdraw ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowUpRight className="w-4 h-4" />
                )}
                <span>
                  {isSubmittingWithdraw
                    ? 'Submitting Payout...'
                    : `Submit Withdrawal Request (Min ${formatKES(effectiveMinPayout)})`}
                </span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: LEDGER RECORDS */}
        {activeTab === 'ledger' && (
          <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Double-Entry Financial Ledger
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {transactions.length} immutable records
              </span>
            </div>

            {transactions.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                No ledger transactions recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="text-[10px] uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161F33]">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Transaction Reference</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Channel</th>
                      <th className="py-3 px-4 text-right">Amount (KSh)</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/60">
                    {transactions.map((tx) => {
                      const statusVal = String(tx.status || '').toLowerCase();
                      return (
                        <tr
                          key={tx.id || tx.reference}
                          className="hover:bg-slate-50 dark:hover:bg-[#161F33]/70 transition-colors"
                        >
                          <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                            {tx.timestamp
                              ? new Date(tx.timestamp).toLocaleString()
                              : '—'}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            {tx.reference || tx.id || '—'}
                          </td>
                          <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                            {tx.type || '—'}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                            {tx.channel || tx.method || '—'}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                            {formatKES(Number(tx.amount ?? 0))}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                statusVal === 'completed' || statusVal === 'success' || statusVal === 'paid'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : statusVal === 'failed' || statusVal === 'rejected'
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  : 'bg-amber-400/15 text-amber-700 dark:text-[#FACC15]'
                              }`}
                            >
                              {tx.status || 'pending'}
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
        )}

        <MpesaModal
          isOpen={isMpesaModalOpen}
          onClose={() => setIsMpesaModalOpen(false)}
          onSuccess={() => {
            if (refreshWallet) refreshWallet();
          }}
        />
      </div>
    </div>
  );
};