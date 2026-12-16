import React, { useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const FaqPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [openIndex, setOpenIndex] = useState(0);

  const faqData = [
    {
      category: 'registration',
      question: 'How do I get started as an AfriLugha contributor?',
      answer:
        'Create a contributor account with your full details and an active Kenyan M-Pesa phone number, settle the KSh 2,500.00 tuition fee via M-Pesa to activate Tier 2 enrollment, and complete your active scheduled weekly courses before entering qualified production queues.',
    },
    {
      category: 'tuition',
      question: 'What is the KSh 2,500.00 tuition fee and what does it fund?',
      answer:
        'The KSh 2,500.00 tuition fee covers institutional training and onboarding infrastructure: KSh 850.00 (34%) for Curriculum & Domain Manuals, KSh 650.00 (26%) for Linguistic & Multi-Modal Benchmarks, KSh 550.00 (22%) for Audio, Speech & Sandbox Tooling, and KSh 450.00 (18%) for Verification, Onboarding & Payout Rails.',
    },
    {
      category: 'training',
      question: 'How do the active scheduled weekly courses (Mon–Sun) work?',
      answer:
        'All courses are active and scheduled across a Monday-through-Sunday cadence on your dashboard. Each day focuses on dedicated tracks—such as voice prompts, translation & idioms, verbatim transcription, 2D/3D & LiDAR annotation, video tracking, and RLHF grading—preparing you to pass calibration benchmarks.',
    },
    {
      category: 'tracks',
      question: 'What AI data and native-language tracks does AfriLugha cover?',
      answer:
        'AfriLugha covers multi-modal and native-language AI tracks including Voice & Speech Recording, Translation & Localization, Verbatim Transcription & Diarization, Intent, Sentiment & Named Entity (NER) Tagging, 2D Bounding Boxes & 3D LiDAR Cuboids, Video Object Tracking, and RLHF Response Grading.',
    },
    {
      category: 'languages',
      question: 'Which languages and dialects are supported?',
      answer:
        'Our workflows center on Kenyan and East African languages, idioms, proverbs, and regional accents—including Swahili, Kalenjin, Kikuyu, Dholuo, Kamba, Luhya, and English-to-local-language localization—aligned with active client dataset requirements.',
    },
    {
      category: 'payments',
      question: 'How do task batches, KSh balances, and M-Pesa payouts work?',
      answer:
        'Once you complete training and pass QA calibration, you qualify for production batches starting from KSh 16,000 minimum batch value. Approved earnings are tracked in Kenyan Shillings (KSh) in your wallet and withdrawn directly via M-Pesa.',
    },
    {
      category: 'privacy',
      question: 'How are contributor records and dataset submissions handled?',
      answer:
        'AfriLugha operates out of Nairobi in alignment with the Kenya Data Protection Act (2019), enforcing structured quality review standards and responsible handling of voice recordings, annotations, and account verification records.',
    },
  ];

  const categories = [
    { id: 'all', label: 'All FAQs' },
    { id: 'registration', label: 'Getting Started' },
    { id: 'tuition', label: 'Tuition (KSh 2,500.00)' },
    { id: 'training', label: 'Scheduled Courses' },
    { id: 'tracks', label: 'AI Data Tracks' },
    { id: 'languages', label: 'Languages' },
    { id: 'payments', label: 'KSh & M-Pesa' },
    { id: 'privacy', label: 'Privacy & Standards' },
  ];

  const filteredFaqs = faqData.filter((item) => {
    if (activeCategory !== 'all' && item.category !== activeCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F7FB] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-8 pb-16">
        {/* Title & Search */}
        <div className="text-center space-y-3 max-w-xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Find answers about the KSh 2,500.00 tuition breakdown, active scheduled courses (Mon–Sun), AI data tracks, KSh 16,000+ batches, and M-Pesa payouts.
          </p>

          {/* Search Input */}
          <div className="relative pt-2">
            <Search className="w-4 h-4 text-slate-400 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 mt-1" />
            <input
              type="text"
              placeholder="Search (e.g. tuition, schedule, M-Pesa, LiDAR, Swahili)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#FACC15] shadow-sm transition-colors"
            />
          </div>
        </div>

        {/* Responsive Wrapping Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs rounded-xl sm:rounded-2xl transition-all shadow-sm cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-[#FACC15] text-slate-950 font-extrabold shadow-amber-500/20'
                  : 'font-semibold bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/90 dark:border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Accordion FAQ List */}
        <div className="space-y-2.5 sm:space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="p-6 sm:p-8 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl sm:rounded-3xl text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 shadow-sm">
              No questions found matching your search. Try another keyword or clear your filter.
            </div>
          ) : (
            filteredFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden transition-colors shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3 sm:gap-4 focus:outline-none cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm md:text-base font-extrabold text-slate-900 dark:text-white leading-snug break-words">
                      {faq.question}
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#161F33] flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 border border-slate-200/80 dark:border-slate-700">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-amber-600 dark:text-[#FACC15]" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-200/80 dark:border-slate-800 pt-3.5 break-words">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};