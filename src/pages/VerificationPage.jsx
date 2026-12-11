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
  Briefcase,
} from 'lucide-react';

const TRAINING_MODULES = [
  {
    icon: BookOpen,
    title: 'In-Web Calibration & Guidelines',
    description:
      'Review formatting standards, dialect conventions, and quality benchmarks before moving straight into real task queues.',
  },
  {
    icon: Mic,
    title: 'Voice Prompts & Speech',
    description:
      'Practice natural spoken prompts and pronunciation clarity so your live voice tasks are accepted smoothly.',
  },
  {
    icon: Languages,
    title: 'Translation, Idioms & Tone',
    description:
      'Localize prompts, handle idiomatic expressions, and label speaker intent accurately for paid batches.',
  },
  {
    icon: FileAudio,
    title: 'Transcription & AI Grading',
    description:
      'Transcribe native audio clips and evaluate responses so you are ready for real sentence tasks right after training.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'One-Time KSh 100 Training Fee via M-Pesa',
    detail:
      'Pay KSh 100 once via M-Pesa below. This one-time fee covers training access and platform quality verification—you never pay it again.',
  },
  {
    step: '02',
    title: 'Complete Quick Training',
    detail:
      'Go through the short in-web training modules and standards checks so your submissions meet quality requirements from day one.',
  },
  {
    step: '03',
    title: 'Straight to Real Work & Real Earnings',
    detail:
      'As soon as you finish training, you go straight to real native-language tasks—no extra hurdles—earning real KSh rewards.',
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
    <div className="min-h-full bg-[#F5F7FB] dark:bg-[#070B14] p-4 sm:p-6 max-w-5xl mx-auto space-y-6 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-700 dark:text-[#FACC15] text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>One-Time Training Fee • KSh 100 • Straight to Real Work After Training</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Training Fee Activation (KSh 100)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          The <strong className="text-slate-900 dark:text-white">KSh 100</strong> M-Pesa fee is a{' '}
          <strong className="text-slate-900 dark:text-white">one-time training fee</strong> that unlocks your training modules and verifies your account.{' '}
          <strong className="text-emerald-700 dark:text-emerald-400">
            Once you complete training, you go straight to real work
          </strong>{' '}
          on live native-language tasks.
        </p>
      </div>

      {/* Status Card */}
      <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              kycStatus === 'verified'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                : kycStatus === 'pending'
                ? 'bg-amber-500/15 text-amber-600 dark:text-[#FACC15] border border-amber-500/30'
                : 'bg-amber-400/15 text-amber-600 dark:text-[#FACC15] border border-amber-400/30'
            }`}
          >
            {isSyncingVerification ? (
              <Loader2 className="w-6 h-6 animate-spin text-amber-500 dark:text-[#FACC15]" />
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
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Training Status:{' '}
                <span className="uppercase text-amber-600 dark:text-[#FACC15]">
                  {kycStatus === 'verified' ? 'UNLOCKED' : kycStatus}
                </span>
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                Tier {kycStatus === 'verified' ? 2 : user?.kycTier || user?.kyc_tier || 1}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {kycStatus === 'verified'
                ? `${userName} — KSh 100 training fee paid. Complete your training and head straight to real work.`
                : isSyncingVerification
                ? 'Confirming your KSh 100 M-Pesa payment and unlocking training...'
                : 'Pay the one-time KSh 100 M-Pesa training fee below to start training, then go straight to real work.'}
            </p>
          </div>
        </div>

        {kycStatus === 'verified' && (
          <div className="px-4 py-2 bg-[#FACC15] text-slate-950 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 shadow-sm">
            <UserCheck className="w-4 h-4" />
            <span>Training Unlocked</span>
          </div>
        )}
      </div>

      {/* M-Pesa Verification Card (Untouched Functionality) */}
      {!isVerified && (
        <div className="max-w-xl">
          <PhoneVerificationCard
            initialPhone={user?.verified_phone || user?.phone || ''}
            onVerifiedSuccess={handleVerificationCompleted}
          />
        </div>
      )}

      {/* Training Fee & Straight-to-Real-Work Highlight Box */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#23328A] to-[#1D4ED8] text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#FACC15] text-slate-950 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold">
              Why KSh 100? One-Time Fee • Straight to Real Work After Training
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              The KSh 100 M-Pesa payment is a one-time training fee—not a recurring charge. Once you finish training, you move straight into real paid language tasks with no extra lockouts.
            </p>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 dark:text-[#FACC15]" />
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            How Your Path to Real Work Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-1.5"
            >
              <span className="text-xs font-extrabold text-amber-600 dark:text-[#FACC15]">
                STEP {item.step}
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Included Training Modules */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          What Your KSh 100 Training Covers
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TRAINING_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-600 dark:text-[#FACC15] border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tier Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-2 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Before KSh 100 Training Fee
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Training modules and live task queues remain locked until the one-time KSh 100 M-Pesa training fee is paid.
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-[#111827] border border-emerald-500/35 rounded-3xl space-y-2 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            After Training (Real Work Unlocked)
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Finish training and go straight to real native-language tasks, earning real KSh per sentence with payouts available.
          </p>
        </div>
      </div>
    </div>
  );
};