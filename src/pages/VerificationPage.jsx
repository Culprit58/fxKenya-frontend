import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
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

const TUITION_FEE_KES = 2500;

const TUITION_ALLOCATION_BREAKDOWN = [
  {
    amountKES: 850,
    percent: '34%',
    icon: BookOpen,
    title: 'Curriculum & Domain Manuals',
    description:
      'Funds structured instructional modules across translation, voice recording, transcription, 2D/3D & LiDAR labeling, video tracking, and RLHF grading.',
  },
  {
    amountKES: 650,
    percent: '26%',
    icon: Languages,
    title: 'Linguistic & Multi-Modal Benchmarks',
    description:
      'Covers calibration samples, dialect and idiom reference sets, and accuracy checks used to evaluate contributor readiness.',
  },
  {
    amountKES: 550,
    percent: '22%',
    icon: FileAudio,
    title: 'Audio, Speech & Sandbox Tooling',
    description:
      'Supports browser audio/text practice sandboxes, media validation checks, and reliable task delivery across training sessions.',
  },
  {
    amountKES: 450,
    percent: '18%',
    icon: Mic,
    title: 'Verification, Onboarding & Payout Rails',
    description:
      'Underwrites mobile verification, enrollment records, M-Pesa settlement integration, and contributor support operations.',
  },
];

const ADMISSION_MILESTONES = [
  {
    step: '01',
    title: 'Settle KSh 2,500 Tuition via M-Pesa',
    detail:
      'Complete M-Pesa payment below to verify your phone number, register your enrollment, and activate Tier 2 status.',
  },
  {
    step: '02',
    title: 'Complete Structured Training Modules',
    detail:
      'Work through guided lessons and accuracy checks so your annotations meet production quality standards.',
  },
  {
    step: '03',
    title: 'Enter Qualified Task Queues',
    detail:
      'Move into active task queues starting at KSh 16,000 minimum batch value once training requirements are satisfied.',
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

  const userName = user?.full_name || user?.fullName || 'AI Data Contributor';

  const handleVerificationCompleted = useCallback(
    async (apiResponse) => {
      setLocalVerified(true);
      setIsSyncingVerification(true);

      const verifiedPhone = apiResponse?.phone || user?.phone || '';
      const receipt =
        apiResponse?.mpesa_receipt || `mpesa_tuition_${TUITION_FEE_KES}kes.receipt`;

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
            tuition_paid_kes: TUITION_FEE_KES,
          });
        } else if (typeof submitKYC === 'function') {
          await submitKYC({
            idType: `M-Pesa Tuition Fee ${formatKES(TUITION_FEE_KES)}`,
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
      {/* Institutional Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-700 dark:text-[#FACC15] text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AfriLugha Academy • Tuition Fee {formatKES(TUITION_FEE_KES)} • Tier 2 Enrollment</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Contributor Training Tuition ({formatKES(TUITION_FEE_KES)})
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          Enrollment in the AfriLugha training program requires a{' '}
          <strong className="text-slate-900 dark:text-white">
            {formatKES(TUITION_FEE_KES)} tuition fee
          </strong>{' '}
          settled via M-Pesa. This tuition funds instructional modules, calibration benchmarks, practice sandboxes, and verification infrastructure so contributors enter live queues prepared to meet accuracy standards.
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
                Enrollment Standing:{' '}
                <span className="uppercase text-amber-600 dark:text-[#FACC15]">
                  {kycStatus === 'verified' ? 'ENROLLED & VERIFIED' : kycStatus}
                </span>
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                Tier {kycStatus === 'verified' ? 2 : user?.kycTier || user?.kyc_tier || 1}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {kycStatus === 'verified'
                ? `${userName} — ${formatKES(TUITION_FEE_KES)} tuition cleared. Proceed through training modules to access qualified queues.`
                : isSyncingVerification
                ? `Confirming your ${formatKES(TUITION_FEE_KES)} M-Pesa tuition settlement and updating enrollment...`
                : `Pay the ${formatKES(TUITION_FEE_KES)} tuition fee via M-Pesa below to verify your account and unlock training modules.`}
            </p>
          </div>
        </div>

        {kycStatus === 'verified' && (
          <div className="px-4 py-2 bg-[#FACC15] text-slate-950 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 shadow-sm">
            <UserCheck className="w-4 h-4" />
            <span>Tuition Cleared</span>
          </div>
        )}
      </div>

      {/* M-Pesa PhoneVerificationCard */}
      {!isVerified && (
        <div className="max-w-xl">
          <PhoneVerificationCard
            initialPhone={user?.verified_phone || user?.phone || ''}
            amountKES={TUITION_FEE_KES}
            onVerifiedSuccess={handleVerificationCompleted}
          />
        </div>
      )}

      {/* Institutional Program Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#23328A] to-[#1D4ED8] text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#FACC15] text-slate-950 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold">
              Institutional Training Standard • {formatKES(TUITION_FEE_KES)} Tuition
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              Structured preparation equips contributors with consistent annotation accuracy, clean audio and text formatting, and reliable rubric scoring before production queue placement.
            </p>
          </div>
        </div>
      </div>

      {/* Admission Sequence */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 dark:text-[#FACC15]" />
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            Enrollment &amp; Qualification Sequence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ADMISSION_MILESTONES.map((item) => (
            <div
              key={item.step}
              className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-1.5"
            >
              <span className="text-xs font-extrabold text-amber-600 dark:text-[#FACC15]">
                STAGE {item.step}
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

      {/* Breakdown of What the KSh 2,500 Tuition Funds */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            What Your {formatKES(TUITION_FEE_KES)} Tuition Fee Funds
          </h2>
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
            Total: {formatKES(TUITION_FEE_KES)} (100%)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TUITION_ALLOCATION_BREAKDOWN.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-600 dark:text-[#FACC15] border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </h3>
                    <span className="text-xs font-extrabold text-amber-600 dark:text-[#FACC15] tabular-nums shrink-0">
                      {formatKES(item.amountKES)} ({item.percent})
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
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
            Prior to {formatKES(TUITION_FEE_KES)} Tuition Settlement
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Training labs, graded calibration checks, and verified queue eligibility remain restricted until tuition is settled.
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-[#111827] border border-emerald-500/35 rounded-3xl space-y-2 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Upon Tuition Settlement &amp; Training (Tier 2)
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Full access to instructional modules, quality calibration feedback, and qualified production queues once benchmarks are passed.
          </p>
        </div>
      </div>
    </div>
  );
};