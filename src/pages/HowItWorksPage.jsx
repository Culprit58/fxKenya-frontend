import React from 'react';
import {
  UserPlus,
  GraduationCap,
  Smartphone,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Calendar,
  ShieldCheck,
  Layers,
} from 'lucide-react';

const TUITION_BREAKDOWN = [
  {
    label: 'Curriculum & Domain Manuals',
    amount: 'KSh 850.00',
    share: '34%',
    detail: 'Structured modules across speech, translation, transcription, 2D/3D & LiDAR, and RLHF.',
  },
  {
    label: 'Linguistic & Multi-Modal Benchmarks',
    amount: 'KSh 650.00',
    share: '26%',
    detail: 'Calibration datasets, dialect/idiom reference sets, and accuracy checks.',
  },
  {
    label: 'Audio, Speech & Sandbox Tooling',
    amount: 'KSh 550.00',
    share: '22%',
    detail: 'Browser audio/text practice sandboxes, media validation, and task delivery.',
  },
  {
    label: 'Verification, Onboarding & Payout Rails',
    amount: 'KSh 450.00',
    share: '18%',
    detail: 'Mobile verification, enrollment records, M-Pesa settlement, and support.',
  },
];

export const HowItWorksPage = ({ onOpenAuth, onNavigate }) => {
  const steps = [
    {
      num: '01',
      title: 'Create Contributor Account',
      icon: UserPlus,
      desc: 'Register your AfriLugha profile with your full details and active M-Pesa phone number to establish your Tier 1 contributor record.',
      tip: 'Use an active Kenyan M-Pesa number for enrollment verification and payouts.',
    },
    {
      num: '02',
      title: 'Settle KSh 2,500.00 Tuition Fee',
      icon: GraduationCap,
      desc: 'Pay the institutional KSh 2,500.00 tuition fee via M-Pesa to verify your line, activate Tier 2 standing, and unlock all scheduled courses.',
      tip: 'Funds curriculum manuals, calibration benchmarks, practice sandboxes, and payout infrastructure.',
    },
    {
      num: '03',
      title: 'Attend Active Scheduled Courses (Mon–Sun)',
      icon: Calendar,
      desc: 'Follow your active scheduled weekly sessions starting Monday across voice prompts, localization, transcription, 2D/3D & LiDAR annotation, and RLHF grading.',
      tip: 'All cohort courses are active and scheduled across the weekly dashboard.',
    },
    {
      num: '04',
      title: 'Pass Calibration & Enter Production Queues',
      icon: CheckCircle2,
      desc: 'Complete benchmark assessments to qualify for live production batches starting from KSh 16,000 minimum batch value.',
      tip: 'Maintains high dataset accuracy across native Kenyan and regional languages.',
    },
    {
      num: '05',
      title: 'Submit Batches & Withdraw via M-Pesa',
      icon: Smartphone,
      desc: 'Submit verified annotations, monitor approved balances in Kenyan Shillings (KSh), and withdraw eligible earnings directly to M-Pesa.',
      tip: 'All batch rewards and wallet balances are denominated and settled in KSh.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="p-3.5 sm:p-6 max-w-5xl mx-auto space-y-8 sm:space-y-10 pb-16">
        {/* Top Banner */}
        <div className="text-center space-y-3 max-w-2xl mx-auto pt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-700 dark:text-[#FACC15] text-[11px] sm:text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>AfriLugha Institutional Onboarding Guide</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How AfriLugha Works
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            A structured pathway from account registration and KSh 2,500.00 tuition enrollment to active scheduled courses (Mon–Sun), qualified KSh 16,000+ task batches, and M-Pesa payouts.
          </p>
        </div>

        {/* Step Cards */}
        <div className="space-y-3.5 sm:space-y-4">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className="p-4 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 hover:border-[#FACC15] transition-all shadow-sm"
              >
                <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
                  <span className="text-xl sm:text-2xl font-mono font-extrabold text-amber-600 dark:text-[#FACC15] shrink-0">
                    {s.num}
                  </span>

                  <div className="space-y-1.5 max-w-xl min-w-0">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                        {s.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {s.desc}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Note: {s.tip}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="w-full md:w-auto px-4 py-2.5 bg-slate-100 dark:bg-[#161F33] hover:bg-[#FACC15] text-slate-900 dark:text-slate-200 hover:text-slate-950 text-xs font-bold rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-[#FACC15] transition-all shadow-sm cursor-pointer"
                  >
                    Start Step
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Institutional Tuition Allocation Summary */}
        <div className="p-4 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-600 dark:text-[#FACC15] shrink-0" />
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                What Your KSh 2,500.00 Tuition Fee Funds
              </h3>
            </div>
            <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full bg-emerald-500/10 text-xs font-extrabold text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 tabular-nums">
              Total: KSh 2,500.00 (100%)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            {TUITION_BREAKDOWN.map((item) => (
              <div
                key={item.label}
                className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <strong className="text-slate-900 dark:text-white font-extrabold">
                    {item.label}
                  </strong>
                  <span className="text-[11px] font-extrabold text-amber-700 dark:text-[#FACC15] tabular-nums">
                    {item.amount} ({item.share})
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Quality & Contributor Standards */}
        <div className="p-4 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              Contributor Quality &amp; Language Standards
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Production datasets rely on consistent formatting, clean audio, and authentic local expression:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 text-xs text-slate-700 dark:text-slate-300">
            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-1">
              <strong className="text-slate-900 dark:text-white font-extrabold block">
                1. Natural Native Speech &amp; Phrasing
              </strong>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                Keep recordings, translations, and proverbs authentic to everyday local usage and dialects.
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-1">
              <strong className="text-slate-900 dark:text-white font-extrabold block">
                2. Follow Task Guidelines Closely
              </strong>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                Apply training rules for punctuation, intent tags, 2D/3D labeling, transcription, and RLHF grading.
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-1">
              <strong className="text-slate-900 dark:text-white font-extrabold block">
                3. Complete Scheduled Training
              </strong>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                Finish your active scheduled modules and qualification checks so your batches pass QA review.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-sm rounded-2xl shadow-md shadow-amber-500/20 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Start Your Enrollment</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {typeof onNavigate === 'function' && (
            <button
              type="button"
              onClick={() => onNavigate('verification')}
              className="w-full sm:w-auto px-6 py-3.5 bg-white dark:bg-[#111827] hover:border-[#FACC15] text-slate-900 dark:text-slate-200 font-bold text-sm rounded-2xl border border-slate-200/90 dark:border-slate-800 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>View Tuition Breakdown</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};