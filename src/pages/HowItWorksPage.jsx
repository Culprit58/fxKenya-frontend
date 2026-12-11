import React from 'react';
import {
  UserPlus,
  ShieldCheck,
  Smartphone,
  BookOpen,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export const HowItWorksPage = ({ onOpenAuth, onNavigate }) => {
  const steps = [
    {
      num: '01',
      title: 'Create Account',
      icon: UserPlus,
      desc: 'Register your AfriLugha contributor account with your details and M-Pesa phone number to get started.',
      tip: 'Use an active M-Pesa number for smooth account and payout handling.',
    },
    {
      num: '02',
      title: 'Activate Training',
      icon: ShieldCheck,
      desc: 'Complete the one-time training activation payment to unlock guided in-web learning modules and contributor workflows.',
      tip: 'Unlocks your structured training tracks inside the workspace.',
    },
    {
      num: '03',
      title: 'Train on the Web',
      icon: BookOpen,
      desc: 'Work through interactive guidelines, audio and text rules, and practice exercises across native-language data tasks.',
      tip: 'Covers voice recording, translation, transcription, tagging, and evaluation.',
    },
    {
      num: '04',
      title: 'Qualify for Tasks',
      icon: CheckCircle2,
      desc: 'Complete the qualification checks and access tasks when matching native-language projects and datasets are available.',
      tip: 'Focused on authentic Kenyan and regional languages, idioms, and dialects.',
    },
    {
      num: '05',
      title: 'Submit & Withdraw',
      icon: Smartphone,
      desc: 'Submit completed contributions, track approved balances in Kenyan Shillings (KSh), and withdraw eligible earnings via M-Pesa.',
      tip: 'All balances and payouts are tracked in KSh.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-12 pb-16">
        {/* Top Banner */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How AfriLugha Works
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            A clear step-by-step path to train online, qualify for native-language AI tasks, track KSh balances, and receive M-Pesa payouts.
          </p>
        </div>

        {/* Step Cards */}
        <div className="space-y-4">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-[#FACC15] transition-all shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <span className="text-2xl font-mono font-extrabold text-amber-600 dark:text-[#FACC15]">
                    {s.num}
                  </span>

                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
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

        {/* Quality & Contributor Standards */}
        <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Contributor Quality &amp; Language Standards
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Strong native-language datasets rely on consistent formatting, clear audio, and natural local expression:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-700 dark:text-slate-300">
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
                Apply training rules for punctuation, intent tags, transcription accuracy, and response grading.
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-1">
              <strong className="text-slate-900 dark:text-white font-extrabold block">
                3. Complete Training Before Tasks
              </strong>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                Finish your web modules and qualification steps so your submissions meet review standards.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center space-y-4 pt-4">
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-sm rounded-2xl shadow-md shadow-amber-500/20 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Start Your Training</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};