import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Phone,
  ShieldCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const VERIFICATION_FEE_KES = 100;
const POLL_INTERVAL_MS = 4000;
const MAX_POLL_ATTEMPTS = 30;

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
  const [status, setStatus] = useState(() =>
    isAlreadyVerifiedUser ? 'verified' : 'idle'
  );
  const [message, setMessage] = useState(() =>
    isAlreadyVerifiedUser
      ? 'Training fee confirmed and your contributor account is active.'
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
      setMessage('Training fee confirmed and your contributor account is active.');
    }
  }, [isAlreadyVerifiedUser, status]);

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
        });

        if (!isMountedRef.current) return;

        const txStatus = String(response?.status || '').toLowerCase().trim();

        if (response?.verified === true) {
          setStatus('verified');
          setMessage(
            response?.message ||
              'KSh 100 training fee confirmed! Your in-web training modules are now unlocked.'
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
              'M-Pesa prompt was canceled or did not complete. Send a new KSh 100 prompt below.'
          );
          return;
        }

        if (interactive) {
          setStatus('pending_pin');
          setMessage(
            response?.message ||
              'Payment not confirmed yet. Complete the KSh 100 M-Pesa prompt on your phone, then confirm.'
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
      refreshUser,
    ]
  );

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
      setMessage('Training fee confirmed and your contributor account is active.');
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
      });

      if (!isMountedRef.current) return;

      if (response?.alreadyVerified || response?.verified === true) {
        setStatus('verified');
        setMessage(
          response?.message || 'Training fee confirmed and your contributor account is active.'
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
            'M-Pesa prompt sent! Enter your PIN to complete the one-time KSh 100 training fee.'
        );
      } else {
        setStatus('error');
        setMessage(
          response?.message || 'Could not send KSh 100 M-Pesa prompt. Please try again.'
        );
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setStatus('error');
      setMessage(err?.message || 'Network error while initiating M-Pesa payment.');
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
      <div className="flex items-start justify-between gap-3 border-b border-[#e5e5e8] dark:border-[#242428] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#f9572a]/15 border border-[#f9572a]/30 flex items-center justify-center text-[#f9572a] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#121214] dark:text-white">
              {status === 'verified'
                ? 'Training Unlocked'
                : `Training Activation (KSh ${VERIFICATION_FEE_KES})`}
            </h2>
            <p className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93]">
              {status === 'verified'
                ? 'One-time KSh 100 fee confirmed · Tier 2 active'
                : 'One-time M-Pesa fee to unlock in-web AI training'}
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
          {status === 'verified' ? 'UNLOCKED' : `KSh ${VERIFICATION_FEE_KES}`}
        </span>
      </div>

      <div className="p-3 rounded-xl bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] space-y-1 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-[#121214] dark:text-white">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            {status === 'verified' ? 'Tier 2 Access Active' : `KSh ${VERIFICATION_FEE_KES} Once-Off`}
          </span>
        </div>
        <p className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
          {status === 'verified'
            ? 'Your KSh 100 training fee is confirmed. Complete your in-web modules to access task queues.'
            : 'Unlocks in-web training modules and filters out automated spam accounts.'}
        </p>
      </div>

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
              <span>Pay via M-Pesa (KSh {VERIFICATION_FEE_KES})</span>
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
                  <span>I Have Paid — Confirm Payment</span>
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
