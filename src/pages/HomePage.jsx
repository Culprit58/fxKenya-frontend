import React, { useEffect, useRef, useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { formatKES, formatQuotePrice, USD_TO_KES_RATE } from '../data/markets';
import {
  TrendingUp,
  ArrowRight,
  Cpu,
  Zap,
  Coins,
  Flame,
  Building2,
  Globe2,
  Smartphone,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';

const RevealOnScroll = ({ children, className = '', delayMs = 0 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transform transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
        visible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-6 motion-reduce:opacity-100'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const HomePage = ({ onNavigate, onOpenAuth }) => {
  const { markets, setSelectedMarketId } = useTrading();
  const [heroReady, setHeroReady] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const popularMarkets = markets.filter((m) => m.isPopular).slice(0, 6);

  const categories = [
    {
      id: 'synthetic',
      name: 'Voice & Speech Recording',
      icon: Cpu,
      description: 'Record natural spoken prompts in your native language and dialect for speech-to-text AI models.',
      badge: 'Audio Prompts',
      featured: 'Swahili, Kalenjin, Kikuyu',
    },
    {
      id: 'rise_fall',
      name: 'Intent & Sentiment Tagging',
      icon: Zap,
      description: 'Classify short everyday phrases by tone, urgency, and conversational intent with rapid review cycles.',
      badge: 'Fast Tasks',
      featured: 'Luo, Kamba, Luhya',
    },
    {
      id: 'forex',
      name: 'Translation & Localization',
      icon: TrendingUp,
      description: 'Translate and refine bilingual sentences so AI assistants understand idiomatic local phrasing.',
      badge: 'High Accuracy',
      featured: 'EN ↔ SW & Mother Tongues',
    },
    {
      id: 'crypto',
      name: 'Transcription & Cleanup',
      icon: Coins,
      description: 'Transcribe raw voice notes accurately and format punctuation, numbers, and local names.',
      badge: 'Text + Audio',
      featured: 'Field Clips & Interviews',
    },
    {
      id: 'commodities',
      name: 'Proverbs & Idioms Corpus',
      icon: Flame,
      description: 'Document authentic sayings, cultural expressions, and context notes that generic datasets miss.',
      badge: 'Cultural Context',
      featured: 'Idioms, Proverbs, Slang',
    },
    {
      id: 'stocks',
      name: 'Prompt & Response Grading',
      icon: Building2,
      description: 'Evaluate AI-generated answers in local languages for naturalness, accuracy, and cultural fit.',
      badge: 'RLHF & Quality',
      featured: 'Model Evaluation',
    },
    {
      id: 'indices',
      name: 'Dialect & Accent Packs',
      icon: Globe2,
      description: 'Contribute regional pronunciations and vocabulary packs across Kenyan and East African languages.',
      badge: 'Regional Packs',
      featured: 'Multi-Dialect Datasets',
    },
  ];

  return (
    <div className="space-y-14 sm:space-y-24 pb-20 transition-colors duration-200 overflow-x-clip">
      {/* Keyframes scoped cleanly to HomePage */}
      <style>{`
        @keyframes fxKenBurns {
          0% { transform: scale(1.02) translate3d(0, 0, 0); }
          50% { transform: scale(1.07) translate3d(-1.2%, -0.8%, 0); }
          100% { transform: scale(1.02) translate3d(0, 0, 0); }
        }
        @keyframes fxFloatGlow {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.55; }
          50% { transform: translate3d(12px, -10px, 0) scale(1.08); opacity: 0.85; }
        }
        .fx-hero-bg {
          animation: fxKenBurns 22s ease-in-out infinite;
          will-change: transform;
        }
        .fx-ambient-orb {
          animation: fxFloatGlow 8s ease-in-out infinite;
          will-change: transform, opacity;
        }
        @media (prefers-reduced-motion: reduce) {
          .fx-hero-bg, .fx-ambient-orb {
            animation: none !important;
          }
        }
      `}</style>

      {/* HERO SECTION WITH UNIFIED hero5.png BACKGROUND ON MOBILE & DESKTOP */}
      <section className="relative overflow-hidden border-b border-[#e5e5e8] dark:border-[#242428] min-h-[540px] sm:min-h-[580px] flex items-center">
        {/* Background Layer: hero5.png across all viewports */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img
            src="/hero5.png"
            alt=""
            className="fx-hero-bg w-full h-full object-cover object-[76%_25%] sm:object-center"
          />

          {/* Contrast Scrims: stronger vertical scrim on mobile, directional scrim on desktop */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0b0c]/88 via-[#0b0b0c]/75 to-[#0b0b0c]/95 sm:bg-gradient-to-r sm:from-[#0b0b0c]/95 sm:via-[#0b0b0c]/78 sm:to-[#0b0b0c]/35" />
          <div className="fx-ambient-orb absolute -top-20 -left-20 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#f9572a]/20 blur-3xl" />
          <div className="fx-ambient-orb absolute bottom-0 right-0 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-emerald-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 w-full py-12 sm:py-20 lg:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-6 text-left">
            <h1
              style={{ transitionDelay: '90ms' }}
              className={`text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08] text-balance drop-shadow-md transform transition-all duration-700 ease-out ${
                heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
              }`}
            >
              Train AI in Native Languages. <br />
              <span className="text-[#f9572a]">One Training Workspace.</span>
            </h1>

            <p
              style={{ transitionDelay: '180ms' }}
              className={`text-sm sm:text-base lg:text-lg text-slate-200/95 max-w-2xl leading-relaxed transform transition-all duration-700 ease-out ${
                heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
              }`}
            >
              Complete guided in-web training modules and contribute voice, translation, and annotation tasks in your mother tongue—all tracked in{' '}
              <strong className="text-white">Kenyan Shillings (KSh)</strong> with a one-time{' '}
              <strong className="text-white">KSh 100 training activation</strong> and{' '}
              <strong className="text-white">M-Pesa</strong> payouts.
            </p>

            {/* CTAs */}
            <div
              style={{ transitionDelay: '260ms' }}
              className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1 transform transition-all duration-700 ease-out ${
                heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
              }`}
            >
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="px-6 py-3.5 bg-[#f9572a] hover:bg-[#e0461b] active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#f9572a]/35 transition-all flex items-center justify-center gap-2 group"
              >
                <span>Activate Training (KSh 100)</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('markets')}
                className="px-6 py-3.5 bg-white/10 hover:bg-white/20 active:scale-[0.99] backdrop-blur-md text-white font-semibold text-sm rounded-xl border border-white/20 transition-all text-center"
              >
                Explore Language Tracks
              </button>
            </div>

            {/* Trust bullet features */}
            <div
              style={{ transitionDelay: '340ms' }}
              className={`grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-white/15 text-xs text-slate-300 font-mono transform transition-all duration-700 ease-out ${
                heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
              }`}
            >
              <div className="p-3 sm:p-3.5 rounded-xl bg-black/45 sm:bg-black/35 backdrop-blur-md border border-white/15 hover:border-[#f9572a]/50 transition-colors">
                <div className="text-white font-bold text-base sm:text-lg tabular-nums">
                  KSh 100
                </div>
                <div className="text-slate-300/90">One-Time Training Fee</div>
              </div>
              <div className="p-3 sm:p-3.5 rounded-xl bg-black/45 sm:bg-black/35 backdrop-blur-md border border-white/15 hover:border-emerald-400/50 transition-colors">
                <div className="text-emerald-400 font-bold text-base sm:text-lg flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span>M-Pesa</span>
                </div>
                <div className="text-slate-300/90">STK Activation & Payouts</div>
              </div>
              <div className="p-3 sm:p-3.5 rounded-xl bg-black/45 sm:bg-black/35 backdrop-blur-md border border-white/15 hover:border-[#f9572a]/50 transition-colors">
                <div className="text-[#ff8764] font-bold text-base sm:text-lg tabular-nums">
                  7 Task Types
                </div>
                <div className="text-slate-300/90">In-Web Guided Training</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR LANGUAGE TRACKS / TASKS STRIP */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#121214] dark:text-white tracking-tight">
              Active Native Language Queues
            </h2>
            <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
              Live task batch rates with direct KSh earnings reference
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('markets')}
            className="text-xs font-semibold text-[#f9572a] hover:text-[#e0461b] flex items-center gap-1 self-start sm:self-auto group"
          >
            <span>View all 30+ language batches</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {popularMarkets.map((m, idx) => {
            const isPositive = m.change24h >= 0;
            return (
              <RevealOnScroll key={m.id} delayMs={idx * 60}>
                <div
                  onClick={() => {
                    setSelectedMarketId(m.id);
                    onNavigate('trade');
                  }}
                  className="p-4 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] hover:border-[#f9572a] dark:hover:border-[#f9572a] rounded-2xl cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#f9572a]/5 group shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#121214] dark:text-white text-sm group-hover:text-[#f9572a] transition-colors">
                        {m.symbol}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#f0f0f2] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] uppercase font-mono">
                        {m.category.replace('_', ' ')}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-mono font-bold ${
                        isPositive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {m.change24h.toFixed(2)}%
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between mt-3 pt-2.5 border-t border-[#e5e5e8] dark:border-[#242428] font-mono">
                    <span className="text-base font-bold text-[#121214] dark:text-white tabular-nums">
                      {formatQuotePrice(m.currentBid, m.digits)}
                    </span>
                    <span className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
                      ≈{' '}
                      {formatKES(
                        m.currentBid * (m.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE)
                      )}
                    </span>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </RevealOnScroll>

      {/* 7 TRAINING & TASK CATEGORIES SECTION */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
            Explore 7 Native AI Data Tracks
          </h2>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93]">
            One activated contributor account unlocks structured web training and hands-on dataset work across multiple language tasks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <RevealOnScroll key={cat.id} delayMs={idx * 55}>
                <div className="h-full p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl hover:border-[#f9572a]/60 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 shadow-sm group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#f9572a]/10 text-[#f9572a] border border-[#f9572a]/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-[#f9572a] group-hover:text-white transition-all duration-300">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                        {cat.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#121214] dark:text-white mb-1">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#e5e5e8] dark:border-[#242428] flex items-center justify-between text-xs">
                    <span className="text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93]">
                      Focus: <strong className="text-[#121214] dark:text-slate-200">{cat.featured}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('trade')}
                      className="text-[#f9572a] hover:text-[#e0461b] font-semibold flex items-center gap-1 group/btn"
                    >
                      <span>Start</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </RevealOnScroll>

      {/* HOW IT WORKS */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="p-6 sm:p-10 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-3xl shadow-sm">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
              How It Works
            </h2>
            <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93]">
              Activate your training seat and start contributing in 5 straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up in seconds with your details and M-Pesa phone number.' },
              { step: '02', title: 'Pay KSh 100 Fee', desc: 'Complete the one-time KSh 100 M-Pesa STK training fee to unlock.' },
              { step: '03', title: 'Train on the Web', desc: 'Finish interactive in-app guidelines and practice prompts before tasks.' },
              { step: '04', title: 'Pick Task Queue', desc: 'Select native voice, translation, or annotation batches in KSh.' },
              { step: '05', title: 'Submit & Withdraw', desc: 'Complete approved submissions and withdraw earnings via M-Pesa.' },
            ].map((s, idx) => (
              <RevealOnScroll key={s.step} delayMs={idx * 70}>
                <div className="h-full p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] hover:border-[#f9572a]/50 rounded-2xl relative space-y-2 transition-all duration-300 hover:-translate-y-0.5">
                  <span className="text-xs font-mono font-bold text-[#f9572a]">{s.step}</span>
                  <h4 className="text-sm font-bold text-[#121214] dark:text-white">{s.title}</h4>
                  <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </RevealOnScroll>

      {/* WHY CHOOSE PLATFORM */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#121214] dark:text-white tracking-tight leading-tight">
              Built Specifically for Native-Language AI Training
            </h2>
            <p className="text-sm text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
              Most global AI data tools overlook local languages and complicate payouts for Kenyan contributors. This platform pairs structured in-web training—unlocked after a one-time KSh 100 fee—with KSh tracking and M-Pesa workflows.
            </p>

            <div className="space-y-3.5">
              {[
                {
                  title: 'One-Time KSh 100 Training Unlock',
                  text: 'A single activation fee unlocks your full web training modules and contributor tools—no recurring subscription.',
                },
                {
                  title: 'In-Web Training Before Tasks',
                  text: 'Learn formatting rules, audio standards, and dialect expectations right inside the browser before tackling live tasks.',
                },
                {
                  title: 'Authentic Local Language Focus',
                  text: 'Built around real Kenyan and regional speech, idioms, translations, and text annotation workflows.',
                },
                {
                  title: 'KSh Balances & M-Pesa Flow',
                  text: 'Track progress and payouts in Kenyan Shillings with seamless M-Pesa STK and payout support.',
                },
              ].map((feat, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/60 dark:hover:bg-[#141416]/70 transition-colors"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#f9572a] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-[#121214] dark:text-white">
                      {feat.title}
                    </h4>
                    <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">{feat.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-[#e5e5e8] dark:border-[#242428] shadow-xl group">
            <img
              src="/nairobi.png"
              alt="Nairobi Native Language AI Operations"
              className="w-full h-72 sm:h-96 object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 p-4 bg-white/95 dark:bg-[#141416]/95 backdrop-blur-md rounded-xl border border-[#e5e5e8] dark:border-[#242428] text-xs text-[#6e6e73] dark:text-[#8e8e93] shadow-lg">
              <strong className="text-[#121214] dark:text-white">
                Built in Nairobi, Kenya:
              </strong>{' '}
              Supporting native-language contributors with clear web guidelines, quality checks, and M-Pesa workflows.
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {/* FOOTER CTA */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="relative overflow-hidden text-center py-12 px-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-3xl space-y-6 shadow-sm">
          <div className="fx-ambient-orb -top-16 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-[#f9572a]/10 blur-3xl pointer-events-none absolute" />
          <div className="relative z-10 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
              Ready to train on native-language AI tasks?
            </h2>
            <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93] max-w-xl mx-auto">
              Create your account and unlock in-web training modules with a one-time KSh 100 fee.
            </p>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#f9572a] hover:bg-[#e0461b] active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all inline-flex items-center justify-center gap-2 group"
            >
              <span>Activate Training Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  );
};
 
