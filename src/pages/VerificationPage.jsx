import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { PhoneVerificationCard } from '../components/auth/PhoneVerificationCard';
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
} from 'lucide-react';

const TRAINING_MODULES = [
  {
    icon: BookOpen,
    title: 'In-Web Calibration & Guidelines',
    description:
      'Review formatting standards, dialect conventions, and quality benchmarks before working on live queues.',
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
      'Localize prompts, document cultural proverbs, and label tone or speaker intent.',
  },
  {
    icon: FileAudio,
    title: 'Transcription & AI Grading',
    description:
      'Transcribe native audio clips and score AI-generated responses for clarity and accuracy.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Pay KSh 100 Once via M-Pesa',
    detail:
      'Complete the M-Pesa prompt below to unlock Tier 2 access and open your in-web training modules.',
  },
  {
    step: '02',
    title: 'Complete Training & Checks',
    detail:
      'Work through the guided modules and practice standards so your submissions meet dataset requirements.',
  },
  {
    step: '03',
    title: 'Submit Eligible AI Tasks',
    detail:
      'Claim available native-language tasks and track your KSh earnings toward M-Pesa payouts.',
  },
];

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

  const userName = user?.full_name || user?.fullName || 'AI Language Contributor';

  const handleVerificationCompleted = useCallback(
    async (apiResponse) => {
      setLocalVerified(true);
      setIsSyncingVerification(true);

      const verifiedPhone = apiResponse?.phone || user?.phone || '';
      const receipt =
        apiResponse?.mpesa_receipt || 'mpesa_verified_100ksh.receipt';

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
    [submitKYC, updateProfile, user?.phone]
  );

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 text-[#121214] dark:text-slate-100 transition-colors duration-200">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
          Training Fee Activation (KSh 100)
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 leading-relaxed">
          A one-time <strong className="text-[#121214] dark:text-white">KSh 100</strong> M-Pesa fee unlocks your in-web native-language AI training modules, filters out bot/spam accounts, and prepares you for paid task queues.
        </p>
      </div>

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
                ? `${userName} — KSh 100 training fee confirmed. Complete your in-web training modules to unlock tasks.`
                : isSyncingVerification
                ? 'Confirming your KSh 100 payment and unlocking training...'
                : 'Complete the one-time KSh 100 M-Pesa verification below to unlock training.'}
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

      {!isVerified && (
        <div className="max-w-xl">
          <PhoneVerificationCard
            initialPhone={user?.verified_phone || user?.phone || ''}
            onVerifiedSuccess={handleVerificationCompleted}
          />
        </div>
      )}

      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#f9572a]" />
          <h2 className="text-base sm:text-lg font-extrabold text-[#121214] dark:text-white">
            How Contributor Onboarding Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WORKFLOW_STEPS.map((item) => (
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

      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4">
        <h2 className="text-base sm:text-lg font-extrabold text-[#121214] dark:text-white">
          Included Training &amp; Task Tracks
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-2 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6e6e73] dark:text-slate-400">
            Tier 1: Locked Pre-Training State
          </div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
            Training modules and native-language tasks stay locked until the one-time KSh 100 fee is paid.
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-[#141416] border border-emerald-500/30 rounded-2xl space-y-2 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Tier 2: Training &amp; Task Eligibility
          </div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
            Unlocks in-web training modules, practice checks, task queues, and M-Pesa payouts after training.
          </p>
        </div>
      </div>
    </div>
  );
};

