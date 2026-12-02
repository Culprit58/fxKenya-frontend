import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import {
  CheckCircle2,
  Clock,
  Shield,
  UserCheck,
  Loader2,
  BookOpen,
  Mic,
  Languages,
  FileAudio,
  Sparkles,
  Phone,
  AlertCircle,
} from 'lucide-react';

const TRAINING_MODULES = [
  {
    icon: BookOpen,
    title: 'In-Web Calibration & Guidelines',
    description:
      'Review formatting standards, dialect rules, and quality checks through interactive examples before starting live queues.',
  },
  {
    icon: Mic,
    title: 'Voice Prompts & Speech',
    description:
      'Record natural spoken prompts and pronunciation samples in native languages.',
  },
  {
    icon: Languages,
    title: 'Translation, Idioms & Tone',
    description:
      'Localize sentences, document cultural proverbs, and label tone or speaker intent.',
  },
  {
    icon: FileAudio,
    title: 'Transcription & AI Grading',
    description:
      'Transcribe native audio clips and score AI-generated responses for grammar and naturalness.',
  },
];

const ACTIVATION_STEPS = [
  {
    step: '01',
    title: 'Pay One-Time KSh 100 via M-Pesa',
    detail:
      'Enter your M-Pesa number and approve the KSh 100 STK prompt to activate your training seat.',
  },
  {
    step: '02',
    title: 'Complete In-Web Training',
    detail:
      'Finish the short module guidelines and qualification checks inside the workspace.',
  },
  {
    step: '03',
    title: 'Submit Tasks & Earn in KSh',
    detail:
      'Claim eligible native-language AI tasks and withdraw approved earnings via M-Pesa.',
  },
];

const normalizeKenyanPhone = (raw = '') => {
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('254') && digits.length === 12) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `254${digits.slice(1)}`;
  if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) {
    return `254${digits}`;
  }
  return digits;
};

export const VerificationPage = () => {
  const { user, submitKYC, updateProfile } = useAuth();
  const [localVerified, setLocalVerified] = useState(false);
  const [isSyncingVerification, setIsSyncingVerification] = useState(false);

  const [phoneInput, setPhoneInput] = useState(
    user?.verified_phone || user?.phone || ''
  );
  const [isSubmittingStk, setIsSubmittingStk] = useState(false);
  const [isPollingStatus, setIsPollingStatus] = useState(false);
  const [stkMessage, setStkMessage] = useState('');
  const [stkError, setStkError] = useState('');
  const pollTimerRef = useRef(null);

  useEffect(() => {
    if (!phoneInput && (user?.verified_phone || user?.phone)) {
      setPhoneInput(user.verified_phone || user.phone);
    }
  }, [phoneInput, user?.phone, user?.verified_phone]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
      }
    };
  }, []);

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
    : rawKycStatus === 'pending' || isPollingStatus
    ? 'pending'
    : 'unverified';

  const userName = user?.full_name || user?.fullName || 'AI Language Contributor';
  const normalizedPreview = normalizeKenyanPhone(phoneInput);

  const handleVerificationCompleted = useCallback(
    async (apiResponse) => {
      setLocalVerified(true);
      setIsSyncingVerification(true);

      const verifiedPhone =
        apiResponse?.phone || normalizeKenyanPhone(phoneInput) || user?.phone || '';
      const receipt =
        apiResponse?.mpesa_receipt ||
        apiResponse?.mpesaReceiptNumber ||
        'mpesa_verified_100ksh.receipt';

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
            idType: 'M-Pesa Training Fee KSh 100',
            idNumber: verifiedPhone,
            fileFrontName: receipt,
          });
        }
      } finally {
        setIsSyncingVerification(false);
      }
    },
    [phoneInput, submitKYC, updateProfile, user?.phone]
  );

  const startStatusPolling = useCallback(
    (checkoutRequestId, formattedPhone) => {
      if (!checkoutRequestId) return;
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);

      setIsPollingStatus(true);
      let attempts = 0;
      const maxAttempts = 24;

      pollTimerRef.current = setInterval(async () => {
        attempts += 1;
        try {
          const statusRes = await API.get(
            `/verification/phone/status/${encodeURIComponent(checkoutRequestId)}`
          );

          const state = String(
            statusRes?.status || statusRes?.payment_status || ''
          ).toLowerCase();

          if (statusRes?.verified || state === 'completed' || state === 'success') {
            clearInterval(pollTimerRef.current);
            setIsPollingStatus(false);
            setStkMessage('KSh 100 payment confirmed! Unlocking your training modules...');
            await handleVerificationCompleted({
              ...statusRes,
              phone: formattedPhone,
            });
            return;
          }

          if (state === 'failed' || state === 'cancelled') {
            clearInterval(pollTimerRef.current);
            setIsPollingStatus(false);
            setStkMessage('');
            setStkError(
              statusRes?.message ||
                'M-Pesa prompt was cancelled or failed. Please try again.'
            );
            return;
          }
        } catch {
          // Keep polling until maxAttempts
        }

        if (attempts >= maxAttempts) {
          clearInterval(pollTimerRef.current);
          setIsPollingStatus(false);
          setStkMessage(
            'If you already entered your M-Pesa PIN, refresh the page in a few seconds to sync your status.'
          );
        }
      }, 3000);
    },
    [handleVerificationCompleted]
  );

  const handleInitiateMpesaPayment = async (e) => {
    e.preventDefault();
    setStkError('');
    setStkMessage('');

    const formattedPhone = normalizeKenyanPhone(phoneInput);
    if (!/^254(7|1)\d{8}$/.test(formattedPhone)) {
      setStkError('Enter a valid Kenyan M-Pesa number (e.g. 0712345678 or 254712345678).');
      return;
    }

    try {
      setIsSubmittingStk(true);
      const response = await API.post('/verification/phone/initiate', {
        phone: formattedPhone,
        amount: 100,
      });

      if (response?.already_verified || response?.verified) {
        await handleVerificationCompleted({ ...response, phone: formattedPhone });
        return;
      }

      if (response?.success === false) {
        setStkError(response?.message || 'Could not initiate M-Pesa STK push.');
        return;
      }

      setStkMessage(
        response?.message ||
          `STK prompt for KSh 100 sent to +${formattedPhone}. Enter your M-Pesa PIN to confirm.`
      );

      const checkoutId =
        response?.checkout_request_id ||
        response?.CheckoutRequestID ||
        response?.checkoutRequestId;

      if (checkoutId) {
        startStatusPolling(checkoutId, formattedPhone);
      }
    } catch (err) {
      setStkError(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to send M-Pesa STK prompt. Please try again.'
      );
    } finally {
      setIsSubmittingStk(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 text-[#121214] dark:text-slate-100 transition-colors duration-200">
      {/* Header */}
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
          Unlock In-Web AI Training (KSh 100)
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 leading-relaxed">
          Pay a single, non-recurring{' '}
          <strong className="text-[#121214] dark:text-white">KSh 100</strong> M-Pesa training fee to unlock guided calibration modules, keep queues bot-free, and qualify for paid native-language AI tasks.
        </p>
      </div>

      {/* Status Card */}
      <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              kycStatus === 'verified'
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                : kycStatus === 'pending'
                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40'
                : 'bg-[#f9572a]/10 text-[#f9572a] border border-[#f9572a]/25'
            }`}
          >
            {isSyncingVerification || isPollingStatus ? (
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
              <h2 className="text-base font-bold text-[#121214] dark:text-white">
                Training Status:{' '}
                <span className="uppercase text-[#f9572a] font-mono">
                  {kycStatus === 'verified' ? 'UNLOCKED' : kycStatus}
                </span>
              </h2>
              <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-[#f6f6f7] dark:bg-[#1c1c1f] text-emerald-600 dark:text-emerald-400 border border-[#e5e5e8] dark:border-[#242428]">
                Tier {kycStatus === 'verified' ? 2 : user?.kycTier || user?.kyc_tier || 1}
              </span>
            </div>
            <p className="text-xs text-[#6e6e73] dark:text-slate-400 mt-0.5">
              {kycStatus === 'verified'
                ? `${userName} — KSh 100 training fee confirmed. Complete your in-web modules to begin submitting tasks.`
                : 'Complete the KSh 100 M-Pesa prompt below to upgrade to Tier 2 and unlock training.'}
            </p>
          </div>
        </div>

        {kycStatus === 'verified' && (
          <div className="px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0">
            <UserCheck className="w-4 h-4" />
            <span>Training Unlocked</span>
          </div>
        )}
      </div>

      {/* M-Pesa Payment Form (Restored Button & Functionality) */}
      {!isVerified && (
        <form
          onSubmit={handleInitiateMpesaPayment}
          className="max-w-xl p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mpesa-phone-input"
                className="text-sm font-extrabold text-[#121214] dark:text-white"
              >
                M-Pesa Phone Number
              </label>
              {normalizedPreview && (
                <span className="text-xs font-mono text-[#6e6e73] dark:text-slate-400">
                  {normalizedPreview}
                </span>
              )}
            </div>

            <div className="relative">
              <Phone className="w-4 h-4 text-[#6e6e73] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="mpesa-phone-input"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+254712345678"
                disabled={isSubmittingStk || isPollingStatus}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] text-sm font-mono text-[#121214] dark:text-white placeholder-[#6e6e73] focus:outline-none focus:border-[#f9572a] disabled:opacity-60"
              />
            </div>
          </div>

          {stkError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{stkError}</span>
            </div>
          )}

          {stkMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>{stkMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmittingStk || isPollingStatus}
            className="w-full py-3.5 px-5 rounded-xl bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-60 text-white font-extrabold text-xs sm:text-sm tracking-wide uppercase shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2"
          >
            {(isSubmittingStk || isPollingStatus) && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            <span>
              {isSubmittingStk
                ? 'SENDING M-PESA PROMPT...'
                : isPollingStatus
                ? 'WAITING FOR M-PESA PIN...'
                : 'UNLOCK TRAINING VIA M-PESA (KSH 100)'}
            </span>
          </button>
        </form>
      )}

      {/* How It Works */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#f9572a]" />
          <h2 className="text-base sm:text-lg font-extrabold text-[#121214] dark:text-white">
            How Training &amp; Task Eligibility Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ACTIVATION_STEPS.map((item) => (
            <div
              key={item.step}
              className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-1.5"
            >
              <span className="text-xs font-mono font-extrabold text-[#f9572a]">
                STEP {item.step}
              </span>
              <h3 className="text-sm font-bold text-[#121214] dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* What Your KSh 100 Unlocks */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4">
        <h2 className="text-base sm:text-lg font-extrabold text-[#121214] dark:text-white">
          What Your KSh 100 Unlocks Inside the Workspace
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TRAINING_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#f9572a]/10 text-[#f9572a] border border-[#f9572a]/25 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xs sm:text-sm font-bold text-[#121214] dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
