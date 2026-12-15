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
  Scan,
  Box,
  Film,
} from 'lucide-react';

const DEFAULT_WIN_PROBABILITY = 0.5;
const RATE_PER_TASK_UNIT_KES = 20;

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
    track: 'Translation & Localization',
    level: '100% Demand',
    rewardKES: RATE_PER_TASK_UNIT_KES,
    duration: '~ 5 min · 95% QA Target',
    icon: Languages,
    title: 'Idiomatic Translation & Cultural Localization',
    summary:
      'Translate source prompts into natural Swahili, Kikuyu, Kalenjin, Dholuo, or English while preserving idiomatic meaning, register, and intent instead of word-for-word literalism.',
    rules: [
      'Avoid literal word-by-word translations when an idiomatic or natural equivalent conveys the true meaning.',
      'Preserve numbers, named entities, and tense/aspect markers accurately.',
      'Flag regional slang or cultural metaphors that need context notes for downstream NLP models.',
    ],
    check: {
      prompt:
        'Source (Swahili): "Aliingia mitini ghafla baada ya mkutano." Which training submission best serves a conversational translation dataset?',
      options: [
        {
          id: 'a',
          label: 'Translate literally as "He entered into the trees suddenly after the meeting."',
          correct: false,
          feedback: '"Kuingia mitini" is an idiom meaning to disappear or flee—literal translation distorts the meaning.',
        },
        {
          id: 'b',
          label: 'Translate naturally as "He suddenly disappeared after the meeting" and tag the idiom.',
          correct: true,
          feedback: 'Accurate—captures natural idiomatic meaning while preserving "ghafla" (suddenly).',
        },
        {
          id: 'c',
          label: 'Drop "ghafla" to make the English sentence shorter.',
          correct: false,
          feedback: 'Omitting "ghafla" drops important temporal/urgency information.',
        },
      ],
    },
  },
  {
    id: 'task-voice-acoustic',
    track: 'Voice & Speech Recording',
    level: '100% Demand',
    rewardKES: RATE_PER_TASK_UNIT_KES,
    duration: '~ 5 min · 95% QA Target',
    icon: Mic,
    title: 'Speech Recording, Mic Hygiene & Acoustic Quality',
    summary:
      'Record crisp, intelligible voice prompts for ASR and TTS datasets by controlling room acoustics, speaking distance, pacing, and code-switching boundaries.',
    rules: [
      'Record in a quiet space free of heavy background noise, echo, or mic clipping.',
      'Speak at a steady, natural pace and articulate numerals, names, and syllables clearly.',
      'Re-record immediately if a clip is cut off, distorted, or misread.',
    ],
    check: {
      prompt:
        'During a voice recording batch, loud street traffic overlaps with key syllables of your spoken prompt. What is the proper action?',
      options: [
        {
          id: 'a',
          label: 'Submit the clip anyway since the recording started on time.',
          correct: false,
          feedback: 'Masked syllables and heavy noise degrade speech recognition training data.',
        },
        {
          id: 'b',
          label: 'Pause, move to a quieter spot or wait for quiet, and re-record cleanly.',
          correct: true,
          feedback: 'Correct—clean audio signal and clear articulation are required for acoustic quality.',
        },
        {
          id: 'c',
          label: 'Whisper the rest of the sentence so the mic does not pick up traffic.',
          correct: false,
          feedback: 'Whispering lowers signal-to-noise ratio and alters normal phonetic articulation.',
        },
      ],
    },
  },
  {
    id: 'task-transcription-edge',
    track: 'Verbatim Transcription & Diarization',
    level: '100% Demand',
    rewardKES: RATE_PER_TASK_UNIT_KES,
    duration: '~ 8 min · 95% QA Target',
    icon: FileAudio,
    title: 'Verbatim Transcription, False Starts & Speaker Turns',
    summary:
      'Transcribe spoken audio accurately according to verbatim vs. normalized guidelines, handling self-corrections, filler markers, and speaker turn boundaries.',
    rules: [
      'Follow the batch specification on self-corrections, hesitations, and approved non-speech tags.',
      'Never guess or invent words where audio is unintelligible; use approved uncertainty markers.',
      'Keep speaker labels and punctuation aligned with actual spoken phrasing.',
    ],
    check: {
      prompt:
        'Speaker says: "Nataka—samahani, ninahitaji stakabadhi ya leo." In a verbatim transcription task with self-corrections preserved, what should you output?',
      options: [
        {
          id: 'a',
          label: 'Delete "Nataka—" and write only "ninahitaji stakabadhi ya leo."',
          correct: false,
          feedback: 'Removing the false start alters verbatim speech logs when self-corrections are required.',
        },
        {
          id: 'b',
          label: 'Keep the self-correction cleanly formatted per the batch transcription specification.',
          correct: true,
          feedback: 'Spot on—retaining structured self-corrections matches what was actually spoken.',
        },
        {
          id: 'c',
          label: 'Translate the audio into English instead of transcribing it.',
          correct: false,
          feedback: 'Transcription tasks must stay in the spoken source language unless translation is requested.',
        },
      ],
    },
  },
  {
    id: 'task-intent-ner-tagging',
    track: 'NLP · Intent, Sentiment & NER',
    level: '100% Demand',
    rewardKES: RATE_PER_TASK_UNIT_KES,
    duration: '~ 7 min · 92% QA Target',
    icon: Tag,
    title: 'Intent Classification, Sentiment & Named Entities (NER)',
    summary:
      'Label user intent, emotional tone, and named entity spans (people, places, dates, amounts) by reading full sentence context rather than relying on isolated keywords.',
    rules: [
      'Read the entire utterance to catch sarcasm, polite complaints, or indirect requests.',
      'Set exact entity span boundaries without trailing punctuation or extra spaces.',
      'Apply consistent label definitions across every item in the batch.',
    ],
    check: {
      prompt:
        'Message: "Asante sana kwa kuchelewesha tena." Delivered with an annoyed tone—how should you label the sentiment/intent?',
      options: [
        {
          id: 'a',
          label: 'Positive gratitude / praise because "Asante sana" appears in the text.',
          correct: false,
          feedback: 'Keyword matching misses sarcasm—the context indicates a complaint over a delay.',
        },
        {
          id: 'b',
          label: 'Negative / complaint or frustration due to the delay context.',
          correct: true,
          feedback: 'Correct—full context reveals frustration over being delayed again.',
        },
        {
          id: 'c',
          label: 'Location entity tag on "Asante."',
          correct: false,
          feedback: '"Asante" is a greeting/expression of thanks, not a location entity.',
        },
      ],
    },
  },
  {
    id: 'task-2d-3d-segmentation',
    track: 'Computer Vision · 2D/3D & LiDAR',
    level: '100% Demand',
    rewardKES: RATE_PER_TASK_UNIT_KES,
    duration: '~ 10 min · 95% QA Target',
    icon: Scan,
    title: '2D Bounding Boxes, Segmentation & 3D LiDAR Cuboids',
    summary:
      'Annotate 2D bounding boxes, polygon masks, and 3D bounding cuboids/point clouds with tight object boundaries, accurate heading/orientation, and occlusion flags.',
    rules: [
      'Align 2D boxes and polygons tightly around the visible object extent without excessive padding.',
      'Orient 3D cuboids along the object’s true heading/facing direction and verify point cloud coverage.',
      'Mark occlusion and truncation attributes accurately when objects are partially blocked.',
    ],
    check: {
      prompt:
        'A vehicle in a 3D LiDAR/camera frame is partially behind a roadside structure. What is best practice for cuboid and attribute labeling?',
      options: [
        {
          id: 'a',
          label: 'Skip the vehicle completely even when clear LiDAR points and visible geometry are present.',
          correct: false,
          feedback: 'Partially occluded objects with valid points/visibility are critical for perception models.',
        },
        {
          id: 'b',
          label: 'Fit the 3D cuboid to the full vehicle geometry, match heading, and mark occlusion accurately.',
          correct: true,
          feedback: 'Correct—accurate 3D extent, heading, and occlusion metadata keep perception labels reliable.',
        },
        {
          id: 'c',
          label: 'Label it as a pedestrian because only part of the vehicle is visible.',
          correct: false,
          feedback: 'Object class must match the actual entity type, not partial visibility.',
        },
      ],
    },
  },
  {
    id: 'task-video-tracking',
    track: 'Video & Temporal Tracking',
    level: '100% Demand',
    rewardKES: RATE_PER_TASK_UNIT_KES,
    duration: '~ 8 min · 94% QA Target',
    icon: Film,
    title: 'Multi-Object Video Tracking & Action Timestamps',
    summary:
      'Maintain consistent object IDs across video frames and mark accurate start/end timestamps for events and actions.',
    rules: [
      'Keep the same object ID across frames when a target briefly passes behind an obstacle.',
      'Assign a new ID only if a distinct object enters or a track is genuinely lost and ambiguous.',
      'Trim action start and end timestamps to the exact frame where the action begins and ends.',
    ],
    check: {
      prompt:
        'A cyclist crosses behind a pole for 6 frames and emerges on the other side. How should you handle tracking IDs?',
      options: [
        {
          id: 'a',
          label: 'Assign a brand-new ID after the pole and ignore the earlier track.',
          correct: false,
          feedback: 'Fragmenting IDs across brief occlusions breaks continuous trajectory tracking.',
        },
        {
          id: 'b',
          label: 'Preserve the same object ID across the brief occlusion and keep the box aligned.',
          correct: true,
          feedback: 'Right—maintaining identity continuity across short occlusions ensures clean video tracks.',
        },
        {
          id: 'c',
          label: 'Delete all frames before the pole.',
          correct: false,
          feedback: 'Valid earlier frames should remain annotated.',
        },
      ],
    },
  },
  {
    id: 'task-ai-grading-rlhf',
    track: 'RLHF & AI Response Grading',
    level: '100% Demand',
    rewardKES: RATE_PER_TASK_UNIT_KES,
    duration: '~ 8 min · 95% QA Target',
    icon: Sparkles,
    title: 'AI Response Grading, Factuality & Preference Ranking',
    summary:
      'Evaluate AI assistant outputs for factual accuracy, cultural/linguistic naturalness, instruction following, and safety—never letting smooth grammar mask hallucinations.',
    rules: [
      'Verify factual claims and local cultural accuracy before scoring helpfulness high.',
      'Penalize unnatural, robotic, or stiff phrasing in native/local language responses.',
      'Rank candidate responses against the rubric criteria and provide concise justification when required.',
    ],
    check: {
      prompt:
        'An AI response sounds polite and grammatically smooth, but states a fabricated fact and uses stiff, unnatural phrasing. How should you grade it?',
      options: [
        {
          id: 'a',
          label: 'Rate it highly because the tone is polite and the sentences are well-formed.',
          correct: false,
          feedback: 'Polite tone and smooth syntax do not make fabricated claims or unnatural phrasing accurate.',
        },
        {
          id: 'b',
          label: 'Score it low and flag both the factual hallucination and unnatural phrasing.',
          correct: true,
          feedback: 'Correct—catching both factual errors and unnatural phrasing is core to quality RLHF grading.',
        },
        {
          id: 'c',
          label: 'Mark it accurate if it answers only part of the prompt.',
          correct: false,
          feedback: 'Hallucinations and missing core requirements must be reflected in your rubric score.',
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
              <span>AfriLugha • Multi-Task Training &amp; Practice</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Task Training Lessons &amp; Practice
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              Practice real guidelines across translation, voice recording, transcription, NLP tagging, 2D/3D &amp; LiDAR labeling, video tracking, and AI response grading for{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {user?.full_name || user?.fullName || 'your contributor profile'}
              </strong>
              .
            </p>
          </div>
        </div>

        {/* Real Stats Cards */}
        {/* <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 shrink-0">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Completed Lessons
            </div>
            <div className="text-base sm:text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
              {passedCount} / {TASK_SCENARIOS.length}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Lesson Credit
            </div>
            <div className="text-base sm:text-lg font-extrabold text-amber-600 dark:text-[#FACC15] mt-0.5 tabular-nums">
              {formatKES(activeTask.rewardKES)}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Session Earned
            </div>
            <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {formatKES(earnedRealKES)}{' '}
              <span className="text-[11px] font-normal text-slate-400">
                / {formatKES(totalBatchValue)}
              </span>
            </div>
          </div>
        </div> */}
      </div>

      {/* Workspace Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Task Queue Selector */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-amber-500 dark:text-[#FACC15]" />
              <span>Training Modules ({TASK_SCENARIOS.length})</span>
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
                        Module 0{idx + 1} · {task.track}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                        {task.title}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-amber-600 dark:text-[#FACC15] mt-1">
                        <span>{formatKES(task.rewardKES)}</span>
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
                Complete each task type module to build multi-queue qualification.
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
                <span>Reset Lesson</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeTask.summary}
            </p>

            {/* Annotation Guidelines Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#161F33] border border-slate-200/80 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Training Standards &amp; Guidelines</span>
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
                  Practical Lesson Check ({formatKES(activeTask.rewardKES)})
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