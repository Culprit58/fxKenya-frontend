import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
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
  Smartphone,
  HelpCircle,
} from 'lucide-react';

const TRAINING_BENEFITS = [
  {
    icon: BookOpen,
    title: 'Guided In-Web Calibration Modules',
    description:
      'Learn exact formatting rules, dialect tagging conventions, and quality benchmarks with short interactive examples before touching live queues.',
  },
  {
    icon: Mic,
    title: 'Voice Prompts & Speech Tasks',
    description:
      'Contribute natural spoken prompts and pronunciation samples in native languages with clear mic and clarity standards.',
  },
  {
    icon: Languages,
    title: 'Translation, Idioms & Intent Tagging',
    description:
      'Work on bilingual sentence localization, cultural proverbs, and tone/intent labeling that preserve authentic local meaning.',
  },
  {
    icon: FileAudio,
    title: 'Transcription & AI Response Grading',
    description:
      'Transcribe native audio clips and evaluate AI-generated responses for natural phrasing, grammar, and factual accuracy.',
  },
];

const WHY_100_REASONS = [
  {
    title: 'Filters Out Bots & Low-Effort Spam',
    text: 'AI dataset buyers require consistent, human-verified quality. A one-time KSh 100 commitment keeps queues focused on real contributors who care about accuracy.',
  },
  {
    title: 'Covers Training & Quality Review Overhead',
    text: 'Your one-time KSh 100 fee goes toward operating interactive training modules, prompt calibration checks, and M-Pesa payment infrastructure.',
  },
  {
    title: 'One-Time Fee — Never Recurring',
    text: 'You pay KSh 100 once to activate your training seat and unlock Tier 2 access—you do not pay again per task batch.',
  },
];

const ACTIVATION_STEPS = [
  {
    step: '01',
    title: 'Confirm Your KSh 100 M-Pesa Payment',
    detail:
      'Complete the one-time KSh 100 M-Pesa activation so your contributor profile upgrades from Tier 1 to Tier 2.',
  },
  {
    step: '02',
    title: 'Complete In-Web Training Modules',
    detail:
      'Work through the training guidelines and quick practice checks for your chosen language and task track.',
  },
  {
    step: '03',
    title: 'Qualify & Submit Native AI Tasks',
    detail:
      'Once calibrated, claim eligible voice, translation, transcription, or grading tasks and track KSh earnings toward M-Pesa payouts.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Why is the training fee KSh 100?',
    a: 'It is a one-time KSh 100 contributor activation fee that unlocks your in-web training modules, prevents automated spam accounts, and supports platform onboarding and M-Pesa payout operations.',
  },
  {
    q: 'Do I start earning immediately after paying KSh 100?',
    a: 'Paying KSh 100 unlocks your in-web training modules first. Completing the training and qualification checks prepares you to submit accurate native-language AI tasks for KSh rewards.',
  },
  {
    q: 'Is the KSh 100 fee charged more than once?',
    a: 'No. Once your KSh 100 training activation is confirmed on your account, you do not have to repay the activation fee to keep training or working on tasks.',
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
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 text-[#121214] dark:text-slate-100 transition-colors duration-200">
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f9572a]/10 border border-[#f9572a]/25 text-[#f9572a] text-xs font-bold font-mono">
          <Smartphone className="w-3.5 h-3.5" />
          <span>ONE-TIME TRAINING FEE • KSH 100</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
          Unlock In-Web Native Language AI Training for KSh 100
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 leading-relaxed max-w-3xl">
          Native-language AI models depend on careful human training—not guesswork or rushed spam. A single{' '}
          <strong className="text-[#121214] dark:text-white">KSh 100</strong> training fee unlocks your guided in-web training modules so you can learn the exact standards for voice prompts, translation, transcription, idioms, and AI response grading before tackling live tasks.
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
                Training Access Status:{' '}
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
                ? `${userName} — Your one-time KSh 100 training fee is active. Complete your in-web training modules to access native-language AI tasks.`
                : isSyncingVerification
                ? 'Confirming your KSh 100 activation and unlocking your training modules...'
                : 'One-time KSh 100 training fee required to unlock in-web training modules and contributor eligibility.'}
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

      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#121214] dark:text-white">
              Why a One-Time KSh 100 Training Fee?
            </h2>
            <p className="text-xs text-[#6e6e73] dark:text-slate-400">
              Transparent onboarding designed to protect dataset quality and serious contributors.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[#f9572a] bg-[#f9572a]/10 px-3 py-1.5 rounded-xl border border-[#f9572a]/20 self-start sm:self-auto">
            KSh 100 Once-Off
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WHY_100_REASONS.map((item) => (
            <div
              key={item.title}
              className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-1.5"
            >
              <h3 className="text-xs sm:text-sm font-bold text-[#121214] dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#121214] dark:text-white">
            What Your KSh 100 Unlocks Inside the Workspace
          </h2>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400">
            Structured in-web preparation across native-language AI data workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TRAINING_BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#f9572a]/10 text-[#f9572a] border border-[#f9572a]/25 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xs sm:text-sm font-bold text-[#121214] dark:text-white">
                    {benefit.title}
                  </h3>
                  <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#f9572a]" />
          <h2 className="text-lg font-extrabold text-[#121214] dark:text-white">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-2 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6e6e73] dark:text-slate-400">
            Tier 1: Locked Pre-Training State
          </div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
            In-web training modules and native-language AI tasks stay locked until the one-time KSh 100 fee is paid.
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-[#141416] border border-emerald-500/30 rounded-2xl space-y-2 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Tier 2: In-Web Training &amp; Task Access
          </div>
          <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
            Unlocks interactive web training modules, practice checks, native-language tasks, and M-Pesa payouts after completing training.
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#f9572a]" />
          <h2 className="text-base sm:text-lg font-extrabold text-[#121214] dark:text-white">
            Common Questions About the KSh 100 Training Fee
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((faq) => (
            <div
              key={faq.q}
              className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-1"
            >
              <h3 className="text-xs sm:text-sm font-bold text-[#121214] dark:text-white">
                {faq.q}
              </h3>
              <p className="text-xs text-[#6e6e73] dark:text-slate-400 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```[cite: 6, 7]

Note: if you still use `handleVerificationCompleted` elsewhere or want a button on this page to trigger your payment flow without rendering `PhoneVerificationCard`, let me know which component or handler initiates the KSh 100 M-Pesa STK prompt and I can wire it in cleanly.
