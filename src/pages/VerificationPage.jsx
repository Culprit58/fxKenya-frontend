import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { PhoneVerificationCard } from '../components/auth/PhoneVerificationCard';
import { ReferralShareCard } from '../components/referrals/ReferralShareCard';
import {
  CheckCircle2,
  Clock,
  Shield,
  UserCheck,
  Loader2,
} from 'lucide-react';

export const VerificationPage = () => {
  const { user, submitKYC, updateProfile } = useAuth();
  const [localVerified, setLocalVerified] = useState(false);
  const [isSyncingVerification, setIsSyncingVerification] = useState(false);

  const isAlreadyVerifiedOnProfile = Boolean(
    user?.phone_verified === true ||
      user?.phoneVerified === true ||
      String(user?.kyc_status || user?.kycStatus || '').toLowerCase() === 'verified'
  );

  useEffect(() => {
    if (isAlreadyVerifiedOnProfile) {
      setLocalVerified(true);
    }
  }, [isAlreadyVerifiedOnProfile]);

  const isVerified = localVerified || isAlreadyVerifiedOnProfile;

  const rawKycStatus = String(
    user?.kyc_status || user?.kycStatus || 'unverified'
  ).toLowerCase();

  const kycStatus = isVerified
    ? 'verified'
    : rawKycStatus === 'pending'
    ? 'pending'
    : 'unverified';

  const userName = user?.full_name || user?.fullName || 'FX Kenya Trader';
  const referralCode =
    user?.referral_code ||
    user?.referralCode ||
    (user?.uid ? `FXKE-${user.uid}` : user?.id ? `FXKE-${user.id}` : 'FXKE-INVITE');

  const verifiedReferralsCount = Number(
    user?.verified_referrals_count ?? user?.verifiedReferralsCount ?? 0
  );
  const referralEarningsKES = Number(
    user?.referral_balance_kes ??
      user?.referral_earnings_kes ??
      user?.referralEarningsKES ??
      0
  );

  const handleVerificationCompleted = useCallback(
    async (apiResponse) => {
      setLocalVerified(true);
      setIsSyncingVerification(true);

      const verifiedPhone = apiResponse?.phone || user?.phone || '';
      const receipt =
        apiResponse?.mpesa_receipt || 'mpesa_verified_21ksh.receipt';

      try {
        if (typeof updateProfile === 'function') {
          await updateProfile({
            phone_verified: true,
            phoneVerified: true,
            kyc_status: 'verified',
            kycStatus: 'verified',
            kyc_tier: 2,
            kycTier: 2,
            verified_phone: verifiedPhone,
          });
        } else if (typeof submitKYC === 'function') {
          await submitKYC({
            idType: 'M-Pesa Verified KSh 21',
            idNumber: verifiedPhone,
            fileFrontName: receipt,
          });
        }
      } finally {
        setIsSyncingVerification(false);
      }
    },
    [submitKYC, updateProfile, user?.phone]
  );

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 text-[#121214] dark:text-slate-100 transition-colors duration-200">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
          M-Pesa Account Verification
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400">
          Complete your KSh 21 (fully refundable) M-Pesa Number verification to unlock your Ksh 150 reward, full trading access, and rewards per every successful referral.
        </p>
      </div>

      {/* Current Status Card */}
      <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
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
            {isSyncingVerification ? (
              <Loader2 className="w-6 h-6 animate-spin text-[#f9572a]" />
            ) : kycStatus === 'verified' ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : kycStatus === 'pending' ? (
              <Clock className="w-6 h-6 animate-pulse" />
            ) : (
              <Shield className="w-6 h-6" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-[#121214] dark:text-white">
                Account Status:{' '}
                <span className="uppercase text-[#f9572a] font-mono">
                  {kycStatus}
                </span>
              </h3>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                (Tier {kycStatus === 'verified' ? 2 : user?.kycTier || user?.kyc_tier || 1} Standard)
              </span>
            </div>
            <p className="text-xs text-[#6e6e73] dark:text-slate-400 mt-0.5">
              {kycStatus === 'verified'
                ? `${userName} — Your phone is verified via M-Pesa. Joining bonus and real trading are active.`
                : isSyncingVerification
                ? 'Finalizing your verified account status...'
                : 'Pay KSh 21 (refundable) via M-Pesa STK push to verify your phone number and get Ksh 150 reward.'}
            </p>
          </div>
        </div>

        {kycStatus === 'verified' && (
          <div className="px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0">
            <UserCheck className="w-4 h-4" />
            <span>Verified • Eligible for Real Trading</span>
          </div>
        )}
      </div>

      {/* Main Action Grid: Verification Form (only if not yet verified) + Referral Share Card */}
      <div className={`grid grid-cols-1 ${!isVerified ? 'lg:grid-cols-2' : ''} gap-5 items-start`}>
        {!isVerified && (
          <PhoneVerificationCard
            initialPhone={user?.verified_phone || user?.phone || ''}
            onVerifiedSuccess={handleVerificationCompleted}
          />
        )}

        <ReferralShareCard
          referralCode={referralCode}
          verifiedReferralsCount={verifiedReferralsCount}
          earnedKES={referralEarningsKES}
        />
      </div>

      {/* Compliance Information Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-2 shadow-sm">
          <div className="text-xs font-bold text-[#121214] dark:text-slate-300">
            Tier 1: Basic Demo & Limited Access
          </div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
            Automatic upon registration. Includes unlimited demo trading with KSh 100,000 virtual balance and live market charts.
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 rounded-2xl space-y-2 shadow-sm">
          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Tier 2: Verified Real Trading & Joining Bonus
          </div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
            Unlocked upon KSh 21 M-Pesa phone verification. Activates your new-user trading bonus, M-Pesa deposits/withdrawals, and referral commissions.
          </p>
        </div>
      </div>
    </div>
  );
};
