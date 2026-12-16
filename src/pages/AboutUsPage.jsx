import React from 'react';
import {
  Languages,
  Smartphone,
  Globe2,
  BookOpen,
  Award,
  MapPin,
  ShieldCheck,
  GraduationCap,
  Calendar,
} from 'lucide-react';

export const AboutUsPage = () => {
  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="p-3.5 sm:p-6 max-w-5xl mx-auto space-y-8 sm:space-y-10 pb-16">
        {/* Hero */}
        <div className="text-center space-y-3 max-w-2xl mx-auto pt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-700 dark:text-[#FACC15] text-[11px] sm:text-xs font-bold uppercase tracking-wider">
            <Languages className="w-3.5 h-3.5" />
            <span>AfriLugha AI Training &amp; Annotation Academy</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            About AfriLugha
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            An institutional native-language and multi-modal AI training workspace built around Kenyan and East African speech, dialects, localization, 2D/3D &amp; LiDAR labeling, and RLHF evaluation.
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/15 text-amber-700 dark:text-[#FACC15] border border-amber-400/30 flex items-center justify-center">
              <Languages className="w-5 h-5" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Our Mission
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              To equip AI models with authentic understanding of African languages, idioms, and real-world environments by training contributors through structured weekly cohorts, rigorous QA calibration, KSh balance tracking, and M-Pesa payouts.
            </p>
          </div>

          <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Globe2 className="w-5 h-5" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Our Vision
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              To establish a trusted East African standard for human-in-the-loop AI data production, preserving regional accents, proverbs, and cultural nuance while enabling sustainable digital work in Kenyan Shillings (KSh).
            </p>
          </div>
        </div>

        {/* Core Capabilities & Institutional Model */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-5 sm:space-y-6 shadow-sm">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              How Our Academy &amp; Workspace Support Contributors
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tuition-backed curriculum, active scheduled weekly cohorts (Mon–Sun), and verified KSh production queues.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2">
              <GraduationCap className="w-5 h-5 text-amber-600 dark:text-[#FACC15]" />
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                KSh 2,500.00 Tuition Model
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Funds domain manuals (34%), calibration benchmarks (26%), audio/text practice sandboxes (22%), and identity &amp; M-Pesa payout rails (18%).
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2">
              <Calendar className="w-5 h-5 text-amber-600 dark:text-[#FACC15]" />
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                Active Scheduled Cohorts
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Structured Monday-through-Sunday schedules covering live voice prompts, localization, transcription, spatial annotation, and rubric audits.
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2">
              <Award className="w-5 h-5 text-amber-600 dark:text-[#FACC15]" />
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                Multi-Modal AI Tracks
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Dedicated tracks for speech recording, verbatim transcription, dialect &amp; idiom localization, 2D/3D LiDAR cuboids, video tracking, and RLHF grading.
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2">
              <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                KSh Batches &amp; M-Pesa
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Qualified contributors access structured task batches starting from KSh 16,000 minimum batch value with transparent M-Pesa withdrawals.
              </p>
            </div>
          </div>
        </div>

        {/* Location & Compliance */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-600 dark:text-[#FACC15] shrink-0" />
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Operating Standards &amp; Data Privacy
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            AfriLugha operates out of Nairobi with a focus on Kenyan and East African contributors, enforcing strict quality calibration benchmarks, transparent KSh ledger tracking, and responsible data handling. Production queue placement follows tuition enrollment and benchmark qualification.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5 pt-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
              <span>Nairobi, Kenya</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Kenya Data Protection Act (2019) Aligned</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};