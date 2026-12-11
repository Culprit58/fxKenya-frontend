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
        'Create a contributor account with your details and an active M-Pesa phone number, complete the one-time training activation payment, and work through the guided in-web learning modules before attempting available native-language tasks.',
    },
    {
      category: 'training',
      question: 'What happens during guided in-web training and qualification?',
      answer:
        'Training modules walk you through audio and text formatting standards, dialect expectations, and task rules right inside your browser. Completing your training and qualification checks prepares you to access suitable tasks when matching projects are available.',
    },
    {
      category: 'tracks',
      question: 'What kinds of native-language AI tasks does AfriLugha cover?',
      answer:
        'AfriLugha focuses on 7 native AI data tracks: Voice & Speech Recording, Intent & Sentiment Tagging, Translation & Localization, Transcription & Cleanup, Proverbs & Idioms Corpus, Prompt & Response Grading, and Dialect & Accent Packs.',
    },
    {
      category: 'languages',
      question: 'Which languages and dialects are supported?',
      answer:
        'Our workflows center on Kenyan and regional East African languages, idioms, proverbs, translations, and dialects—including Swahili, Kalenjin, Kikuyu, Luo, Kamba, Luhya, and English-to-local-language localization—depending on active project needs.',
    },
    {
      category: 'payments',
      question: 'How are balances tracked and how do M-Pesa payouts work?',
      answer:
        'Your contribution progress and approved earnings are tracked in Kenyan Shillings (KSh). Once tasks are submitted and approved under project guidelines, eligible payouts can be withdrawn conveniently via M-Pesa.',
    },
    {
      category: 'activation',
      question: 'Why is there a one-time training activation step?',
      answer:
        'Training activation unlocks structured online guidelines, practice workflows, and qualification access so contributors understand quality and language rules before working on native-language datasets.',
    },
    {
      category: 'privacy',
      question: 'How is contributor and language data handled?',
      answer:
        'AfriLugha operates with attention to data privacy and quality review standards, ensuring voice recordings, text annotations, and account records are handled responsibly across contributor workflows.',
    },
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
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-8 pb-16">
        {/* Title */}
        <div className="text-center space-y-3 max-w-xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Find answers about AfriLugha training, native-language tracks, qualification, KSh balances, and M-Pesa payouts.
          </p>

          {/* Search Input */}
          <div className="relative pt-2">
            <Search className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none mt-1" />
            <input
              type="text"
              placeholder="Type your question (e.g. training, M-Pesa, Swahili, tasks)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#FACC15] shadow-sm transition-colors"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 scrollbar-none">
          {[
            { id: 'all', label: 'All FAQs' },
            { id: 'registration', label: 'Getting Started' },
            { id: 'training', label: 'Training & Qualification' },
            { id: 'tracks', label: '7 Data Tracks' },
            { id: 'languages', label: 'Languages' },
            { id: 'payments', label: 'KSh & M-Pesa' },
            { id: 'privacy', label: 'Privacy & Standards' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-2 text-xs rounded-2xl transition-all whitespace-nowrap shadow-sm cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-[#FACC15] text-slate-950 font-extrabold shadow-amber-500/20'
                  : 'font-semibold bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/90 dark:border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Accordion FAQ list */}
        <div className="space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="p-8 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl text-center text-xs text-slate-500 dark:text-slate-400 shadow-sm">
              No questions found matching your search. Try another keyword or clear your filter.
            </div>
          ) : (
            filteredFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl overflow-hidden transition-colors shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 focus:outline-none cursor-pointer"
                  >
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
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
                    <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-200/80 dark:border-slate-800 pt-3.5">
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