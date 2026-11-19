import React, { useState } from 'react';
import { Copy, CheckCircle2, Share2, Gift, Wallet, ArrowUpRight } from 'lucide-react';
import { formatKES } from '../../data/markets';
import API from '../../services/api';

const REFERRAL_REWARD_KES = 5;
const DEFAULT_MIN_CLAIM_KES = 100;

export const ReferralShareCard = ({
  referralCode = 'FXKE-USER',
  verifiedReferralsCount = 0,
  earnedKES = 0,
  minClaimKES = DEFAULT_MIN_CLAIM_KES,
  onClaimSuccess
}) => {
  const [copied, setCopied] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimFeedback, setClaimFeedback] = useState(null);
  const [currentEarned, setCurrentEarned] = useState(Number(earnedKES) || 0);

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://fxkenya-com.onrender.com';

  const inviteUrl = `${origin}/register?ref=${encodeURIComponent(referralCode)}`;
  const displayedEarnings =
    currentEarned > 0 ? currentEarned : Number(verifiedReferralsCount || 0) * REFERRAL_REWARD_KES;
  const canClaim = displayedEarnings >= minClaimKES;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join FX Kenya',
          text: `Verify via M-Pesa (KSh 21) and start trading on FX Kenya using my referral link: ${inviteUrl}`,
          url: inviteUrl
        });
      } catch {
        // User cancelled native share sheet
      }
    } else {
      handleCopy();
    }
  };

  const handleClaimReferralBonus = async () => {
    if (!canClaim || claiming) return;
    setClaiming(true);
    setClaimFeedback(null);

    try {
      const res = await API.post('/wallet/claim-referral-bonus', {});
      if (res?.success) {
        setCurrentEarned(0);
        setClaimFeedback({
          success: true,
          message: res.message || 'Referral earnings transferred to your real trading wallet.'
        });
        if (onClaimSuccess) {
          onClaimSuccess(res);
        }
      } else {
        setClaimFeedback({
          success: false,
          message: res?.message || 'Unable to claim referral bonus yet.'
        });
      }
    } catch (err) {
      setClaimFeedback({
        success: false,
        message: err?.message || 'Network error while claiming referral earnings.'
      });
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl p-4 sm:p-5 text-[#121214] dark:text-slate-100 shadow-sm space-y-4 transition-colors duration-200">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#e5e5e8] dark:border-[#242428] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <Gift className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#121214] dark:text-white">
              Refer & Earn KSh {REFERRAL_REWARD_KES}
            </h3>
            <p className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93]">
              Credited automatically once your referral completes KSh 21 verification
            </p>
          </div>
        </div>
        <span className="px-2 py-1 text-[10px] font-mono font-bold rounded-lg bg-[#f9572a]/10 text-[#f9572a] border border-[#f9572a]/30 shrink-0">
          +KSh {REFERRAL_REWARD_KES}/ref
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3 rounded-xl bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428]">
          <div className="text-[10px] uppercase tracking-wider text-[#6e6e73] dark:text-[#8e8e93]">
            Verified Referrals
          </div>
          <div className="text-base font-mono font-bold text-[#121214] dark:text-white mt-0.5">
            {verifiedReferralsCount}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428]">
          <div className="text-[10px] uppercase tracking-wider text-[#6e6e73] dark:text-[#8e8e93]">
            Referral Balance
          </div>
          <div className="text-base font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {formatKES(displayedEarnings)}
          </div>
        </div>
      </div>

      {/* Invite Link Box */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold text-[#6e6e73] dark:text-[#8e8e93]">
          Your Referral Link
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={inviteUrl}
            aria-label="Your Referral Link"
            className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-slate-200 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-[#f9572a] hover:bg-[#e0461b] text-white transition-colors flex items-center gap-1.5 shrink-0"
          >
            {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            title="Share referral link"
            className="p-2 rounded-xl bg-[#f6f6f7] dark:bg-[#1c1c1f] hover:bg-[#e5e5e8] dark:hover:bg-[#242428] border border-[#e5e5e8] dark:border-[#242428] text-[#121214] dark:text-white transition-colors shrink-0"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Claim to Real Trading Balance */}
      <div className="pt-1 border-t border-[#e5e5e8] dark:border-[#242428] space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#6e6e73] dark:text-[#8e8e93]">
          <span className="flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5 text-emerald-500" />
            <span>Min. transfer to Real Wallet: {formatKES(minClaimKES)}</span>
          </span>
          <span className="font-mono">
            {Math.min(100, Math.round((displayedEarnings / minClaimKES) * 100))}%
          </span>
        </div>

        <button
          type="button"
          onClick={handleClaimReferralBonus}
          disabled={!canClaim || claiming}
          className="w-full py-2.5 px-3.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white transition-colors flex items-center justify-center gap-1.5"
        >
          <span>
            {claiming
              ? 'Transferring to Real Wallet...'
              : canClaim
              ? `Transfer ${formatKES(displayedEarnings)} to Real Wallet`
              : `Earn ${formatKES(Math.max(0, minClaimKES - displayedEarnings))} more to transfer`}
          </span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        {claimFeedback && (
          <div
            className={`p-2.5 rounded-xl text-xs ${
              claimFeedback.success
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            {claimFeedback.message}
          </div>
        )}
      </div>
    </div>
  );
};