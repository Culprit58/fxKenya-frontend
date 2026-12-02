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
} from 'lucide-react';

const DEFAULT_WIN_PROBABILITY = 0.5;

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
    track: 'Translation & Idioms',
    level: 'Advanced',
    rewardKES: 25,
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
          feedback: '"KuIngia mitini" is idiomatic for disappearing/fleeing—literal translation loses meaning.',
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
    track: 'Voice Prompts',
    level: 'Advanced',
    rewardKES: 30,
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
    track: 'Transcription',
    level: 'Advanced',
    rewardKES: 22,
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
    track: 'Intent & Tone',
    level: 'Advanced',
    rewardKES: 18,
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
    track: 'AI Grading',
    level: 'Advanced',
    rewardKES: 28,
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

  const totalBatchValue = useMemo(
    () => TASK_SCENARIOS.reduce((sum, item) => sum + item.rewardKES, 0),
    []
  );

  const passedCount = completedIds.length;
  const ActiveIcon = activeTask.icon;

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full p-3 sm:p-6 max-w-7xl mx-auto space-y-5 bg-[#f6f6f7] dark:bg-[#141416] text-[#121214] dark:text-slate-100 transition-colors duration-200">
      <div className="p-4 sm:p-6 bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-2xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f9572a]/10 border border-[#f9572a]/25 text-[#f9572a] text-xs font-bold font-mono">
            <ListChecks className="w-3.5 h-3.5" />
            <span>AFRILUGHA • NATIVE AI WORKSPACE</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#121214] dark:text-white tracking-tight">
            Native Language Annotation Workspace
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-400 max-w-2xl">
            Review complex language edge cases across translation, voice prompts, transcription, tone tagging, and response grading for{' '}
            {user?.full_name || user?.fullName || 'your contributor profile'}.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 shrink-0 font-mono">
          <div className="p-3 rounded-xl bg-[#f6f6f7] dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800">
            <div className="text-[10px] uppercase text-[#6e6e73] dark:text-slate-400">
              Completed
            </div>
            <div className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {passedCount} / {TASK_SCENARIOS.length}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#f6f6f7] dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800">
            <div className="text-[10px] uppercase text-[#6e6e73] dark:text-slate-400">
              Task Rate
            </div>
            <div className="text-sm sm:text-base font-bold text-[#f9572a] mt-0.5">
              {formatKES(activeTask.rewardKES)}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-[#f6f6f7] dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800">
            <div className="text-[10px] uppercase text-[#6e6e73] dark:text-slate-400">
              Batch Total
            </div>
            <div className="text-sm sm:text-base font-bold text-[#121214] dark:text-white mt-0.5">
              {formatKES(totalBatchValue)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-4 bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#121214] dark:text-white flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-[#f9572a]" />
              <span>Task Queues</span>
            </h2>
            <span className="text-[11px] font-mono text-[#6e6e73] dark:text-slate-400">
              {TASK_SCENARIOS.length} queues
            </span>
          </div>

          <div className="space-y-2">
            {TASK_SCENARIOS.map((task, idx) => {
              const Icon = task.icon;
              const isSelected = task.id === activeTask.id;
              const isDone = completedIds.includes(task.id);

              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setActiveTaskId(task.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-[#f9572a]/10 border-[#f9572a] text-[#121214] dark:text-white'
                      : 'bg-[#f6f6f7] dark:bg-[#141416] border-[#e5e5e8] dark:border-slate-800 hover:border-[#f9572a]/50'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-[#f9572a] text-white'
                          : 'bg-white dark:bg-slate-800 text-[#6e6e73] dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase text-[#6e6e73] dark:text-slate-400">
                        Queue 0{idx + 1} · {task.track}
                      </div>
                      <div className="text-xs font-bold text-[#121214] dark:text-white truncate mt-0.5">
                        {task.title}
                      </div>
                      <div className="text-[11px] font-mono text-[#f9572a] mt-1">
                        {formatKES(task.rewardKES)} per item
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
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="p-5 sm:p-6 bg-white dark:bg-[#0d1320] border border-[#e5e5e8] dark:border-slate-800/80 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e5e5e8] dark:border-slate-800 pb-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#f9572a]/15 border border-[#f9572a]/30 text-[#f9572a] flex items-center justify-center shrink-0">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                      {activeTask.level}
                    </span>
                    <span className="text-xs font-mono text-[#6e6e73] dark:text-slate-400">
                      {activeTask.track}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#121214] dark:text-white mt-1">
                    {activeTask.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetCheck}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#f6f6f7] dark:bg-slate-800 hover:bg-[#e5e5e8] dark:hover:bg-slate-700 text-[#6e6e73] dark:text-slate-300 border border-[#e5e5e8] dark:border-slate-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Check</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-slate-300 leading-relaxed">
              {activeTask.summary}
            </p>

            <div className="p-4 rounded-xl bg-[#f6f6f7] dark:bg-[#141416] border border-[#e5e5e8] dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#121214] dark:text-white">
                <ShieldCheck className="w-4 h-4 text-[#f9572a]" />
                <span>Annotation Standards</span>
              </div>
              <ul className="space-y-1.5 text-xs text-[#6e6e73] dark:text-slate-400">
                {activeTask.rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-[#f9572a] shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 pt-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#f9572a]">
                Sample Task Check
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[#121214] dark:text-white leading-relaxed">
                {activeTask.check.prompt}
              </p>

               <div className="space-y-2">
                {activeTask.check.options.map((opt) => {
                  const isPicked = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(opt)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-3 ${
                        isPicked
                          ? opt.correct
                            ? 'bg-emerald-500/10 border-emerald-500 text-[#121214] dark:text-white font-semibold'
                            : 'bg-rose-500/10 border-rose-500 text-[#121214] dark:text-white font-semibold'
                          : 'bg-[#f6f6f7] dark:bg-[#141416] border-[#e5e5e8] dark:border-slate-800 hover:border-[#f9572a]/50 text-[#121214] dark:text-slate-200'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isPicked &&
                        (opt.correct ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        ))}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div
                  className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                    selectedOption.correct
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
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
