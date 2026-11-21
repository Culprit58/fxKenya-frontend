import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import { MpesaModal } from '../components/wallet/MpesaModal';
import API from '../services/api';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Smartphone,
  CreditCard,
  Building2,
  AlertCircle,
  CheckCircle2,
  PlusCircle,
  Gift,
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
  const { user, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [isMpesaModalOpen, setIsMpesaModalOpen] = useState(false);

  // Withdrawal states
  const [withdrawMethod, setWithdrawMethod] = useState('mpesa');
  const [recipientNumber, setRecipientNumber] = useState('');
  const [bankName, setBankName] = useState('Equity Bank');
  const [withdrawAmount, setWithdrawAmount] = useState(MIN_PAYOUT_KES);
  const [withdrawFeedback, setWithdrawFeedback] = useState(null);
  const [isSubmittingWithdraw, setIsSubmittingWithdraw] = useState(false);

  // Referral / Bonus claim state
  const [claimFeedback, setClaimFeedback] = useState(null);
  const [isClaimingBonus, setIsClaimingBonus] = useState(false);

  const isDemo = accountMode === 'demo';
  const effectiveMinPayout = Number(minPayoutKES) || MIN_PAYOUT_KES;
  const availableBal = Number(currentBalance?.availableBalance ?? 0);

  const bonusBalanceKES = Number(
    currentBalance?.bonusBalanceKES ?? user?.bonus_balance_kes ?? 0
  );
  const referralBalanceKES = Number(
    currentBalance?.referralBalanceKES ?? user?.referral_balance_kes ?? 0
  );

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

  const handleClaimReferralRewards = async () => {
    if (isDemo || referralBalanceKES <= 0 || isClaimingBonus) return;
    setIsClaimingBonus(true);
    setClaimFeedback(null);
    try {
      const res = await API.post('/referrals/claim', {});
      setClaimFeedback({
        success: Boolean(res?.success !== false),
        message:
          res?.message ||
          'Referral rewards transferred to your trading balance.',
      });
      if (refreshWallet) refreshWallet();
      if (refreshUser) refreshUser();
    } catch (err) {
      setClaimFeedback({
        success: false,
        message:
          err?.message || 'Unable to claim referral rewards right now.',
      });
    } finally {
      setIsClaimingBonus(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 text-[#121214] dark:text-slate-100 transition-colors duration-200">
      {/* Page Title & Navigation tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
            Financial Wallet & Payments
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400">
            Secure deposit, withdrawal, bonus, and transactional records in Kenyan Shillings (KSh). Minimum payout is {formatKES(effectiveMinPayout)}.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center p-1 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl shadow-sm overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Wallet },
            { id: 'deposit', label: 'Deposit', icon: ArrowDownLeft },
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
                  setClaimFeedback(null);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#f9572a] text-white shadow-sm shadow-[#f9572a]/20'
                    : 'text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white'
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
              Demo Mode Active:
            </strong>
            <p>
              You are currently viewing virtual demo funds (
              {formatKES(availableBal)}). Virtual demo funds
              cannot be deposited or withdrawn. Switch to{' '}
              <strong>Real Account</strong> in the top header to manage genuine
              funds.
            </p>
          </div>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Primary Balance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-1 shadow-sm">
              <span className="text-xs text-[#6e6e73] dark:text-slate-400">
                Available Liquid Balance
              </span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-[#121214] dark:text-white tabular-nums">
                {formatKES(availableBal)}
              </div>
              <p className="text-[10px] text-[#6e6e73] dark:text-slate-500 font-mono">
                Min payout: {formatKES(effectiveMinPayout)}
              </p>
            </div>

            <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-1 shadow-sm">
              <span className="text-xs text-[#6e6e73] dark:text-slate-400">
                Total Account Equity
              </span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatKES(currentBalance?.equity ?? availableBal)}
              </div>
              <p className="text-[10px] text-[#6e6e73] dark:text-slate-500 font-mono">
                Includes live open position valuations
              </p>
            </div>

            <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-1 shadow-sm">
              <span className="text-xs text-[#6e6e73] dark:text-slate-400">
                Total Lifetime Deposits
              </span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-[#121214] dark:text-slate-200 tabular-nums">
                {formatKES(currentBalance?.totalDeposited ?? 0)}
              </div>
              <p className="text-[10px] text-[#6e6e73] dark:text-slate-500 font-mono">
                Verified PayHero / M-Pesa remittances
              </p>
            </div>

            <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-1 shadow-sm">
              <span className="text-xs text-[#6e6e73] dark:text-slate-400">
                Total Processed Withdrawals
              </span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-[#121214] dark:text-slate-200 tabular-nums">
                {formatKES(currentBalance?.totalWithdrawn ?? 0)}
              </div>
              <p className="text-[10px] text-[#6e6e73] dark:text-slate-500 font-mono">
                Disbursed to M-Pesa / Bank account
              </p>
            </div>
          </div>

          {/* Bonus & Referral Rewards Strip */}
          {!isDemo && (
            <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-3 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Gift className="w-5 h-5 text-amber-500" />
                  <div>
                    <h3 className="text-sm font-bold text-[#121214] dark:text-white">
                      Joining Bonus & Referral Rewards
                    </h3>
                    <p className="text-xs text-[#6e6e73] dark:text-slate-400">
                      Earn KSh 5 for every friend who completes KSh 21 phone verification.
                    </p>
                  </div>
                </div>

                {referralBalanceKES > 0 && (
                  <button
                    type="button"
                    onClick={handleClaimReferralRewards}
                    disabled={isClaimingBonus}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white transition-colors shrink-0 inline-flex items-center gap-1.5"
                  >
                    {isClaimingBonus && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      {isClaimingBonus
                        ? 'Transferring...'
                        : `Transfer ${formatKES(referralBalanceKES)} to Balance`}
                    </span>
                  </button>
                )}
              </div>

              {claimFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                    claimFeedback.success
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {claimFeedback.success ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{claimFeedback.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 bg-[#f6f6f7] dark:bg-[#090d16] border border-[#e5e5e8] dark:border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-[#6e6e73] dark:text-slate-400">
                    Bonus Balance
                  </span>
                  <span className="text-sm font-mono font-bold text-amber-500">
                    {formatKES(bonusBalanceKES)}
                  </span>
                </div>
                <div className="p-3.5 bg-[#f6f6f7] dark:bg-[#090d16] border border-[#e5e5e8] dark:border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-[#6e6e73] dark:text-slate-400">
                    Referral Earnings
                  </span>
                  <span className="text-sm font-mono font-bold text-emerald-500">
                    {formatKES(referralBalanceKES)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Quick Payment Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-white dark:bg-[#0e1422] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <Smartphone className="w-5 h-5" />
                  <h3 className="text-base font-bold text-[#121214] dark:text-white">
                    Instant M-Pesa Deposit
                  </h3>
                </div>
                <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                  Send an automatic prompt via PayHero to your Safaricom handset and fund your real trading account instantly.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsMpesaModalOpen(true)}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Deposit Via M-Pesa</span>
              </button>
            </div>

            <div className="p-5 bg-white dark:bg-[#0e1422] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#f9572a]">
                  <ArrowUpRight className="w-5 h-5" />
                  <h3 className="text-base font-bold text-[#121214] dark:text-white">
                    Withdrawal Request
                  </h3>
                </div>
                <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                  Minimum payout is {formatKES(effectiveMinPayout)}. Fast payout directly to your registered Safaricom M-Pesa line or Kenyan bank account.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('withdraw')}
                className="w-full py-3 bg-[#f0f0f2] dark:bg-[#141b2d] hover:bg-[#e5e5e8] dark:hover:bg-slate-800 text-[#121214] dark:text-slate-200 font-semibold text-xs rounded-xl border border-[#e5e5e8] dark:border-slate-700 transition-colors flex items-center justify-center gap-2"
              >
                <span>Request Payout (Min {formatKES(effectiveMinPayout)})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DEPOSIT */}
      {activeTab === 'deposit' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-white dark:bg-[#141416] border-2 border-emerald-500/40 rounded-2xl space-y-4 flex flex-col justify-between shadow-sm">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#121214] dark:text-white">
                M-Pesa Express (PayHero STK)
              </h3>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                Most popular in Kenya. Enter your number and confirm with your 4-digit PIN on your Safaricom phone.
              </p>
              <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                Gateway: PayHero · Processing: Instant (10s)
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsMpesaModalOpen(true)}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl transition-colors shadow-sm"
            >
              Deposit via M-Pesa
            </button>
          </div>

          <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between shadow-sm">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#121214] dark:text-white">
                Debit / Credit Cards
              </h3>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                Accepts Kenyan Visa and Mastercard with 3D-Secure OTP verification.
              </p>
              <div className="text-[11px] font-mono text-[#6e6e73] dark:text-slate-400">
                Processing: Immediate
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsMpesaModalOpen(true)}
              className="w-full py-3 bg-[#f0f0f2] dark:bg-[#141b2d] hover:bg-[#e5e5e8] dark:hover:bg-slate-800 text-[#121214] dark:text-slate-300 font-semibold text-xs rounded-xl border border-[#e5e5e8] dark:border-slate-700 transition-colors"
            >
              Pay via Card (Checkout)
            </button>
          </div>

          <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between shadow-sm">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#121214] dark:text-white">
                Kenyan Bank Transfer
              </h3>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                Direct EFT / RTGS to FX Kenya Corporate account at Equity Bank or KCB Bank.
              </p>
              <div className="text-[11px] font-mono text-[#6e6e73] dark:text-slate-400">
                Processing: 1-2 hours
              </div>
            </div>

            <div className="p-2.5 bg-[#f6f6f7] dark:bg-[#080c14] border border-[#e5e5e8] dark:border-slate-800 rounded-xl text-[10px] font-mono text-[#6e6e73] dark:text-slate-400 space-y-1">
              <div>Bank: Equity Bank Kenya Ltd</div>
              <div>Account: 0140289192801</div>
              <div>Account Name: FX KENYA LTD</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WITHDRAW */}
      {activeTab === 'withdraw' && (
        <div className="max-w-xl mx-auto p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-5 shadow-sm">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#121214] dark:text-white">
              Request Funds Withdrawal
            </h3>
            <p className="text-xs text-[#6e6e73] dark:text-slate-400">
              Minimum payout is {formatKES(effectiveMinPayout)}. Withdraw to your verified M-Pesa line or commercial bank account.
            </p>
          </div>

          {withdrawFeedback && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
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
              <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">
                Payout Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWithdrawMethod('mpesa')}
                  className={`p-3 text-xs font-semibold rounded-xl border flex items-center justify-center gap-2 transition-colors ${
                    withdrawMethod === 'mpesa'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-600 dark:text-emerald-300 shadow-sm'
                      : 'bg-[#f6f6f7] dark:bg-[#141b2d] border-[#e5e5e8] dark:border-slate-700 text-[#6e6e73] dark:text-slate-400'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>M-Pesa B2C</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWithdrawMethod('bank_transfer')}
                  className={`p-3 text-xs font-semibold rounded-xl border flex items-center justify-center gap-2 transition-colors ${
                    withdrawMethod === 'bank_transfer'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-600 dark:text-blue-300 shadow-sm'
                      : 'bg-[#f6f6f7] dark:bg-[#141b2d] border-[#e5e5e8] dark:border-slate-700 text-[#6e6e73] dark:text-slate-400'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Bank Wire</span>
                </button>
              </div>
            </div>

            {withdrawMethod === 'mpesa' ? (
              <div>
                <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">
                  Recipient M-Pesa Phone
                </label>
                <input
                  type="tel"
                  required
                  value={recipientNumber}
                  onChange={(e) => setRecipientNumber(e.target.value)}
                  placeholder="0712345678"
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#090d15] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a] shadow-sm"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">
                    Select Bank
                  </label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#090d15] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a] shadow-sm"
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
                  <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">
                    Account Number
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientNumber}
                    onChange={(e) => setRecipientNumber(e.target.value)}
                    placeholder="Enter account number..."
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#090d15] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a] shadow-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-semibold text-[#121214] dark:text-slate-300">
                  Withdrawal Amount (KSh · Min {formatKES(effectiveMinPayout)})
                </span>
                <span className="font-mono text-[#6e6e73] dark:text-slate-400">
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
                className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#090d15] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a] shadow-sm"
              />
              {Number(withdrawAmount) > 0 && Number(withdrawAmount) < effectiveMinPayout && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                  Minimum payout is {formatKES(effectiveMinPayout)}.
                </p>
              )}
            </div>

            <div className="p-3.5 bg-[#f6f6f7] dark:bg-[#0d1424] border border-[#e5e5e8] dark:border-slate-800 rounded-xl space-y-1.5 text-xs font-mono shadow-sm">
              <div className="flex justify-between text-[#6e6e73] dark:text-slate-400">
                <span>Requested Amount:</span>
                <span className="text-[#121214] dark:text-white">
                  {formatKES(withdrawAmount)}
                </span>
              </div>
              <div className="flex justify-between text-[#6e6e73] dark:text-slate-400">
                <span>Transaction Processing Fee:</span>
                <span className="text-amber-600 dark:text-amber-400">
                  {formatKES(withdrawalFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#121214] dark:text-slate-200 border-t border-[#e5e5e8] dark:border-slate-800 pt-1.5 font-bold">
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
              className="w-full py-3 px-4 bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#f9572a]/20 transition-colors flex items-center justify-center gap-2"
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

      {/* TAB 4: LEDGER RECORDS */}
      {activeTab === 'ledger' && (
        <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#121214] dark:text-white">
              Double-Entry Financial Ledger
            </h3>
            <span className="text-xs font-mono text-[#6e6e73] dark:text-slate-400">
              {transactions.length} immutable records
            </span>
          </div>

          {transactions.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#6e6e73] dark:text-slate-400">
              No ledger transactions recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="text-[10px] uppercase text-[#6e6e73] dark:text-slate-400 border-b border-[#e5e5e8] dark:border-slate-800 bg-[#f6f6f7] dark:bg-[#090d16]">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Transaction Reference</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Channel</th>
                    <th className="py-3 px-4 text-right">Amount (KSh)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e8] dark:divide-slate-800/40">
                  {transactions.map((tx) => {
                    const statusVal = String(tx.status || '').toLowerCase();
                    return (
                      <tr
                        key={tx.id || tx.reference}
                        className="hover:bg-[#f6f6f7] dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-3 px-4 text-[#6e6e73] dark:text-slate-400">
                          {tx.timestamp
                            ? new Date(tx.timestamp).toLocaleString()
                            : '—'}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#121214] dark:text-white">
                          {tx.reference || tx.id}
                        </td>
                        <td className="py-3 px-4 capitalize text-[#6e6e73] dark:text-slate-300 font-sans">
                          {String(tx.type || '').replace('_', ' ')}
                        </td>
                        <td className="py-3 px-4 uppercase text-[#6e6e73] dark:text-slate-400">
                          {tx.method || '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-[#121214] dark:text-white">
                          {formatKES(tx.amountKES ?? tx.amount ?? 0)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`text-[10px] px-2.5 py-1 rounded-full uppercase font-bold ${
                              statusVal === 'completed' || statusVal === 'success'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                : statusVal === 'processing' || statusVal === 'pending'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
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

      {/* M-Pesa STK Deposit Modal */}
      <MpesaModal
        isOpen={isMpesaModalOpen}
        onClose={() => setIsMpesaModalOpen(false)}
        onSuccess={() => {
          if (refreshWallet) refreshWallet();
        }}
      />
    </div>
  );
};