import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Lock, 
  ShieldCheck, 
  Key, 
  Smartphone, 
  Mail, 
  Calendar, 
  Globe, 
  CheckCircle2, 
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';

export const ProfilePage = () => {
  const { user, updateProfile, toggleTwoFactor } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || 'Cheruiyot Kiprono');
  const [phone, setPhone] = useState(user?.phone || '+254 712 345 678');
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

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Account Profile & Security
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Manage your personal details, credentials, and two-factor authentication safeguards.
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Profile Overview Card */}
      <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-center gap-5">
        <img
          src={user?.avatarUrl || '/src/assets/images/user_avatar_trader_1794471986547.jpg'}
          alt={user?.fullName || 'Trader'}
          referrerPolicy="no-referrer"
          className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-500/50 shadow-md"
        />

        <div className="space-y-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-lg font-bold text-white">{user?.fullName || 'Cheruiyot Kiprono'}</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              KYC Level 2 Verified
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono">{user?.email || 'cheruiyote518@gmail.com'}</p>
          <p className="text-xs text-slate-500 font-mono">Trader ID: {user?.id || 'usr-ke-882190'}</p>
        </div>
      </div>

      {/* Edit Details Form */}
      <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
        <h3 className="text-base font-bold text-white">Personal Information</h3>
        
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                M-Pesa Registered Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Country of Residence
              </label>
              <input
                type="text"
                disabled
                value={user?.country || 'Kenya'}
                className="w-full px-3 py-2 text-xs bg-[#0e1422] border border-slate-800 rounded-lg text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                disabled
                value={user?.dateOfBirth || '1998-05-14'}
                className="w-full px-3 py-2 text-xs bg-[#0e1422] border border-slate-800 rounded-lg text-slate-400 cursor-not-allowed font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-md transition-colors"
          >
            Save Changes
          </button>
        </form>
      </div>

      {/* Two-Factor Authentication Security */}
      <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
              <h3 className="text-base font-bold text-white">Two-Factor Authentication (2FA)</h3>
            </div>
            <p className="text-xs text-slate-400">
              Protect your account from unauthorized withdrawal attempts and trades using Google Authenticator.
            </p>
          </div>

          <button
            onClick={toggleTwoFactor}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-colors ${
              user?.twoFactorEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {user?.twoFactorEnabled ? '2FA Enabled' : 'Enable 2FA'}
          </button>
        </div>

        {user?.twoFactorEnabled && (
          <div className="p-4 bg-[#090d15] border border-slate-800 rounded-xl space-y-3 text-xs">
            <div className="text-slate-300 font-semibold">Configured TOTP Authenticator Key:</div>
            <div className="flex items-center justify-between p-2.5 bg-black border border-slate-800 rounded-lg font-mono text-emerald-400">
              <span>JBSW Y3DP EHPK 3PXP</span>
              <button
                onClick={handleCopySecret}
                className="p-1 hover:text-white transition-colors"
                title="Copy secret key"
              >
                {copiedKey ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Codes are refreshed every 30 seconds. Required during withdrawals above KSh 50,000.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};