import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  Copy,
  Check,
  CheckCircle2,
  User
} from 'lucide-react';

export const ProfilePage = () => {
  const { user, updateProfile, toggleTwoFactor } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || user?.full_name || 'Enock Cheruiyot');
  const [phone, setPhone] = useState(user?.phone || '+254 719 484 747');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  const handleUpdate = (e) => {
    e.preventDefault();
    updateProfile({ fullName, phone });
    setSuccessMsg('Profile information updated successfully.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText('JBSWY3DPEHPK3PXP');
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const displayName = user?.fullName || user?.full_name || 'Enock Cheruiyot';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'AL';

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Account Profile &amp; Security
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your contributor details, credentials, and two-factor authentication safeguards.
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Profile Overview Card */}
      <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl flex flex-col sm:flex-row items-center gap-5 shadow-sm transition-colors duration-200">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-600 dark:text-[#FACC15] font-extrabold text-xl sm:text-2xl tracking-tight shrink-0 shadow-sm">
          {initials || <User className="w-8 h-8" />}
        </div>

        <div className="space-y-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{displayName}</h2>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-bold">
              KYC Level 2 Verified
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 font-mono">{user?.email || 'cheruiyote518@gmail.com'}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">Contributor ID: {user?.id || 'usr-ke-882190'}</p>
        </div>
      </div>

      {/* Edit Details Form */}
      <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm transition-colors duration-200">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Personal Information</h3>
        
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-[#FACC15] shadow-sm transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                M-Pesa Registered Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs font-medium font-mono bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-[#FACC15] shadow-sm transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Country of Residence
              </label>
              <input
                type="text"
                disabled
                value={user?.country || 'Kenya'}
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-slate-100/80 dark:bg-[#0B101D] border border-slate-200/80 dark:border-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Date of Birth
              </label>
              <input
                type="date"
                disabled
                value={user?.dateOfBirth || '2003-01-01'}
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-slate-100/80 dark:bg-[#0B101D] border border-slate-200/80 dark:border-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 cursor-not-allowed font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      </div>

      {/* Two-Factor Authentication Security */}
      <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm transition-colors duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-600 dark:text-[#FACC15] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Two-Factor Authentication (2FA)</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Protect your account and M-Pesa payouts from unauthorized access using Google Authenticator.
            </p>
          </div>

          <button
            onClick={toggleTwoFactor}
            className={`px-4 py-2.5 text-xs font-bold rounded-2xl border transition-colors shrink-0 cursor-pointer ${
              user?.twoFactorEnabled
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                : 'bg-slate-100 dark:bg-[#161F33] hover:bg-slate-200/80 dark:hover:bg-[#1E293B] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            {user?.twoFactorEnabled ? '2FA Enabled' : 'Enable 2FA'}
          </button>
        </div>

        {user?.twoFactorEnabled && (
          <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-3 text-xs shadow-sm">
            <div className="text-slate-800 dark:text-slate-200 font-bold">Configured TOTP Authenticator Key:</div>
            <div className="flex items-center justify-between p-3 bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              <span>JBSW Y3DP EHPK 3PXP</span>
              <button
                onClick={handleCopySecret}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Copy secret key"
              >
                {copiedKey ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Codes are refreshed every 30 seconds. Required during withdrawals above KSh 50,000.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};