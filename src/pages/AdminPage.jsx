import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import { 
  ShieldAlert, 
  Users, 
  Wallet, 
  TrendingUp, 
  Layers, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Lock, 
  Unlock, 
  Receipt,
  FileCheck
} from 'lucide-react';

export const AdminPage = () => {
  const { currentBalance, openPositions, tradeHistory, transactions } = useTrading();
  const { user, kycReview } = useAuth();

  const [searchUser, setSearchUser] = useState('');
  const [activeAdminTab, setActiveAdminTab] = useState('overview');

  // Simulated platform users list
  const [usersList, setUsersList] = useState([
    {
      id: 'usr-ke-882190',
      name: user?.fullName || 'Cheruiyot Kiprono',
      email: user?.email || 'cheruiyote518@gmail.com',
      phone: '+254 712 345 678',
      kyc: user?.kycStatus || 'verified',
      realBalance: 25000,
      isSuspended: false,
    },
    {
      id: 'usr-ke-190283',
      name: 'Faith Mwangi',
      email: 'faith.mwangi@gmail.com',
      phone: '+254 722 998 112',
      kyc: 'verified',
      realBalance: 145000,
      isSuspended: false,
    },
    {
      id: 'usr-ke-548102',
      name: 'Brian Omondi',
      email: 'omondi.brian@yahoo.com',
      phone: '+254 733 445 667',
      kyc: 'pending',
      realBalance: 0,
      isSuspended: false,
    },
    {
      id: 'usr-ke-992104',
      name: 'Mercy Chebet',
      email: 'mercy.chebet@outlook.com',
      phone: '+254 718 554 321',
      kyc: 'unverified',
      realBalance: 0,
      isSuspended: false,
    },
  ]);

  const toggleSuspend = (id) => {
    setUsersList(prev => prev.map(u => u.id === id ? { ...u, isSuspended: !u.isSuspended } : u));
  };

  const approveKYC = (id) => {
    setUsersList(prev => prev.map(u => u.id === id ? { ...u, kyc: 'verified' } : u));
    kycReview(id, 'verified');
  };

  const rejectKYC = (id) => {
    setUsersList(prev => prev.map(u => u.id === id ? { ...u, kyc: 'rejected' } : u));
    kycReview(id, 'rejected');
  };

  const filteredUsers = usersList.filter(u => {
    if (!searchUser.trim()) return true;
    const q = searchUser.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q);
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Administrator Oversight Console
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            System administration, user compliance verification, and financial ledger review.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center p-1 bg-[#0b0f19] border border-slate-800 rounded-xl">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'users', label: 'User Compliance' },
            { id: 'withdrawals', label: 'Withdrawal Approvals' },
            { id: 'trades', label: 'Open Trades Monitor' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveAdminTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeAdminTab === t.id ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeAdminTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400">Total Registered Users</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-white">4,812</div>
              <p className="text-[10px] text-emerald-400 font-mono">+128 this week</p>
            </div>

            <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400">Active Real Traders</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-emerald-400">1,940</div>
              <p className="text-[10px] text-slate-500 font-mono">KYC Level 2 Verified</p>
            </div>

            <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400">Total Deposited Volume</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-white">
                {formatKES(184950000)}
              </div>
              <p className="text-[10px] text-slate-500 font-mono">Via M-Pesa & Bank wires</p>
            </div>

            <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400">Total Disbursed Payouts</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-blue-400">
                {formatKES(124310000)}
              </div>
              <p className="text-[10px] text-slate-500 font-mono">Settled B2C transactions</p>
            </div>
          </div>

          <div className="p-6 bg-[#0e1422] border border-slate-800 rounded-2xl space-y-3">
            <h3 className="text-base font-bold text-white">System Status & Provider Connections</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-3 bg-[#080c14] border border-slate-800 rounded-xl space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">M-Pesa Daraja API:</span>
                  <span className="text-emerald-400 font-bold">OPERATIONAL</span>
                </div>
                <div className="text-slate-500 text-[10px]">Callback latency: 280ms</div>
              </div>

              <div className="p-3 bg-[#080c14] border border-slate-800 rounded-xl space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Synthetic Tick Engine:</span>
                  <span className="text-emerald-400 font-bold">ACTIVE (1000ms)</span>
                </div>
                <div className="text-slate-500 text-[10px]">Zero missed ticks</div>
              </div>

              <div className="p-3 bg-[#080c14] border border-slate-800 rounded-xl space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Broker Execution Bridge:</span>
                  <span className="text-emerald-400 font-bold">SYNCHRONIZED</span>
                </div>
                <div className="text-slate-500 text-[10px]">STP / ECN routing</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS COMPLIANCE TAB */}
      {activeAdminTab === 'users' && (
        <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-bold text-white">User Accounts & KYC Queue</h3>
            <div className="relative max-w-xs w-full">
              <Search className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name, email, or phone..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#090d16] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
                <tr>
                  <th className="py-2.5 px-4">User</th>
                  <th className="py-2.5 px-4">Phone</th>
                  <th className="py-2.5 px-4">KYC Status</th>
                  <th className="py-2.5 px-4 text-right">Real Funds</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                  <th className="py-2.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-sans">
                      <div className="font-bold text-white">{u.name}</div>
                      <div className="text-[11px] text-slate-400">{u.email}</div>
                    </td>
                    <td className="py-2.5 px-4 text-slate-300">{u.phone}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${
                          u.kyc === 'verified'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : u.kyc === 'pending'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {u.kyc}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right text-white font-bold">
                      {formatKES(u.realBalance)}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <span className={`text-[10px] font-bold ${u.isSuspended ? 'text-red-400' : 'text-emerald-400'}`}>
                        {u.isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5 font-sans">
                        {u.kyc === 'pending' && (
                          <>
                            <button
                              onClick={() => approveKYC(u.id)}
                              className="px-2 py-1 text-[10px] bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => rejectKYC(u.id)}
                              className="px-2 py-1 text-[10px] bg-red-600/80 hover:bg-red-600 text-white rounded font-semibold"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => toggleSuspend(u.id)}
                          className={`p-1 rounded ${
                            u.isSuspended ? 'text-emerald-400 hover:bg-emerald-500/20' : 'text-red-400 hover:bg-red-500/20'
                          }`}
                          title={u.isSuspended ? 'Unsuspend' : 'Suspend'}
                        >
                          {u.isSuspended ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WITHDRAWALS APPROVALS TAB */}
      {activeAdminTab === 'withdrawals' && (
        <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-base font-bold text-white">Pending Withdrawal Approvals</h3>
          <p className="text-xs text-slate-400">
            Admins authorize outbound M-Pesa B2C payments following KYC clearance.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#090d16] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
                <tr>
                  <th className="py-2.5 px-4">Reference</th>
                  <th className="py-2.5 px-4">Recipient</th>
                  <th className="py-2.5 px-4">Channel</th>
                  <th className="py-2.5 px-4 text-right">Net Amount</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {transactions.filter(t => t.type === 'withdrawal').map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 text-white font-bold">{tx.reference}</td>
                    <td className="py-2.5 px-4 text-slate-300">{tx.phoneOrAccount || 'Verified'}</td>
                    <td className="py-2.5 px-4 uppercase text-slate-400">{tx.method}</td>
                    <td className="py-2.5 px-4 text-right text-emerald-400 font-bold">
                      {formatKES(tx.netAmountKES)}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 uppercase font-bold">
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

      {/* OPEN TRADES MONITOR TAB */}
      {activeAdminTab === 'trades' && (
        <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-base font-bold text-white">Real-Time Open Market Positions</h3>
          <p className="text-xs text-slate-400">
            Monitor exposure risk across all connected trading clients.
          </p>

          {openPositions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No active open positions on server.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#090d16] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
                  <tr>
                    <th className="py-2.5 px-4">Position ID</th>
                    <th className="py-2.5 px-4">Account</th>
                    <th className="py-2.5 px-4">Instrument</th>
                    <th className="py-2.5 px-4 text-right">Stake (KSh)</th>
                    <th className="py-2.5 px-4 text-right">Unrealized PnL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {openPositions.map(p => (
                    <tr key={p.id} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-4 text-slate-400">{p.id.slice(0, 16)}...</td>
                      <td className="py-2.5 px-4 uppercase font-bold text-white">{p.accountId}</td>
                      <td className="py-2.5 px-4 font-bold text-blue-400 font-sans">{p.symbol}</td>
                      <td className="py-2.5 px-4 text-right text-slate-200">{formatKES(p.stakeKES)}</td>
                      <td
                        className={`py-2.5 px-4 text-right font-bold ${
                          p.unrealizedPnL_KES >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {p.unrealizedPnL_KES >= 0 ? '+' : ''}{formatKES(p.unrealizedPnL_KES)}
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
  );
};