import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatKES } from '../data/markets';
import {
  ListChecks,
  Mic,
  Languages,
  FileAudio,
  Tag,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Briefcase,
  Award,
} from 'lucide-react';

const DEFAULT_WIN_PROBABILITY = 0.5;
const RATE_PER_SENTENCE_KES = 20;

export const TRADE_TYPE_CATEGORIES = [
  {
    category: 'Directional',
    items: [
      { id: 'rise_fall', label: 'Rise/Fall', badge: 'HOT', payoutRate: 0.95, options: ['Rise', 'Fall'], durationType: 'ticks_or_time' },
      { id: 'touch_no_touch', label: 'Touch/No Touch', payoutRate: 1.15, options: ['Touch', 'No Touch'], hasBarrier: true },
      { id: 'higher_lower', label: 'Higher/Lower', payoutRate: 0.92, options: ['Higher', 'Lower'], hasBarrier: true },
    ],
  },
  {
    category: 'Growth based',
    items: [
      { id: 'accumulators', label: 'Accumulators', badge: 'HOT', payoutRate: 0.02, options: ['Buy Accumulator'], hasGrowthRate: true },
      { id: 'multipliers', label: 'Multipliers', payoutRate: 1.0, options: ['Up', 'Down'], hasMultiplier: true },
      { id: 'turbos', label: 'Turbos', payoutRate: 1.25, options: ['Up', 'Down'], hasBarrier: true },
      { id: 'vanillas', label: 'Vanillas', payoutRate: 1.10, options: ['Call', 'Put'], hasBarrier: true },
    ],
  },
  {
    category: 'Digit based',
    items: [
      { id: 'matches_differs', label: 'Matches/Differs', payoutRate: 7.5, options: ['Matches', 'Differs'], hasDigitPrediction: true },
      { id: 'over_under', label: 'Over/Under', payoutRate: 0.95, options: ['Over', 'Under'], hasDigitPrediction: true },
      { id: 'even_odd', label: 'Even/Odd', payoutRate: 0.955, options: ['Even', 'Odd'], hasTicks: true },
    ],
  },
];

const TASK_SCENARIOS = [
  {
    id: 'task-translation-idioms',
    track: 'Text Tasks · Translation',
    level: '100% Demand',
    rewardKES: RATE_PER_SENTENCE_KES,
    duration: '~ 5 min · 90% Accuracy',
    icon: Languages,
    title: 'Non-Literal Swahili & Dialect Localization',
    summary:
      'Preserve cultural nuance, register, and subtle speaker intent when translating idiomatic expressions without word-for-word literalism.',
    rules: [
      'Avoid literal translations when a natural equivalent exists in the target language.',
      'Flag ambiguous homonyms or regional slang shifts before submitting.',
      'Keep numbers, names, and context consistent with the source prompt.',
    ],
    check: {
      prompt:
        'Source (Swahili): "Aliingia mitini ghafla baada ya mkutano." What is the best localization approach for a conversational dataset?',
      options: [
        {
          id: 'a',
          label: 'Translate literally as "He entered into the trees suddenly after the meeting."',
          correct: false,
          feedback: '"Kuingia mitini" is idiomatic for disappearing/fleeing—literal translation loses meaning.',
        },
        {
          id: 'b',
          label: 'Render naturally as "He suddenly disappeared after the meeting" and note the idiom.',
          correct: true,
          feedback: 'Accurate—captures the idiomatic meaning naturally for the dataset.',
        },
        {
          id: 'c',
          label: 'Drop the word "ghafla" to keep the sentence shorter.',
          correct: false,
          feedback: 'Omitting "ghafla" removes key temporal/urgency context.',
        },
      ],
    },
  },
  {
    id: 'task-voice-acoustic',
    track: 'Voice Tasks · Recording',
    level: '100% Demand',
    rewardKES: RATE_PER_SENTENCE_KES,
    duration: '~ 5 min · 95% Accuracy',
    icon: Mic,
    title: 'Noisy Environment & Code-Switching Speech Rules',
    summary:
      'Handle overlapping speech, background chatter, and Swahili-English code-switching cleanly without clipping or filler distortion.',
    rules: [
      'Re-record or skip clips with heavy background noise drowning out consonants.',
      'Enunciate numerals, names, and syllables clearly.',
      'Keep pacing natural so speech boundaries remain clean.',
    ],
    check: {
      prompt:
        'A voice prompt contains heavy street traffic that masks key syllables in the speaker’s answer. What should you do?',
      options: [
        {
          id: 'a',
          label: 'Submit anyway since the speaker started talking.',
          correct: false,
          feedback: 'Obscured speech degrades acoustic datasets.',
        },
        {
          id: 'b',
          label: 'Re-record in a quieter spot or mark the sample unusable per guidelines.',
          correct: true,
          feedback: 'Correct—clean audio signal is essential for voice data.',
        },
        {
          id: 'c',
          label: 'Speak much faster to finish before traffic passes.',
          correct: false,
          feedback: 'Rushing harms articulation and segmentation quality.',
        },
      ],
    },
  },
  {
    id: 'task-transcription-edge',
    track: 'Data Tasks · Transcription',
    level: '100% Demand',
    rewardKES: RATE_PER_SENTENCE_KES,
    duration: '~ 10 min · 95% Accuracy',
    icon: FileAudio,
    title: 'Verbatim Edge Cases, False Starts & Punctuation',
    summary:
      'Distinguish verbatim speech logs from normalized text while handling false starts, self-corrections, and pauses accurately.',
    rules: [
      'Follow the active queue rule on false starts vs. clean final phrasing.',
      'Do not invent words where audio cuts out; use approved markers.',
      'Match punctuation to actual spoken cadence.',
    ],
    check: {
      prompt:
        'Speaker says: "Nataka—samahani, ninahitaji stakabadhi ya leo." What is best when verbatim self-corrections are required?',
      options: [
        {
          id: 'a',
          label: 'Delete "Nataka—" and write only "ninahitaji stakabadhi ya leo."',
          correct: false,
          feedback: 'Dropping the false start violates verbatim self-correction rules.',
        },
        {
          id: 'b',
          label: 'Preserve the self-correction cleanly according to the transcription spec.',
          correct: true,
          feedback: 'Spot on—retaining structured self-corrections preserves speaker accuracy.',
        },
        {
          id: 'c',
          label: 'Translate the sentence into English instead.',
          correct: false,
          feedback: 'Transcription tasks must stay in the source spoken language.',
        },
      ],
    },
  },
  {
    id: 'task-intent-tone',
    track: 'Text Tasks · Intent & Tone',
    level: '100% Demand',
    rewardKES: RATE_PER_SENTENCE_KES,
    duration: '~ 8 min · 92% Accuracy',
    icon: Tag,
    title: 'Sarcasm, Politeness & Subtle Intent Disambiguation',
    summary:
      'Separate literal wording from pragmatic intent when speakers use polite phrasing to express frustration or dry humor.',
    rules: [
      'Evaluate full sentence context rather than isolated keywords.',
      'Distinguish genuine requests from rhetorical or sarcastic remarks.',
      'Apply consistent tone labels across multi-turn prompts.',
    ],
    check: {
      prompt:
        'Message: "Asante sana kwa kuchelewesha tena." Spoken with a sharp, annoyed tone—what is the primary tone signal?',
      options: [
        {
          id: 'a',
          label: 'Gratitude / Praise',
          correct: false,
          feedback: 'Surface words say "thank you," but the context signals frustration/sarcasm.',
        },
        {
          id: 'b',
          label: 'Frustration / Sarcasm',
          correct: true,
          feedback: 'Correct—recognizing sarcastic or frustrated tone prevents mislabeling complaints.',
        },
        {
          id: 'c',
          label: 'Neutral Greeting',
          correct: false,
          feedback: 'Complaining about a delay is not a neutral greeting.',
        },
      ],
    },
  },
  {
    id: 'task-ai-grading',
    track: 'Other Tasks · AI Grading',
    level: '100% Demand',
    rewardKES: RATE_PER_SENTENCE_KES,
    duration: '~ 10 min · 95% Accuracy',
    icon: Sparkles,
    title: 'Hallucination & Unnatural Phrasing Audits in Responses',
    summary:
      'Catch fluent-sounding responses that sound unnatural in local languages or fabricate unsupported facts.',
    rules: [
      'Check factual accuracy and cultural grounding—do not reward smooth grammar alone.',
      'Penalize stilted phrasing when natural local phrasing is expected.',
      'Score helpfulness and completeness against the user’s actual question.',
    ],
    check: {
      prompt:
        'A response uses stiff, unnatural phrasing and invents an unverified claim. How should you grade it?',
      options: [
        {
          id: 'a',
          label: 'Give top marks because the sentences are long.',
          correct: false,
          feedback: 'Length and fluency do not excuse inaccuracy or unnatural language.',
        },
        {
          id: 'b',
          label: 'Score it low and flag both the unnatural phrasing and factual error.',
          correct: true,
          feedback: 'Right—accurate grading flags both linguistic awkwardness and inaccuracies.',
        },
        {
          id: 'c',
          label: 'Ignore the factual error if the tone sounds polite.',
          correct: false,
          feedback: 'Politeness does not make an inaccurate answer helpful.',
        },
      ],
    },
  },
];

export const TradingTerminalPage = () => {
  const { user } = useAuth() || {};
  const [activeTaskId, setActiveTaskId] = useState(TASK_SCENARIOS[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [completedIds, setCompletedIds] = useState([]);

  const activeTask = useMemo(
    () => TASK_SCENARIOS.find((m) => m.id === activeTaskId) || TASK_SCENARIOS[0],
    [activeTaskId]
  );

  const selectedOptionId = selectedAnswers[activeTask.id] || null;
  const selectedOption = useMemo(
    () => activeTask.check.options.find((opt) => opt.id === selectedOptionId) || null,
    [activeTask, selectedOptionId]
  );

  const handleSelectOption = (option) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [activeTask.id]: option.id,
    }));

    if (option.correct && !completedIds.includes(activeTask.id)) {
      setCompletedIds((prev) => [...prev, activeTask.id]);
    }
  };

  const handleResetCheck = () => {
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      delete next[activeTask.id];
      return next;
    });
    setCompletedIds((prev) => prev.filter((id) => id !== activeTask.id));
  };

  const earnedRealKES = useMemo(
    () =>
      TASK_SCENARIOS.filter((item) => completedIds.includes(item.id)).reduce(
        (sum, item) => sum + item.rewardKES,
        0
      ),
    [completedIds]
  );

  const totalBatchValue = useMemo(
    () => TASK_SCENARIOS.reduce((sum, item) => sum + item.rewardKES, 0),
    []
  );

  const passedCount = completedIds.length;
  const ActiveIcon = activeTask.icon;

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full p-3 sm:p-6 max-w-7xl mx-auto space-y-5 bg-[#F5F7FB] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Workspace Header Card */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 dark:bg-amber-400/15 text-sky-700 dark:text-[#FACC15] border border-sky-500/20 dark:border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-700 dark:text-[#FACC15] text-[11px] font-bold uppercase tracking-wider">
              <span>AfriLugha • Real Tasks Workspace</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Tasks Workspace
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              Complete real native-language tasks at {formatKES(RATE_PER_SENTENCE_KES)} per sentence (100% demand) for{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {user?.full_name || user?.fullName || 'your contributor profile'}
              </strong>
              .
            </p>
          </div>
        </div>

        {/* Real Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 shrink-0">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Completed Tasks
            </div>
            <div className="text-base sm:text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
              {passedCount} / {TASK_SCENARIOS.length}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Rate / Sentence
            </div>
            <div className="text-base sm:text-lg font-extrabold text-amber-600 dark:text-[#FACC15] mt-0.5 tabular-nums">
              {formatKES(activeTask.rewardKES)}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Real Session Earned
            </div>
            <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {formatKES(earnedRealKES)}{' '}
              <span className="text-[11px] font-normal text-slate-400">
                / {formatKES(totalBatchValue)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Workspace Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Task Queue Selector */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-amber-500 dark:text-[#FACC15]" />
              <span>Available Tasks</span>
            </h2>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              100% Demand
            </span>
          </div>

          <div className="space-y-2.5">
            {TASK_SCENARIOS.map((task, idx) => {
              const Icon = task.icon;
              const isSelected = task.id === activeTask.id;
              const isDone = completedIds.includes(task.id);

              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setActiveTaskId(task.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400/15 dark:bg-amber-400/10 border-[#FACC15] text-slate-900 dark:text-white shadow-sm'
                      : 'bg-slate-50/90 dark:bg-[#161F33] border-slate-200/80 dark:border-slate-800 hover:border-amber-400/60'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-[#FACC15] text-slate-950'
                          : 'bg-sky-500/10 dark:bg-slate-800 text-sky-600 dark:text-sky-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Task 0{idx + 1} · {task.track}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                        {task.title}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-amber-600 dark:text-[#FACC15] mt-1">
                        <span>{formatKES(task.rewardKES)} / sentence</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {task.level}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isDone && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Keep Going Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-100/80 via-amber-50 to-amber-100/60 dark:from-[#161F33] dark:to-[#1C2740] border border-amber-300/60 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FACC15] text-slate-950 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                Keep going!
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Complete more tasks to unlock higher real earning opportunities.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Active Task Execution Card */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-5 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FACC15] text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      {activeTask.level}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {activeTask.track} · {activeTask.duration}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {activeTask.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetCheck}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-[#1A2236] hover:bg-slate-200/80 dark:hover:bg-[#222C44] text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/70 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Task</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeTask.summary}
            </p>

            {/* Annotation Guidelines Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Annotation Standards</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {activeTask.rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-amber-500 dark:text-[#FACC15] shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Task Prompt & Options */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-[#FACC15]">
                  Live Sentence Task ({formatKES(activeTask.rewardKES)})
                </span>
              </div>

              <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                {activeTask.check.prompt}
              </p>

              <div className="space-y-2.5">
                {activeTask.check.options.map((opt) => {
                  const isPicked = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(opt)}
                      className={`w-full text-left p-3.5 rounded-2xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        isPicked
                          ? opt.correct
                            ? 'bg-emerald-500/10 border-emerald-500 text-slate-900 dark:text-white font-bold'
                            : 'bg-rose-500/10 border-rose-500 text-slate-900 dark:text-white font-bold'
                          : 'bg-slate-50 dark:bg-[#161F33] border-slate-200/80 dark:border-slate-800 hover:border-[#FACC15] text-slate-800 dark:text-slate-200 font-medium'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isPicked &&
                        (opt.correct ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                        ))}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div
                  className={`p-4 rounded-2xl border text-xs sm:text-sm font-medium leading-relaxed ${
                    selectedOption.correct
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {selectedOption.feedback}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <span className="hidden" data-default-prob={DEFAULT_WIN_PROBABILITY} />
    </div>
  );
};