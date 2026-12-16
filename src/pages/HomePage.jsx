import React, { useEffect, useRef, useState } from 'react';
import { useTrading } from '../context/TradingContext';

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
  Video,
  Sparkles,
  CalendarCheck,
  Award,
  Briefcase,
  ShieldCheck,
  CheckCircle,
  Scan,
  Box,
  Film,
  Mic,
  FileText,
  Layers,
  Users,
  Clock,
} from 'lucide-react';

const RevealOnScroll = ({
  children,
  className = '',
  delayMs = 0,
}) => {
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
      {
        threshold: 0.1,
        rootMargin: '0px 0px -20px 0px',
      }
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
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-6 scale-[0.98] motion-reduce:opacity-100 motion-reduce:scale-100'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const HomePage = ({ onNavigate, onOpenAuth }) => {
  const { markets } = useTrading();
  const [heroReady, setHeroReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedWeek, setSelectedWeek] = useState('week1');

  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const current = Math.min(
        100,
        Math.max(0, (window.scrollY / docHeight) * 100)
      );
      setScrollProgress(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const categories = [
    {
      id: 'synthetic',
      name: 'Voice & Speech Recording',
      icon: Cpu,
      description:
        'Record natural spoken prompts in your native language and dialect for speech-to-text AI models.',
      badge: 'Audio Prompts',
      featured: 'Swahili, Kalenjin, Kikuyu',
    },
    {
      id: 'rise_fall',
      name: 'Intent & Sentiment Tagging',
      icon: Zap,
      description:
        'Classify short everyday phrases by tone, urgency, and conversational intent with rapid review cycles.',
      badge: 'Fast Tasks',
      featured: 'Luo, Kamba, Luhya',
    },
    {
      id: 'forex',
      name: 'Translation & Localization',
      icon: TrendingUp,
      description:
        'Translate and refine bilingual sentences so AI assistants understand idiomatic local phrasing.',
      badge: 'High Accuracy',
      featured: 'EN ↔ SW & Mother Tongues',
    },
    {
      id: 'crypto',
      name: 'Transcription & Cleanup',
      icon: Coins,
      description:
        'Transcribe raw voice notes accurately and format punctuation, numbers, and local names.',
      badge: 'Text + Audio',
      featured: 'Field Clips & Interviews',
    },
    {
      id: 'commodities',
      name: 'Proverbs & Idioms Corpus',
      icon: Flame,
      description:
        'Document authentic sayings, cultural expressions, and context notes that generic datasets miss.',
      badge: 'Cultural Context',
      featured: 'Idioms, Proverbs, Slang',
    },
    {
      id: 'stocks',
      name: 'Prompt & Response Grading',
      icon: Building2,
      description:
        'Evaluate AI-generated answers in local languages for naturalness, accuracy, and cultural fit.',
      badge: 'RLHF & Quality',
      featured: 'Model Evaluation',
    },
    {
      id: 'indices',
      name: 'Dialect & Accent Packs',
      icon: Globe2,
      description:
        'Contribute regional pronunciations and vocabulary packs across Kenyan and East African languages.',
      badge: 'Regional Packs',
      featured: 'Multi-Dialect Datasets',
    },
  ];

  const annotationDisciplines = [
    {
      title: 'Image Labeling & Segmentation',
      icon: Scan,
      tag: 'Computer Vision',
      summary:
        'Draw 2D bounding boxes, trace polygonal masks, mark keypoints/landmarks, and perform semantic, instance, and panoptic pixel segmentation.',
      skills: [
        'Bounding Boxes & Polygons',
        'Semantic & Instance Segmentation',
        'Panoptic Masks & Keypoints',
      ],
    },
    {
      title: '3D Cuboids & LiDAR Point Clouds',
      icon: Box,
      tag: 'Spatial AI',
      summary:
        'Label 3D bounding cuboids, segment LiDAR point clouds, and annotate geospatial/drone scenes with depth and orientation accuracy.',
      skills: [
        '3D Cuboid Annotation',
        'Point Cloud Segmentation',
        'Geospatial & Map Tagging',
      ],
    },
    {
      title: 'Video Tracking & Temporal Events',
      icon: Film,
      tag: 'Motion & Video',
      summary:
        'Track moving objects frame-by-frame or via keyframe interpolation, and segment video timelines by action and activity.',
      skills: [
        'Object ID Tracking',
        'Keyframe Interpolation',
        'Action & Timestamp Tagging',
      ],
    },
    {
      title: 'NLP, NER & Idiom Localization',
      icon: FileText,
      tag: 'Text & Languages',
      summary:
        'Tag named entities (NER), intents, sentiment/tone, grammar/POS, and natural translations across African languages.',
      skills: [
        'NER, Intent & Sentiment',
        'Idioms & Dialect Corpus',
        'Multilingual Translation',
      ],
    },
    {
      title: 'Voice, Transcription & Diarization',
      icon: Mic,
      tag: 'Speech & Audio',
      summary:
        'Record clean voice prompts, transcribe verbatim or normalized speech, separate speakers (diarization), and tag acoustic events.',
      skills: [
        'Verbatim Transcription',
        'Speaker Diarization',
        'Voice Prompts & Audio Tags',
      ],
    },
    {
      title: 'LLM Response Grading & QA',
      icon: Layers,
      tag: 'RLHF & Calibration',
      summary:
        'Audit AI replies for hallucinations, cultural accuracy, and natural local phrasing while calibrating peer quality.',
      skills: [
        'Response Ranking & Grading',
        'Hallucination Detection',
        'QA & Inter-Annotator Checks',
      ],
    },
  ];

  const twoWeekCurriculum = {
    week1: {
      label: 'Week 1: Core Foundations & Multi-Modal Labeling',
      badge: 'Days 1–7',
      items: [
        {
          day: 'Days 1–2',
          title: '1-on-1 Google Meet Kickoff & Guidelines',
          detail:
            'Live onboarding session, workspace walkthrough, quality rules, and setup for audio, text, and visual tools.',
        },
        {
          day: 'Days 3–4',
          title: 'Text, Native Language & Audio Basics',
          detail:
            'Hands-on drills in NER, intent/sentiment tagging, translation, voice recording, transcription, and speaker diarization.',
        },
        {
          day: 'Days 5–7',
          title: 'Labeling, Segmentation, 3D & Video Tracking',
          detail:
            'Practice bounding boxes, polygons, semantic/instance/panoptic segmentation, keypoints, 3D cuboids, and video tracking.',
        },
      ],
    },
    week2: {
      label: 'Week 2: Hard Calibration, Certification & Direct Hire',
      badge: 'Days 8–14',
      items: [
        {
          day: 'Days 8–10',
          title: 'Edge Cases, Noisy Data & LLM Grading',
          detail:
            'Tackle complex boundaries, overlapping speech, non-literal idioms, hallucination checks, and response evaluation.',
        },
        {
          day: 'Days 11–12',
          title: '1-on-1 Google Meet Review & Speed Drills',
          detail:
            'Personal mentor feedback on your practice submissions to boost accuracy, consistency, and task speed.',
        },
        {
          day: 'Days 13–14',
          title: 'Certification & Train-to-Hire Allocation',
          detail:
            'Pass final calibration to graduate from Cohort 4 and move directly into paid production projects on your workspace.',
        },
      ],
    },
  };

  const certificationSteps = [
    {
      title: '1. 2-Week Train-to-Hire Bootcamp',
      subtitle: 'Cohort 4 · KSh 2,500',
      desc: 'Secure your Cohort 4 slot (starts Monday, Dec 21) for KSh 2,500 tuition and train live via 1-on-1 Google Meet plus web modules.',
      icon: Video,
      color: 'from-amber-400 to-orange-500',
    },
    {
      title: '2. Pass Calibration & Certify',
      subtitle: 'Verified Readiness',
      desc: 'Complete practical calibration checks across labeling, segmentation, audio, and NLP tracks to earn your AfriLugha Certification.',
      icon: Award,
      color: 'from-[#FACC15] to-amber-500',
    },
    {
      title: '3. Hired Into Paid Production Queues',
      subtitle: 'Train-to-Hire Pipeline',
      desc: 'We train to hire—certified graduates are onboarded directly into active project queues and paid in KSh via M-Pesa.',
      icon: Briefcase,
      color: 'from-emerald-400 to-teal-500',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Reserve Cohort 4 Slot',
      desc: 'Create your account and claim one of the limited Cohort 4 spots starting Monday, Dec 21.',
    },
    {
      step: '02',
      title: 'Pay KSh 2,500 Tuition',
      desc: 'Complete your KSh 2,500 tuition via M-Pesa to unlock all modules and 1-on-1 Meet booking.',
    },
    {
      step: '03',
      title: '2-Week Live + Web Training',
      desc: 'Master labeling, segmentation, audio, and NLP through 1-on-1 Google Meet classes and drills.',
    },
    {
      step: '04',
      title: 'Certify & Get Hired',
      desc: 'Pass final calibration to graduate into our Train-to-Hire production team with allocated jobs.',
    },
    {
      step: '05',
      title: 'Deliver & Withdraw KSh',
      desc: 'Complete assigned project tasks, pass QA review, and withdraw your earnings via M-Pesa.',
    },
  ];

  const activeCurriculum = twoWeekCurriculum[selectedWeek];

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 space-y-14 sm:space-y-20 lg:space-y-24 pb-16 sm:pb-20 transition-colors duration-200 overflow-x-clip">
      {/* Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 z-50 bg-transparent pointer-events-none"
      >
        <div
          style={{ width: `${scrollProgress}%` }}
          className="h-full bg-gradient-to-r from-[#FACC15] via-[#F9572A] to-emerald-400 transition-[width] duration-150 ease-out"
        />
      </div>

      <style>{`
        @keyframes fxKenBurns {
          0% { transform: scale(1.02) translate3d(0, 0, 0); }
          50% { transform: scale(1.06) translate3d(-1%, -0.5%, 0); }
          100% { transform: scale(1.02) translate3d(0, 0, 0); }
        }

        @keyframes fxFloatGlow {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.35; }
          50% { transform: translate3d(15px, -15px, 0) scale(1.1); opacity: 0.65; }
        }

        @keyframes fxShimmerSweep {
          0% { transform: translateX(-150%) skewX(-18deg); }
          50%, 100% { transform: translateX(250%) skewX(-18deg); }
        }

        .fx-hero-bg {
          animation: fxKenBurns 24s ease-in-out infinite;
          will-change: transform;
        }

        .fx-ambient-orb {
          animation: fxFloatGlow 10s ease-in-out infinite;
          will-change: transform, opacity;
        }

        .fx-shimmer-btn::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.4),
            transparent
          );
          animation: fxShimmerSweep 4.5s ease-in-out infinite;
          pointer-events: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .fx-hero-bg,
          .fx-ambient-orb,
          .fx-shimmer-btn::after {
            animation: none !important;
          }
        }
      `}</style>

      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden border-b border-slate-200/90 dark:border-slate-800 min-h-[650px] md:min-h-[670px] flex items-center pt-8 pb-12 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
        >
          <img
            src="/bg1.jpeg"
            alt="AfriLugha African Language AI Workspace"
            className="fx-hero-bg absolute inset-0 w-full h-full object-cover object-[75%_center] sm:object-center opacity-75 sm:opacity-85"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#070B14]/90 via-[#070B14]/82 to-[#070B14]/96 sm:bg-gradient-to-r sm:from-[#070B14]/95 sm:via-[#070B14]/78 sm:to-[#070B14]/35" />

          <div className="fx-ambient-orb -top-24 -left-20 w-72 sm:w-[480px] h-72 sm:h-[480px] rounded-full bg-[#FACC15]/15 blur-[120px] absolute" />
          <div className="fx-ambient-orb bottom-10 right-0 w-64 sm:w-[400px] h-64 sm:h-[400px] rounded-full bg-[#F9572A]/15 blur-[100px] absolute" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 xl:col-span-8 space-y-5 sm:space-y-6 max-w-2xl lg:max-w-none text-left">
              <div
                style={{ transitionDelay: '40ms' }}
                className={`flex flex-wrap items-center gap-2 transform transition-all duration-700 ease-out ${
                  heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-[#FACC15]">
                  <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                  <span>We Train to Hire · Cohort 4 Starts Monday, Dec 21</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/20 backdrop-blur-md border border-rose-400/35 text-xs font-extrabold text-rose-200">
                  <Clock className="w-3.5 h-3.5 text-rose-300" />
                  <span>Limited Slots · KSh 2,500 Tuition</span>
                </span>
              </div>

              <h1
                style={{ transitionDelay: '90ms' }}
                className={`text-[2.25rem] sm:text-[3.25rem] lg:text-[3.75rem] leading-[1.1] font-extrabold tracking-tight text-white drop-shadow-lg transform transition-all duration-700 ease-out ${
                  heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
              >
                We Train to Hire in AI Data.
                <br />
                <span className="text-[#FACC15] drop-shadow-[0_4px_12px_rgba(250,204,21,0.25)]">
                  2 Weeks to Certification.
                </span>
              </h1>

              <div
                style={{ transitionDelay: '160ms' }}
                className={`bg-[#070B14]/75 backdrop-blur-md border border-white/10 p-4 sm:p-5 rounded-2xl space-y-3.5 shadow-xl transform transition-all duration-700 ease-out ${
                  heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
              >
                <p className="text-sm sm:text-base lg:text-[17px] text-slate-200 leading-relaxed">
                  Join <strong className="text-white">Cohort 4</strong> starting{' '}
                  <strong className="text-[#FACC15]">Monday, Dec 21</strong> for{' '}
                  <strong className="text-white">KSh 2,500 tuition</strong>. Train 1-on-1 via Google Meet across labeling, segmentation, 3D/video tracking, voice, and native African language NLP—built to move qualified graduates directly into paid work.
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#FACC15] font-bold">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Train-to-Hire Pipeline Upon Calibration</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-rose-300">
                    <Users className="w-4 h-4 shrink-0" />
                    <span>Strictly Limited Cohort 4 Slots</span>
                  </span>
                </div>
              </div>

              <div
                style={{ transitionDelay: '240ms' }}
                className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1 transform transition-all duration-700 ease-out ${
                  heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="fx-shimmer-btn relative overflow-hidden w-full sm:w-auto min-h-[54px] px-7 py-4 bg-[#FACC15] hover:bg-[#EAB308] active:scale-[0.99] text-slate-950 font-extrabold text-base rounded-2xl shadow-lg shadow-amber-500/25 transition-all flex items-center justify-center gap-2 group cursor-pointer focus-visible:outline-none"
                >
                  <span>Join Cohort 4 (KSh 2,500)</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('markets')}
                  className="w-full sm:w-auto min-h-[54px] px-7 py-4 bg-white/10 hover:bg-white/20 active:scale-[0.99] backdrop-blur-md text-white font-bold text-base rounded-2xl border border-white/20 transition-all text-center cursor-pointer"
                >
                  Explore Annotation Tracks
                </button>
              </div>

              <div
                style={{ transitionDelay: '320ms' }}
                className={`grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-white/15 text-xs text-slate-300 transform transition-all duration-700 ease-out ${
                  heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
              >
                <div className="p-3.5 rounded-xl bg-slate-900/55 backdrop-blur-md border border-white/10 hover:border-[#FACC15]/50 transition-colors">
                  <div className="text-[#FACC15] font-extrabold text-sm sm:text-base">
                    Cohort 4 · Mon Dec 21
                  </div>
                  <div className="text-slate-300/85 mt-0.5">Limited Seats Available</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/55 backdrop-blur-md border border-white/10 hover:border-emerald-400/50 transition-colors">
                  <div className="text-emerald-400 font-extrabold text-sm sm:text-base flex items-center gap-1">
                    <Briefcase className="w-4 h-4" />
                    <span>Train to Hire</span>
                  </div>
                  <div className="text-slate-300/85 mt-0.5">Direct Queue Placement</div>
                </div>

                <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-slate-900/55 backdrop-blur-md border border-white/10 hover:border-[#FACC15]/50 transition-colors">
                  <div className="text-white font-extrabold text-sm sm:text-base">
                    KSh 2,500 Tuition
                  </div>
                  <div className="text-slate-300/85 mt-0.5">2 Weeks + 1-on-1 Meet</div>
                </div>
              </div>
            </div>

            <div
              style={{ transitionDelay: '280ms' }}
              className={`hidden lg:block lg:col-span-5 xl:col-span-4 transform transition-all duration-700 ease-out ${
                heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              <div className="rounded-3xl bg-[#0B101D]/88 backdrop-blur-xl border border-white/15 p-6 shadow-2xl space-y-4 text-white">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Cohort 4 Enrollment Open
                  </span>
                  <span className="text-xs font-extrabold text-rose-300">
                    Limited Slots
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-lg font-extrabold text-white">
                    Train-to-Hire Intake · Mon, Dec 21
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    We train our own production contributors. Complete the 2-week program, pass calibration, and transition directly into paid tasks.
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                      2-Week Tuition Fee
                    </p>
                    <p className="text-xl font-extrabold text-[#FACC15]">
                      KSh 2,500
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                      Intake Start
                    </p>
                    <p className="text-xs font-extrabold text-white">
                      Monday, Dec 21
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs pt-1 border-t border-white/10">
                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded bg-amber-500/15 flex items-center justify-center shrink-0 text-[#FACC15] font-bold">1</div>
                    <div>
                      <p className="font-bold text-white">1-on-1 Google Meet Coaching</p>
                      <p className="text-slate-400">Personal mentorship across all tracks</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded bg-amber-500/15 flex items-center justify-center shrink-0 text-[#FACC15] font-bold">2</div>
                    <div>
                      <p className="font-bold text-white">Certification &amp; Calibration</p>
                      <p className="text-slate-400">Verified accuracy across vision, audio &amp; NLP</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded bg-emerald-500/15 flex items-center justify-center shrink-0 text-emerald-400 font-bold">3</div>
                    <div>
                      <p className="font-bold text-white">We Train to Hire</p>
                      <p className="text-slate-400">Direct placement into paid project queues</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="w-full py-3 px-4 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Reserve Cohort 4 Slot · KSh 2,500</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COHORT 4 TRAIN-TO-HIRE CALLOUT BANNER */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="rounded-3xl bg-white/95 dark:bg-slate-900/80 backdrop-blur-xl border border-amber-400/50 dark:border-[#FACC15]/30 p-5 sm:p-7 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FACC15] text-slate-950 text-xs font-extrabold uppercase tracking-wider">
                Train-to-Hire Intake
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/25 text-xs font-bold">
                Limited Slots Only
              </span>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Starts Monday, December 21 · Tuition: <strong className="text-slate-900 dark:text-white">KSh 2,500</strong>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              We Don’t Just Teach Theory — We Train to Hire Our Own Contributors
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              EveryCohort 4 spot is designed to prepare production-ready annotators for active AI data contracts. Graduate from the 2-week program, pass your quality calibration, and move directly into paid tasks with M-Pesa payouts.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="shrink-0 min-h-[50px] px-6 py-3.5 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-extrabold text-sm shadow-md shadow-amber-500/20 transition-all inline-flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Claim Cohort 4 Seat</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </RevealOnScroll>

      {/* COMPLETE AI ANNOTATION & LABELING TRACKS */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-xs font-bold text-amber-700 dark:text-[#FACC15]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>FULL AI ANNOTATION CURRICULUM</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            All AI Labeling, Segmentation &amp; Data Tracks
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Build job-ready skills across computer vision, 3D/LiDAR, video tracking, speech transcription, native African language NLP, and AI response grading.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {annotationDisciplines.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealOnScroll key={item.title} delayMs={idx * 60}>
                <div className="h-full p-5 sm:p-6 rounded-3xl bg-white/85 dark:bg-slate-900/65 backdrop-blur-md border border-slate-200/90 dark:border-white/10 hover:border-[#FACC15] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 shadow-sm group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-11 h-11 rounded-2xl bg-amber-400/15 text-amber-700 dark:text-[#FACC15] border border-amber-400/30 flex items-center justify-center group-hover:bg-[#FACC15] group-hover:text-slate-950 transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {item.tag}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-3 border-t border-slate-200/80 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200">
                    {item.skills.map((skill) => (
                      <li key={skill} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15] shrink-0" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </RevealOnScroll>

      {/* 2-WEEK INTENSIVE TRAINING SCHEDULE */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="rounded-3xl bg-white/90 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 lg:p-10 space-y-6 shadow-sm relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-[#FACC15]">
                <Award className="w-4 h-4" />
                <span>Cohort 4 · 2-Week Train-to-Hire Syllabus</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {activeCurriculum.label}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Starts Monday, December 21 (Tuition: KSh 2,500). Includes 1-on-1 Google Meet coaching, hands-on calibration, and direct placement into active paid queues for certified graduates.
              </p>
            </div>

            <div className="inline-flex rounded-2xl bg-slate-100 dark:bg-slate-950/80 p-1 border border-slate-200/90 dark:border-white/10 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setSelectedWeek('week1')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  selectedWeek === 'week1'
                    ? 'bg-[#FACC15] text-slate-950 shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Week 1 (Days 1–7)
              </button>
              <button
                type="button"
                onClick={() => setSelectedWeek('week2')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  selectedWeek === 'week2'
                    ? 'bg-[#FACC15] text-slate-950 shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Week 2 (Days 8–14)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {activeCurriculum.items.map((block, idx) => (
              <div
                key={block.day}
                className="p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/65 border border-slate-200/80 dark:border-white/10 hover:border-[#FACC15] transition-all space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-extrabold text-amber-700 dark:text-[#FACC15] bg-amber-400/15 px-2.5 py-1 rounded-lg border border-amber-400/25">
                    {block.day}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {block.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {block.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-700 dark:text-slate-200">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-[#FACC15] shrink-0" />
              <span>
                We train to hire: pass calibration after 2 weeks to unlock direct paid task allocation in your workspace
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="text-amber-700 dark:text-[#FACC15] font-extrabold flex items-center gap-1 hover:underline shrink-0 cursor-pointer"
            >
              <span>Enroll in Cohort 4 (KSh 2,500)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </RevealOnScroll>

      {/* CERTIFICATION TO DIRECT JOB ALLOCATION */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="rounded-3xl bg-white/90 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 lg:p-10 space-y-8 shadow-sm relative overflow-hidden">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-xs font-bold text-amber-700 dark:text-[#FACC15]">
              <Briefcase className="w-4 h-4" />
              <span>WE TRAIN TO HIRE</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              From 2-Week Training to Direct Job Allocation
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Our training exists to build our active contributor workforce. Complete Cohort 4, earn certification, and step directly into paid tasks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            {certificationSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <RevealOnScroll key={step.title} delayMs={idx * 100}>
                  <div className="h-full p-5 sm:p-6 rounded-2xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 hover:border-[#FACC15] transition-all duration-300 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${step.color} text-slate-950 flex items-center justify-center shadow-md`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-mono font-bold text-amber-700 dark:text-[#FACC15] uppercase tracking-wider bg-amber-400/10 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-amber-400/20 dark:border-white/10">
                          {step.subtitle}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 dark:border-white/5 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>{idx === 2 ? 'Direct queue placement unlocked' : 'Supported with 1-on-1 guidance'}</span>
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </RevealOnScroll>

      {/* NATIVE LANGUAGE AI TRACKS */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            7 Native African Language AI Tracks
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Contribute voice recordings, translations, transcriptions, idioms, and evaluation data across local languages.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;

            return (
              <RevealOnScroll key={cat.id} delayMs={idx * 55}>
                <div className="h-full p-5 bg-white/85 dark:bg-slate-900/65 backdrop-blur-md border border-slate-200/90 dark:border-white/10 rounded-3xl hover:border-[#FACC15] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 shadow-sm group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-11 h-11 rounded-2xl bg-amber-400/15 text-amber-700 dark:text-[#FACC15] border border-amber-400/30 flex items-center justify-center group-hover:scale-110 group-hover:bg-[#FACC15] group-hover:text-slate-950 transition-all duration-300">
                        <Icon className="w-5 h-5" />
                      </div>

                      <span className="text-[10px] sm:text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-bold text-right">
                        {cat.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-2">
                        {cat.name}
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80 dark:border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-relaxed">
                      Focus:{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {cat.featured}
                      </strong>
                    </span>

                    <button
                      type="button"
                      onClick={() => onNavigate('trade')}
                      className="text-amber-700 dark:text-[#FACC15] hover:text-amber-800 dark:hover:text-[#EAB308] font-extrabold flex items-center gap-1 group/btn shrink-0 py-1 cursor-pointer"
                    >
                      <span>Explore</span>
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
        <div className="p-5 sm:p-8 lg:p-10 rounded-3xl bg-white/85 dark:bg-slate-900/65 backdrop-blur-md border border-slate-200/90 dark:border-white/10 shadow-sm">
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              How Train-to-Hire Works
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Five clear steps from Cohort 4 registration to paid AI data production.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {steps.map((s, idx) => (
              <RevealOnScroll key={s.step} delayMs={idx * 70}>
                <div className="h-full p-4 bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-white/10 hover:border-[#FACC15] rounded-2xl relative space-y-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-amber-400/15 text-xs font-mono font-extrabold text-amber-700 dark:text-[#FACC15]">
                    {s.step}
                  </span>

                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {s.title}
                  </h4>

                  <p className="text-sm sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </RevealOnScroll>

      {/* FOOTER CTA */}
      <RevealOnScroll className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="relative overflow-hidden text-center py-10 sm:py-14 px-5 sm:px-8 rounded-3xl bg-white/85 dark:bg-slate-900/65 backdrop-blur-md border border-slate-200/90 dark:border-white/10 space-y-5 sm:space-y-6 shadow-sm">
          <div className="fx-ambient-orb -top-16 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-[#FACC15]/15 blur-3xl pointer-events-none absolute" />

          <div className="relative z-10 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-700 dark:text-rose-300">
              <span>Cohort 4 Starts Monday, Dec 21 · Limited Slots</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              We Train to Hire — Reserve Your Cohort 4 Spot
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
              Enroll for <strong className="text-slate-900 dark:text-white">KSh 2,500</strong>, complete the 2-week program with 1-on-1 Google Meet coaching, earn certification, and transition directly into paid AI annotation tasks.
            </p>

            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="fx-shimmer-btn relative overflow-hidden w-full sm:w-auto min-h-[52px] px-8 py-4 bg-[#FACC15] hover:bg-[#EAB308] active:scale-[0.99] text-slate-950 font-extrabold text-base rounded-2xl shadow-md shadow-amber-500/20 transition-all inline-flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>Join Cohort 4 · KSh 2,500</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  );
};