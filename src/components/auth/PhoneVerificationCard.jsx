import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Phone,
  ShieldCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Users,
  RotateCcw,
} from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getStoredReferralCode } from '../../hooks/useReferralTracker';

const VERIFICATION_FEE_KES = 99;
const POLL_INTERVAL_MS = 4000;
const MAX_POLL_ATTEMPTS = 30; // ~2 minutes

const FAILED_STATUS_SET = new Set([
  'cancelled',
  'canceled',
  'failed',
  'fail',
  'rejected',
  'expired',
  'timeout',
  'timed_out',
]);

/**
 * Normalizes Kenyan phone inputs into 2547XXXXXXXX or 2541XXXXXXXX
 */
export const normalizeKenyanPhone = (rawInput = '') => {
  const digitsOnly = rawInput.replace(/\D/g, '');
  if (digitsOnly.startsWith('254') && digitsOnly.length === 12) {
    return digitsOnly;
  }
  if (digitsOnly.startsWith('0') && digitsOnly.length === 10) {
    return `254${digitsOnly.slice(1)}`;
  }
  if ((digitsOnly.startsWith('7') || digitsOnly.startsWith('1')) && digitsOnly.length === 9) {
    return `254${digitsOnly}`;
  }
  return digitsOnly;
};

export const PhoneVerificationCard = ({
  initialPhone = '',
  onVerifiedSuccess,
}) => {
  const { user, refreshUser } = useAuth() || {};

  const isAlreadyVerifiedUser = Boolean(
    user?.phone_verified ||
      user?.phoneVerified ||
      String(user?.kyc_status || user?.kycStatus || '').toLowerCase() === 'verified'
  );

  const defaultPhone =
    initialPhone ||
    user?.verified_phone ||
    user?.phone ||
    '';

  const [phoneInput, setPhoneInput] = useState(defaultPhone);
  const [referralCode, setReferralCode] = useState(
    () => getStoredReferralCode() || user?.referred_by_code || ''
  );
  const [status, setStatus] = useState(() =>
    isAlreadyVerifiedUser ? 'verified' : 'idle'
  ); // 'idle' | 'initiating' | 'pending_pin' | 'verifying' | 'verified' | 'error'
  const [message, setMessage] = useState(() =>
    isAlreadyVerifiedUser
      ? 'Your phone number is already verified and your account is active.'
      : ''
  );
  const [checkoutRequestId, setCheckoutRequestId] = useState('');

  const isMountedRef = useRef(true);
  const pollCountRef = useRef(0);
  const verifiedCallbackFiredRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!phoneInput && defaultPhone) {
      setPhoneInput(defaultPhone);
    }
  }, [defaultPhone, phoneInput]);

  useEffect(() => {
    if (isAlreadyVerifiedUser && status !== 'verified') {
      setStatus('verified');
      setMessage('Your phone number is already verified and your account is active.');
    }
  }, [isAlreadyVerifiedUser, status]);

  useEffect(() => {
    const savedRef = getStoredReferralCode();
    if (savedRef && !referralCode) {
      setReferralCode(savedRef);
    }
  }, [referralCode]);

  const formattedPhone = normalizeKenyanPhone(phoneInput);
  const isValidKenyanPhone = /^254[17]\d{8}$/.test(formattedPhone);

  const queryVerificationStatus = useCallback(
    async ({ interactive = false } = {}) => {
      if (!isValidKenyanPhone) return;

      if (interactive && isMountedRef.current) {
        setMessage('');
        setStatus('verifying');
      }

      try {
        const response = await API.post('/auth/verify-phone/status', {
          phone: formattedPhone,
          checkout_request_id: checkoutRequestId || undefined,
          referral_code: referralCode.trim() || null,
        });

        if (!isMountedRef.current) return;

        const txStatus = String(response?.status || '').toLowerCase().trim();

        // Strictly require verified === true so canceled, failed, or pending transactions never pass
        if (response?.verified === true) {
          setStatus('verified');
          setMessage(
            response?.message ||
              'Phone number verified! Your account and joining bonus are now active.'
          );
          if (typeof refreshUser === 'function') {
            refreshUser();
          }
          if (onVerifiedSuccess && !verifiedCallbackFiredRef.current) {
            verifiedCallbackFiredRef.current = true;
            onVerifiedSuccess(response);
          }
          return;
        }

        if (FAILED_STATUS_SET.has(txStatus)) {
          setStatus('error');
          setMessage(
            response?.message ||
              'M-Pesa verification was canceled or did not complete. You can send a new KSh 99 prompt below.'
          );
          return;
        }

        if (interactive) {
          setStatus('pending_pin');
          setMessage(
            response?.message ||
              'Payment not confirmed yet. Complete the KSh 99 M-Pesa prompt on your phone, then click Confirm Verification.'
          );
        }
      } catch (err) {
        if (!isMountedRef.current) return;
        if (interactive) {
          setStatus('pending_pin');
          setMessage(
            err?.message || 'Still waiting for M-Pesa confirmation. Try again in a moment.'
          );
        }
      }
    },
    [
      checkoutRequestId,
      formattedPhone,
      isValidKenyanPhone,
      onVerifiedSuccess,
      referralCode,
      refreshUser,
    ]
  );

  // Auto-poll while waiting for the user to enter their M-Pesa PIN
  useEffect(() => {
    if (status !== 'pending_pin' || !isValidKenyanPhone) {
      return undefined;
    }

    pollCountRef.current = 0;
    const intervalId = setInterval(() => {
      pollCountRef.current += 1;
      if (pollCountRef.current > MAX_POLL_ATTEMPTS) {
        clearInterval(intervalId);
        return;
      }
      queryVerificationStatus({ interactive: false });
    }, POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [status, isValidKenyanPhone, queryVerificationStatus]);

  const handleInitiateVerification = async (e) => {
    e.preventDefault();
    setMessage('');
    verifiedCallbackFiredRef.current = false;

    if (isAlreadyVerifiedUser) {
      setStatus('verified');
      setMessage('Your phone number is already verified.');
      return;
    }

    if (!isValidKenyanPhone) {
      setStatus('error');
      setMessage('Enter a valid Kenyan M-Pesa number (e.g., 0712 345 678 or 254712345678).');
      return;
    }

    setStatus('initiating');
    try {
      const response = await API.post('/auth/verify-phone/stk-push', {
        phone: formattedPhone,
        amount_kes: VERIFICATION_FEE_KES,
        referral_code: referralCode.trim() || null,
      });

      if (!isMountedRef.current) return;

      if (response?.alreadyVerified || response?.verified === true) {
        setStatus('verified');
        setMessage(
          response?.message || 'Phone number is already verified.'
        );
        if (typeof refreshUser === 'function') {
          refreshUser();
        }
        if (onVerifiedSuccess && !verifiedCallbackFiredRef.current) {
          verifiedCallbackFiredRef.current = true;
          onVerifiedSuccess(response);
        }
        return;
      }

      if (response?.success) {
        setCheckoutRequestId(
          response.checkout_request_id || response.CheckoutRequestID || response.reference || ''
        );
        setStatus('pending_pin');
        setMessage(
          response.message ||
            'M-Pesa prompt sent! Enter your PIN on your phone to complete KSh 99 verification.'
        );
      } else {
        setStatus('error');
        setMessage(
          response?.message || 'Could not send KSh 99 M-Pesa prompt. Please try again.'
        );
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setStatus('error');
      setMessage(err?.message || 'Network error while initiating M-Pesa verification.');
    }
  };

  const handleCheckPaymentStatus = async () => {
    await queryVerificationStatus({ interactive: true });
  };

  const handleResetPrompt = () => {
    verifiedCallbackFiredRef.current = false;
    setCheckoutRequestId('');
    setMessage('');
    setStatus('idle');
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl p-4 sm:p-5 text-[#121214] dark:text-slate-100 shadow-sm space-y-4 transition-colors duration-200">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#e5e5e8] dark:border-[#242428] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#f9572a]/15 border border-[#f9572a]/30 flex items-center justify-center text-[#f9572a] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#121214] dark:text-white">
              {status === 'verified'
                ? 'Phone Verified'
                : `Phone Verification (KSh ${VERIFICATION_FEE_KES})`}
            </h2>
            <p className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93]">
              {status === 'verified'
                ? 'Anti-fraud check complete · Account & bonuses active'
                : 'Anti-fraud M-Pesa check to unlock trading & bonuses'}
            </p>
          </div>
        </div>
        <span
          className={`px-2 py-1 text-[10px] font-mono font-bold rounded-lg border shrink-0 ${
            status === 'verified'
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40'
              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
          }`}
        >
          {status === 'verified' ? 'VERIFIED' : `KSh ${VERIFICATION_FEE_KES}`}
        </span>
      </div>

      {/* Value & Bonus Callout */}
      <div className="p-3 rounded-xl bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] space-y-1.5 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-[#121214] dark:text-white">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            {status === 'verified' ? 'Verification Benefits Active' : `Why KSh ${VERIFICATION_FEE_KES}?`}
          </span>
        </div>
        <p className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
          {status === 'verified'
            ? 'Your M-Pesa number is confirmed. You will not be prompted again for KSh 21 verification.'
            : 'Prevents fake accounts and bot abuse while activating your new-user joining bonus and full FX Kenya terminal access.'}
        </p>
      </div>

      {/* Active Referral Code Banner / Input */}
      {status !== 'verified' && (
        <div className="space-y-1.5">
          <label className="flex items-center justify-between text-[11px] font-semibold text-[#121214] dark:text-slate-300">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#f9572a]" />
              <span>Referral Code (Optional)</span>
            </span>
            {referralCode && (
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                Applied
              </span>
            )}
          </label>
          <input
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value)}
            placeholder="e.g. ENOCK58"
            disabled={status === 'initiating' || status === 'verifying'}
            className="w-full px-3 py-2 text-xs font-mono bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a]"
          />
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleInitiateVerification} className="space-y-3.5">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label
              htmlFor="mpesa-verify-phone"
              className="font-semibold text-[#121214] dark:text-slate-300"
            >
              M-Pesa Phone Number
            </label>
            {isValidKenyanPhone && (
              <span className="text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93]">
                {formattedPhone}
              </span>
            )}
          </div>
          <div className="relative">
            <Phone className="w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="mpesa-verify-phone"
              type="tel"
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="0712 345 678 or 254712345678"
              disabled={status === 'initiating' || status === 'verifying' || status === 'verified'}
              className="w-full pl-9 pr-3 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white focus:outline-none focus:border-[#f9572a]"
            />
          </div>
        </div>

        {/* Status / Feedback Box */}
        {message && (
          <div
            className={`p-3 rounded-xl text-xs flex items-start gap-2 leading-relaxed ${
              status === 'verified'
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : status === 'error'
                ? 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
                : 'bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200'
            }`}
          >
            {status === 'verified' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : status === 'pending_pin' || status === 'verifying' ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{message}</span>
          </div>
        )}

        {/* Action Buttons */}
        {status !== 'verified' && (
          <button
            type="submit"
            disabled={status === 'initiating' || status === 'verifying'}
            className="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-60 transition-all shadow-lg shadow-[#f9572a]/20 flex items-center justify-center gap-2"
          >
            {status === 'initiating' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending KSh {VERIFICATION_FEE_KES} Prompt...</span>
              </>
            ) : (
              <span>Verify via M-Pesa (KSh {VERIFICATION_FEE_KES})</span>
            )}
          </button>
        )}

        {(status === 'pending_pin' || status === 'verifying' || status === 'error') && (
          <div className="flex flex-col sm:flex-row gap-2">
            {status !== 'error' && (
              <button
                type="button"
                onClick={handleCheckPaymentStatus}
                disabled={status === 'verifying'}
                className="flex-1 py-2.5 px-4 rounded-xl font-bold text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] hover:bg-[#e5e5e8] dark:hover:bg-[#242428] text-[#121214] dark:text-white border border-[#e5e5e8] dark:border-[#242428] transition-colors flex items-center justify-center gap-2"
              >
                {status === 'verifying' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#f9572a]" />
                    <span>Checking M-Pesa Confirmation...</span>
                  </>
                ) : (
                  <span>I Have Paid — Confirm Verification</span>
                )}
              </button>
            )}

            {checkoutRequestId && status !== 'verifying' && (
              <button
                type="button"
                onClick={handleResetPrompt}
                className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-[#f6f6f7] dark:bg-[#1c1c1f] hover:bg-[#e5e5e8] dark:hover:bg-[#242428] text-[#6e6e73] dark:text-slate-300 border border-[#e5e5e8] dark:border-[#242428] flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Prompt</span>
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
};
