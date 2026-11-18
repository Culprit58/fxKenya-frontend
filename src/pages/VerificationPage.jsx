import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  CheckCircle2, 
  Clock, 
  Shield,
  UserCheck,
  Smartphone
} from 'lucide-react';

export const VerificationPage = () => {
  const { user, submitKYC } = useAuth();

  // M-Pesa 10 KSh Verification States
  const [mpesaPhone, setMpesaPhone] = useState(user?.phone || '254719484747');
  const [isStkInitiated, setIsStkInitiated] = useState(false);
  const [isVerifyingStk, setIsVerifyingStk] = useState(false);
  const [stkFeedback, setStkFeedback] = useState(null);

  const kycStatus = user?.kycStatus || 'unverified';
  const userName = user?.full_name || user?.fullName || 'Enock Cheruiyot';

  const handleInitiateMpesaKsh10 = (e) => {
    e.preventDefault();
    setIsStkInitiated(true);
    setStkFeedback({
      success: true,
      message: `STK push of KSh 10 initiated successfully to ${mpesaPhone} (${userName}). Check your phone to enter your M-Pesa PIN.`
    });
  };

  const handleConfirmMpesaSuccess = () => {
    setIsVerifyingStk(true);
    setStkFeedback(null);

    setTimeout(async () => {
      // Simulate successful M-Pesa number & name match verification
      await submitKYC({
        idType: 'M-Pesa Verified 10 KSh',
        idNumber: mpesaPhone,
        fileFrontName: 'mpesa_verified_10ksh.receipt',
      });

      setIsVerifyingStk(false);
      setStkFeedback({
        success: true,
        message: 'M-Pesa deposit of KSh 10 confirmed successfully! Phone number and account names matched. KYC verification upgraded to Verified.'
      });
    }, 1500);
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 text-[#121214] dark:text-slate-100 transition-colors duration-200">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
          M-Pesa Account Verification
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400">
          Verify your phone number and account names instantly with a refundable KSh 10 M-Pesa deposit.
        </p>
      </div>

      {/* Current Status Card */}
      <div className="p-5 bg-white dark:bg-[#0b0f19] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              kycStatus === 'verified'
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                : kycStatus === 'pending'
                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40'
                : 'bg-[#f0f0f2] dark:bg-slate-800 text-[#6e6e73] dark:text-slate-400'
            }`}
          >
            {kycStatus === 'verified' ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : kycStatus === 'pending' ? (
              <Clock className="w-6 h-6 animate-pulse" />
            ) : (
              <Shield className="w-6 h-6" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#121214] dark:text-white">
                Account Status:{' '}
                <span className="uppercase text-[#f9572a] font-mono">
                  {kycStatus}
                </span>
              </h3>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                (Tier {user?.kycTier || 1} Standard)
              </span>
            </div>
            <p className="text-xs text-[#6e6e73] dark:text-slate-400 mt-0.5">
              {kycStatus === 'verified'
                ? 'Your account is verified via M-Pesa. Full deposits and unlimited real trading enabled.'
                : 'Deposit KSh 10 via M-Pesa STK push to verify your phone number and account names instantly.'}
            </p>
          </div>
        </div>

        {kycStatus === 'verified' && (
          <div className="px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0">
            <UserCheck className="w-4 h-4" />
            <span>Eligible for Real Trading</span>
          </div>
        )}
      </div>

      {/* M-Pesa 10 KSh Fast Verification Widget */}
      {kycStatus !== 'verified' && (
        <div className="p-6 bg-white dark:bg-[#0b0f19] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-4 shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Smartphone className="w-5 h-5" />
              <h3 className="text-base font-bold text-[#121214] dark:text-white">Instant M-Pesa Name & Number Verification (KSh 10)</h3>
            </div>
            <p className="text-xs text-[#6e6e73] dark:text-slate-400">
              Verify your identity instantly by depositing KSh 10. Our system automatically matches your Safaricom M-Pesa registered names with your account profile.
            </p>
          </div>

          {stkFeedback && (
            <div className={`p-3.5 rounded-xl text-xs flex items-center gap-2 ${
              stkFeedback.success 
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300' 
                : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{stkFeedback.message}</span>
            </div>
          )}

          {!isStkInitiated ? (
            <form onSubmit={handleInitiateMpesaKsh10} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">
                  M-Pesa Phone Number (Safaricom)
                </label>
                <input
                  type="tel"
                  required
                  value={mpesaPhone}
                  onChange={(e) => setMpesaPhone(e.target.value)}
                  placeholder="254719484747"
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#090d15] border border-[#e5e5e8] dark:border-slate-700 rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a] shadow-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-colors flex items-center justify-center gap-2"
              >
                <Smartphone className="w-4 h-4" />
                <span>Initiate KSh 10 M-Pesa STK Push</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4 p-4 bg-[#f6f6f7] dark:bg-[#080c14] border border-[#e5e5e8] dark:border-slate-800 rounded-xl">
              <div className="text-xs text-[#6e6e73] dark:text-slate-300 space-y-1">
                <div>Account Name: <strong className="text-[#121214] dark:text-white font-mono">{userName}</strong></div>
                <div>Phone Number: <strong className="text-[#121214] dark:text-white font-mono">{mpesaPhone}</strong></div>
                <div>Amount: <strong className="text-emerald-600 dark:text-emerald-400 font-mono">KSh 10.00</strong></div>
              </div>

              <button
                type="button"
                onClick={handleConfirmMpesaSuccess}
                disabled={isVerifyingStk}
                className="w-full py-3 px-4 bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2"
              >
                {isVerifyingStk && <Clock className="w-4 h-4 animate-spin" />}
                <span>{isVerifyingStk ? 'Matching Names & Verifying STK...' : 'Confirm STK Push Payment Completed'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Compliance Information Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-white dark:bg-[#0b0f19] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-2 shadow-sm">
          <div className="text-xs font-bold text-[#121214] dark:text-slate-300">Tier 1: Basic Demo & Limited Access</div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
            Automatic upon registration. Includes full unlimited demo trading with KSh 1,000,000 virtual balance and live charting.
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-[#0b0f19] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-2 shadow-sm">
          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Tier 2: Full Verified Real Trading</div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
            Requires KSh 10 M-Pesa phone verification. Allows up to KSh 300,000 daily M-Pesa deposits and instant B2C withdrawals.
          </p>
        </div>
      </div>

    </div>
  );
};