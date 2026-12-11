import React from 'react';
import {
  Languages,
  Smartphone,
  Globe2,
  BookOpen,
  Award,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

export const AboutUsPage = () => {
  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-12 pb-16">
        {/* Hero */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            About AfriLugha
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            A native-language AI training platform and contributor workspace built around Kenyan and regional speech, idioms, translations, and text annotation.
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/15 text-amber-700 dark:text-[#FACC15] border border-amber-400/30 flex items-center justify-center">
              <Languages className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Our Mission
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              To help build AI systems that genuinely understand local languages, dialects, and cultural expressions by connecting native speakers with guided online training, structured data tasks, KSh tracking, and M-Pesa payouts.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Globe2 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Our Vision
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              To make high-quality native-language AI data creation accessible across Kenya and East Africa, preserving everyday phrasing, proverbs, and regional accents within modern digital workflows.
            </p>
          </div>
        </div>

        {/* Core Capabilities & Workflow */}
        <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-6 shadow-sm">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              How Our Platform Supports Contributors
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Structured web training, clear language tracks, and local KSh &amp; M-Pesa workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2">
              <BookOpen className="w-5 h-5 text-amber-600 dark:text-[#FACC15]" />
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Guided In-Web Training
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Interactive guidelines and qualification steps in the browser covering audio recording, translation, transcription, tagging, and evaluation.
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2">
              <Award className="w-5 h-5 text-amber-600 dark:text-[#FACC15]" />
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                7 Native Data Tracks
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Dedicated tracks for voice and speech recording, intent and sentiment tagging, translation, transcription, proverbs and idioms, response grading, and dialect packs.
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2">
              <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                KSh Balances &amp; M-Pesa
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Track your contribution progress and approved earnings directly in Kenyan Shillings (KSh) with convenient M-Pesa payouts.
              </p>
            </div>
          </div>
        </div>

        {/* Location & Compliance */}
        <div className="p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Operating &amp; Data Privacy Note
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            AfriLugha operates with a focus on Kenyan and East African contributors, supporting clear task instructions, quality checks, and transparent KSh balance tracking. Task availability depends on active language projects and contributor qualification status.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
              <span>Nairobi, Kenya</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Data Protection Act 2019 Compliant</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};