import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import { MpesaModal } from '../components/wallet/MpesaModal';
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
  PlusCircle
} from 'lucide-react';

export const WalletPage = () => {
  const { currentBalance, accountMode, transactions, requestWithdrawal } = useTrading();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  
  // PayHero Mpesa Modal state
  const [isMpesaModalOpen, setIsMpesaModalOpen] = useState(false);

  // Withdrawal states
  const [withdrawMethod, setWithdrawMethod] = useState('mpesa');
  const [recipientNumber, setRecipientNumber] = useState('');
  const [bankName, setBankName] = useState('Equity Bank');
  const [withdrawAmount, setWithdrawAmount] = useState(1000);
  const [withdrawFeedback, setWithdrawFeedback] = useState(null);

  const isDemo = accountMode === 'demo';

  // Fee calculation
  const withdrawalFee = withdrawMethod === 'mpesa' 
    ? Math.min(100, Math.max(15, withdrawAmount * 0.005)) 
    : 250;
  const netDisbursement = Math.max(0, withdrawAmount - withdrawalFee);

  const handleWithdrawSubmit = (e) => {
    e.preventDefault();
    setWithdrawFeedback(null);

    const recipient = withdrawMethod === 'mpesa' ? recipientNumber : `${bankName} - ${recipientNumber}`;
    const res = requestWithdrawal(recipient, withdrawAmount, withdrawMethod);
    setWithdrawFeedback(res);
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Page Title & Navigation tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Financial Wallet & Payments
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Secure deposit, withdrawal, and transactional records in Kenyan Shillings (KSh).
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center p-1 bg-[#0b0f19] border border-slate-800 rounded-xl">
          {[
            { id: 'overview', label: 'Overview', icon: Wallet },
            { id: 'deposit', label: 'Deposit', icon: ArrowDownLeft },
            { id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight },
            { id: 'ledger', label: 'Ledger Records', icon: Receipt },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setWithdrawFeedback(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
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
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3 text-amber-200 text-xs">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-amber-300 font-bold block">Demo Mode Active:</strong>
            <p>
              You are currently viewing virtual demo funds ({formatKES(currentBalance.availableBalance)}). Virtual demo funds cannot be deposited or withdrawn. Switch to <strong>Real Account</strong> in the top header to manage genuine funds.
            </p>
          </div>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Balance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400">Available Liquid Balance</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-white tabular-nums">
                {formatKES(currentBalance.availableBalance)}
              </div>
              <p className="text-[10px] text-slate-500 font-mono">Available for immediate withdrawal or trading</p>
            </div>

            <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400">Total Account Equity</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-emerald-400 tabular-nums">
                {formatKES(currentBalance.equity)}
              </div>
              <p className="text-[10px] text-slate-500 font-mono">Includes live open position valuations</p>
            </div>

            <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400">Total Lifetime Deposits</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-slate-200 tabular-nums">
                {formatKES(currentBalance.totalDeposited)}
              </div>
              <p className="text-[10px] text-slate-500 font-mono">Verified PayHero / M-Pesa remittances</p>
            </div>

            <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400">Total Processed Withdrawals</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-slate-200 tabular-nums">
                {formatKES(currentBalance.totalWithdrawn)}
              </div>
              <p className="text-[10px] text-slate-500 font-mono">Disbursed to M-Pesa / Bank account</p>
            </div>
          </div>

          {/* Quick Payment Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-[#0e1422] border border-slate-800 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Smartphone className="w-5 h-5" />
                  <h3 className="text-base font-bold text-white">Instant M-Pesa STK Deposit</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Send an automatic prompt via PayHero to your Safaricom handset and fund your real trading account instantly.
                </p>
              </div>

              <button
                onClick={() => setIsMpesaModalOpen(true)}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Launch M-Pesa STK Prompt</span>
              </button>
            </div>

            <div className="p-5 bg-[#0e1422] border border-slate-800 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-blue-400">
                  <ArrowUpRight className="w-5 h-5" />
                  <h3 className="text-base font-bold text-white">Withdrawal Request</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Fast payout directly to your registered Safaricom M-Pesa line or Kenyan commercial bank account.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('withdraw')}
                className="w-full py-2.5 bg-[#141b2d] hover:bg-slate-800 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition-colors flex items-center justify-center gap-2"
              >
                <span>Request Payout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DEPOSIT */}
      {activeTab === 'deposit' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Option 1: M-Pesa STK Push */}
          <div className="p-5 bg-[#0b0f19] border-2 border-emerald-500/40 rounded-2xl space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">M-Pesa Express (PayHero STK)</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Most popular in Kenya. Enter your number and confirm with your 4-digit PIN on your Safaricom phone.
              </p>
              <div className="text-[11px] font-mono text-emerald-400">
                Gateway: PayHero · Processing: Instant (10s)
              </div>
            </div>

            <button
              onClick={() => setIsMpesaModalOpen(true)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl transition-colors"
            >
              Deposit via M-Pesa
            </button>
          </div>

          {/* Option 2: Visa & Mastercard */}
          <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Debit / Credit Cards</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Accepts Kenyan Visa and Mastercard with 3D-Secure OTP verification.
              </p>
              <div className="text-[11px] font-mono text-slate-400">
                Processing: Immediate
              </div>
            </div>

            <button
              onClick={() => setIsMpesaModalOpen(true)}
              className="w-full py-2.5 bg-[#141b2d] hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-xl border border-slate-700 transition-colors"
            >
              Pay via Card (Checkout)
            </button>
          </div>

          {/* Option 3: Bank Transfer / EFT */}
          <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Kenyan Bank Transfer</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Direct EFT / RTGS to FX Kenya Corporate account at Equity Bank or KCB Bank.
              </p>
              <div className="text-[11px] font-mono text-slate-400">
                Processing: 1-2 hours
              </div>
            </div>

            <div className="p-2.5 bg-[#080c14] border border-slate-800 rounded-lg text-[10px] font-mono text-slate-400 space-y-1">
              <div>Bank: Equity Bank Kenya Ltd</div>
              <div>Account: 0140289192801</div>
              <div>Account Name: FX KENYA LTD</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WITHDRAW */}
      {activeTab === 'withdraw' && (
        <div className="max-w-xl mx-auto p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-5">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Request Funds Withdrawal</h3>
            <p className="text-xs text-slate-400">
              Withdraw to your verified M-Pesa line or commercial bank account.
            </p>
          </div>

          {withdrawFeedback && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                withdrawFeedback.success
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border border-red-500/30 text-red-300'
              }`}
            >
              {withdrawFeedback.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{withdrawFeedback.message}</span>
            </div>
          )}

          <form onSubmit={handleWithdrawSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Payout Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWithdrawMethod('mpesa')}
                  className={`p-2.5 text-xs font-semibold rounded-xl border flex items-center justify-center gap-2 ${
                    withdrawMethod === 'mpesa'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                      : 'bg-[#141b2d] border-slate-700 text-slate-400'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>M-Pesa B2C</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWithdrawMethod('bank_transfer')}
                  className={`p-2.5 text-xs font-semibold rounded-xl border flex items-center justify-center gap-2 ${
                    withdrawMethod === 'bank_transfer'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                      : 'bg-[#141b2d] border-slate-700 text-slate-400'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Bank Wire</span>
                </button>
              </div>
            </div>

            {withdrawMethod === 'mpesa' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Recipient M-Pesa Phone
                </label>
                <input
                  type="tel"
                  required
                  value={recipientNumber}
                  onChange={(e) => setRecipientNumber(e.target.value)}
                  placeholder="0712345678"
                  className="w-full px-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Select Bank
                  </label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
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
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientNumber}
                    onChange={(e) => setRecipientNumber(e.target.value)}
                    placeholder="Enter account number..."
                    className="w-full px-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-slate-300">Withdrawal Amount (KSh)</span>
                <span className="font-mono text-slate-400">
                  Available: {formatKES(currentBalance.availableBalance)}
                </span>
              </div>
              <input
                type="number"
                required
                min={100}
                max={currentBalance.availableBalance}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="p-3 bg-[#0d1424] border border-slate-800 rounded-xl space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Requested Amount:</span>
                <span className="text-white">{formatKES(withdrawAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Transaction Processing Fee:</span>
                <span className="text-amber-400">{formatKES(withdrawalFee)}</span>
              </div>
              <div className="flex justify-between text-slate-200 border-t border-slate-800 pt-1 font-bold">
                <span>Net Disbursement:</span>
                <span className="text-emerald-400">{formatKES(netDisbursement)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isDemo || currentBalance.availableBalance < withdrawAmount}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Submit Withdrawal Request</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: LEDGER RECORDS */}
      {activeTab === 'ledger' && (
        <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Double-Entry Financial Ledger</h3>
            <span className="text-xs font-mono text-slate-400">
              {transactions.length} immutable records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-800 bg-[#090d16]">
                <tr>
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Transaction Reference</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Channel</th>
                  <th className="py-2.5 px-4 text-right">Amount (KSh)</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {transactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 text-slate-400">
                      {new Date(tx.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-white">
                      {tx.reference}
                    </td>
                    <td className="py-2.5 px-4 capitalize text-slate-300 font-sans">
                      {tx.type.replace('_', ' ')}
                    </td>
                    <td className="py-2.5 px-4 uppercase text-slate-400">
                      {tx.method}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-white">
                      {formatKES(tx.amountKES)}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${
                          tx.status === 'completed'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : tx.status === 'processing'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Integrated PayHero MpesaModal Component */}
      <MpesaModal 
        isOpen={isMpesaModalOpen} 
        onClose={() => setIsMpesaModalOpen(false)} 
      />

    </div>
  );
};