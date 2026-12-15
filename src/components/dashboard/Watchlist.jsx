import React, { useState, useEffect, useMemo } from 'react';
import { useTrading } from '../../context/TradingContext';
import { useAuth } from '../../context/AuthContext';
import { formatKES } from '../../data/markets';
import API from '../../services/api';
import {
  ArrowRight,
  ListChecks,
  Plus,
  Search,
  Languages,
  AlertCircle,
  Loader2,
  Check,
  X,
  Globe2,
  Mic,
  Tag,
  FileAudio,
  BookOpen,
  Sparkles,
  Briefcase,
  Scan,
  Layers,
  Box,
  Film,
} from 'lucide-react';

const MIN_TASK_PAYOUT_KES = 16000;
const DEFAULT_UNIT_RATE_KES = 25;
const ACTIVE_DEMAND_PERCENT = 100;

const CATEGORY_LABELS = {
  forex: 'TRANSLATION & NLP',
  synthetic: 'VOICE & SPEECH',
  rise_fall: 'INTENT & SENTIMENT',
  crypto: 'TRANSCRIPTION & AUDIO',
  commodities: 'IDIOMS & PROVERBS',
  stocks: 'AI GRADING & RLHF',
  indices: 'LABELING & SEGMENTATION',
  lidar_3d: '3D CUBOIDS & LIDAR',
  video_tracking: 'VIDEO & MOTION TRACKING',
};

const ALL_TASK_TYPES_CATALOG = [
  {
    id: 'afrilugha-voice-sw',
    symbol: 'SW-VOICE-01',
    name: 'Swahili Natural Speech & Voice Prompt Batch (800 clips · 20 KSh/clip)',
    category: 'synthetic',
    payoutKES: 16000,
    unitRateKES: 20,
    quotaLabel: '800 voice clips',
  },
  {
    id: 'afrilugha-voice-kal',
    symbol: 'KAL-VOICE-02',
    name: 'Kalenjin & Rift Valley Dialect Audio Recording Pack (750 clips · 22 KSh/clip)',
    category: 'synthetic',
    payoutKES: 16500,
    unitRateKES: 22,
    quotaLabel: '750 voice clips',
  },
  {
    id: 'afrilugha-nlp-ner',
    symbol: 'NLP-NER-03',
    name: 'Named Entity Recognition, Grammar & Multilingual Translation Batch',
    category: 'forex',
    payoutKES: 16000,
    unitRateKES: 20,
    quotaLabel: '800 sentences',
  },
  {
    id: 'afrilugha-vision-seg',
    symbol: 'CV-SEG-04',
    name: '2D Bounding Boxes, Polygons, Semantic & Instance Segmentation Batch',
    category: 'indices',
    payoutKES: 18500,
    unitRateKES: 37,
    quotaLabel: '500 annotated frames',
  },
  {
    id: 'afrilugha-lidar-3d',
    symbol: '3D-LIDAR-05',
    name: '3D Bounding Cuboids, LiDAR Point Clouds & Geospatial Scene Labeling',
    category: 'lidar_3d',
    payoutKES: 22000,
    unitRateKES: 55,
    quotaLabel: '400 3D scenes',
  },
  {
    id: 'afrilugha-video-track',
    symbol: 'VID-TRK-06',
    name: 'Multi-Object Video Tracking, Keyframe Interpolation & Action Tagging',
    category: 'video_tracking',
    payoutKES: 19500,
    unitRateKES: 39,
    quotaLabel: '500 tracked sequences',
  },
  {
    id: 'afrilugha-intent-tone',
    symbol: 'INT-TON-07',
    name: 'Conversational Intent, Urgency & Sentiment Classification Queue',
    category: 'rise_fall',
    payoutKES: 16000,
    unitRateKES: 20,
    quotaLabel: '800 tagged utterances',
  },
  {
    id: 'afrilugha-transcribe-diar',
    symbol: 'TRN-DIAR-08',
    name: 'Verbatim Speech Transcription, Punctuation & Speaker Diarization Batch',
    category: 'crypto',
    payoutKES: 17500,
    unitRateKES: 35,
    quotaLabel: '500 audio segments',
  },
  {
    id: 'afrilugha-idioms-proverbs',
    symbol: 'IDM-PRV-09',
    name: 'Native Proverbs, Idioms, Cultural Context & Slang Corpus Annotation',
    category: 'commodities',
    payoutKES: 16800,
    unitRateKES: 28,
    quotaLabel: '600 cultural entries',
  },
  {
    id: 'afrilugha-rlhf-grading',
    symbol: 'RLHF-QA-10',
    name: 'LLM Response Ranking, Hallucination Audit & Cultural Fit Grading',
    category: 'stocks',
    payoutKES: 18000,
    unitRateKES: 30,
    quotaLabel: '600 graded evaluations',
  },
];

const formatCategoryLabel = (category = '') =>
  CATEGORY_LABELS[category] || category.replace(/_/g, ' ').toUpperCase();

const normalizeTaskItem = (item) => {
  const rawPayout = Number(
    item?.payoutKES ??
      item?.payout_kes ??
      item?.rewardKES ??
      item?.amountKES ??
      MIN_TASK_PAYOUT_KES
  );
  const guaranteedPayout = Math.max(
    MIN_TASK_PAYOUT_KES,
    Number.isFinite(rawPayout) ? rawPayout : MIN_TASK_PAYOUT_KES
  );
  const unitRate = Number(item?.unitRateKES ?? item?.unit_rate_kes ?? DEFAULT_UNIT_RATE_KES);

  return {
    ...item,
    payoutKES: guaranteedPayout,
    unitRateKES: Number.isFinite(unitRate) && unitRate > 0 ? unitRate : DEFAULT_UNIT_RATE_KES,
    quotaLabel:
      item?.quotaLabel ||
      `${Math.max(1, Math.round(guaranteedPayout / (unitRate || DEFAULT_UNIT_RATE_KES)))} verified items`,
  };
};

const DEFAULT_TASK_TRACKS = ALL_TASK_TYPES_CATALOG.slice(0, 6).map((t) => t.id);

const STORAGE_KEY = 'afrilugha_active_task_tracks_16k';
const LEGACY_STORAGE_KEYS = [
  'afrilugha_active_task_tracks',
  'fxke_watchlist_instruments',
  'fxke_favorite_instruments',
];

export const Watchlist = ({
  onNavigate,
  onSelectInstrument,
  title = 'Assigned & Active Task Queues (Min. KSh 16,000)',
  showCategoriesFilter = true,
  className = '',
}) => {
  const { markets: contextTasks = [], setSelectedMarketId } = useTrading();
  const { token } = useAuth();

  const taskCatalog = useMemo(() => {
    const mergedMap = new Map();

    ALL_TASK_TYPES_CATALOG.forEach((task) => {
      mergedMap.set(task.id, normalizeTaskItem(task));
    });

    if (Array.isArray(contextTasks) && contextTasks.length > 0) {
      contextTasks.forEach((item, index) => {
        if (!item?.id) return;
        const fallbackTemplate =
          ALL_TASK_TYPES_CATALOG[index % ALL_TASK_TYPES_CATALOG.length];
        mergedMap.set(
          item.id,
          normalizeTaskItem({
            ...item,
            payoutKES: Math.max(
              MIN_TASK_PAYOUT_KES,
              Number(item.payoutKES ?? fallbackTemplate.payoutKES)
            ),
            unitRateKES: item.unitRateKES ?? fallbackTemplate.unitRateKES,
            quotaLabel: item.quotaLabel ?? fallbackTemplate.quotaLabel,
          })
        );
      });
    }

    return Array.from(mergedMap.values()).filter(
      (task) => task.payoutKES >= MIN_TASK_PAYOUT_KES
    );
  }, [contextTasks]);

  const [enrolledTrackIds, setEnrolledTrackIds] = useState(() => {
    try {
      const saved =
        localStorage.getItem(STORAGE_KEY) ||
        LEGACY_STORAGE_KEYS.map((k) => localStorage.getItem(k)).find(Boolean);
      const parsed = saved ? JSON.parse(saved) : DEFAULT_TASK_TRACKS;
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : DEFAULT_TASK_TRACKS;
    } catch {
      return DEFAULT_TASK_TRACKS;
    }
  });

  const [activeCategory, setActiveCategory] = useState('all');
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [isLoadingInitial, setIsLoadingInitial] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('local');
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(enrolledTrackIds);
      localStorage.setItem(STORAGE_KEY, serialized);
      localStorage.setItem(LEGACY_STORAGE_KEYS[0], serialized);
    } catch {
      // Ignore storage errors
    }
  }, [enrolledTrackIds]);

  useEffect(() => {
    let active = true;

    const fetchEnrolledTracks = async () => {
      if (!token) {
        setSyncStatus('local');
        setIsLoadingInitial(false);
        return;
      }

      try {
        setIsLoadingInitial(true);
        setIsSyncing(true);
        const response = await API.get('/users/profile');
        if (!active) return;

        if (response?.success && response?.user) {
          const remoteList =
            response.user.enrolled_task_tracks ||
            response.user.enrolledTaskTracks ||
            response.user.watchlist_instruments ||
            response.user.watchlistInstruments ||
            response.user.favorite_instruments ||
            response.user.favoriteInstruments;
          if (Array.isArray(remoteList) && remoteList.length > 0) {
            const validRemote = remoteList.filter((id) =>
              taskCatalog.some((t) => t.id === id)
            );
            setEnrolledTrackIds(
              validRemote.length > 0 ? validRemote : DEFAULT_TASK_TRACKS
            );
          }
        }
        setSyncStatus('synced');
        setErrorMessage(null);
      } catch (err) {
        if (!active) return;
        setSyncStatus('error');
        setErrorMessage(err?.message || 'Failed to sync allocated task queues.');
      } finally {
        if (active) {
          setIsLoadingInitial(false);
          setIsSyncing(false);
        }
      }
    };

    fetchEnrolledTracks();
    return () => {
      active = false;
    };
  }, [token, taskCatalog]);

  const toggleTaskTrack = async (trackId, e) => {
    if (e) e.stopPropagation();

    const exists = enrolledTrackIds.includes(trackId);
    const updated = exists
      ? enrolledTrackIds.filter((id) => id !== trackId)
      : [...enrolledTrackIds, trackId];

    setEnrolledTrackIds(updated);
    setErrorMessage(null);

    if (token) {
      try {
        setIsSyncing(true);
        await API.put('/users/profile', {
          watchlistInstruments: updated,
        });
        setSyncStatus('synced');
      } catch (err) {
        setSyncStatus('error');
        setErrorMessage(err?.message || 'Failed to save task queue preferences.');
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleOpenTaskWorkspace = (trackId) => {
    setSelectedMarketId(trackId);
    if (onSelectInstrument) {
      onSelectInstrument(trackId);
    }
    if (onNavigate) {
      onNavigate('trade');
    }
  };

  const activeTaskQueues = useMemo(() => {
    return taskCatalog
      .filter((item) => enrolledTrackIds.includes(item.id))
      .filter((item) => item.payoutKES >= MIN_TASK_PAYOUT_KES)
      .filter(
        (item) => activeCategory === 'all' || item.category === activeCategory
      );
  }, [taskCatalog, enrolledTrackIds, activeCategory]);

  const filteredCatalog = useMemo(() => {
    const q = pickerSearch.toLowerCase().trim();
    return taskCatalog
      .filter((item) => item.payoutKES >= MIN_TASK_PAYOUT_KES)
      .filter((item) => {
        return (
          !q ||
          item.symbol.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          formatCategoryLabel(item.category).toLowerCase().includes(q)
        );
      });
  }, [taskCatalog, pickerSearch]);

  const categoryPills = [
    { id: 'all', label: 'All Task Types', icon: Globe2 },
    { id: 'synthetic', label: 'Voice & Speech', icon: Mic },
    { id: 'forex', label: 'Translation & NLP', icon: Languages },
    { id: 'indices', label: 'Labeling & Segmentation', icon: Scan },
    { id: 'lidar_3d', label: '3D & LiDAR', icon: Box },
    { id: 'video_tracking', label: 'Video Tracking', icon: Film },
    { id: 'rise_fall', label: 'Intent & Tone', icon: Tag },
    { id: 'crypto', label: 'Transcription', icon: FileAudio },
    { id: 'commodities', label: 'Idioms & Proverbs', icon: BookOpen },
    { id: 'stocks', label: 'AI Grading', icon: Sparkles },
  ];

  const getTaskIcon = (category) => {
    switch (category) {
      case 'synthetic':
        return Mic;
      case 'forex':
      case 'commodities':
        return Languages;
      case 'indices':
        return Scan;
      case 'lidar_3d':
        return Box;
      case 'video_tracking':
        return Film;
      case 'crypto':
      case 'rise_fall':
        return FileAudio;
      case 'stocks':
        return Layers;
      default:
        return Sparkles;
    }
  };

  return (
    <div
      className={`p-4 sm:p-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm text-slate-900 dark:text-slate-100 transition-colors duration-200 overflow-hidden ${className}`}
    >
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-600 dark:text-[#FACC15] border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                {title}
              </h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                ({enrolledTrackIds.length} active tracks · Min. {formatKES(MIN_TASK_PAYOUT_KES)})
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
              All task batches start at {formatKES(MIN_TASK_PAYOUT_KES)} minimum payout across voice, NLP, segmentation, 3D/LiDAR, video, transcription, idioms, and AI grading ({ACTIVE_DEMAND_PERCENT}% active demand).
            </p>
          </div>
        </div>

        {/* Sync Status Badge & Add Task Track Action */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#1A2236] border border-slate-200/80 dark:border-slate-700/70 text-xs font-semibold text-slate-600 dark:text-slate-300 flex-1 sm:flex-none">
            {isSyncing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin shrink-0" />
                <span className="text-amber-600 dark:text-[#FACC15]">Syncing...</span>
              </>
            ) : syncStatus === 'synced' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-emerald-600 dark:text-emerald-400">Synced</span>
              </>
            ) : token ? (
              <>
                <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                <span>Connected</span>
              </>
            ) : (
              <span>Saved Locally</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsPickerOpen(!isPickerOpen)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-[#FACC15] hover:bg-[#EAB308] rounded-xl transition-colors shadow-sm shadow-amber-500/20 flex-1 sm:flex-none min-w-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="truncate">Add Annotation Track</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="truncate">{errorMessage}</span>
        </div>
      )}

      {/* Task Type Filter Pills */}
      {showCategoriesFilter && (
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 -mx-1 px-1">
          {categoryPills.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 dark:bg-[#FACC15] text-white dark:text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-100 dark:bg-[#1A2236] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold border border-slate-200/80 dark:border-slate-700/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Task Track Picker & Search Panel */}
      {isPickerOpen && (
        <div className="p-4 bg-slate-50 dark:bg-[#161F33] border border-slate-200/90 dark:border-slate-800 rounded-2xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Select All Task Types (Minimum {formatKES(MIN_TASK_PAYOUT_KES)} Per Batch)
            </span>
            <button
              type="button"
              onClick={() => setIsPickerOpen(false)}
              className="text-xs font-bold text-amber-600 dark:text-[#FACC15] hover:underline px-2 py-0.5 cursor-pointer"
            >
              Done
            </button>
          </div>

          <div className="relative">
            <Search className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search track (e.g. Voice, NLP, Segmentation, 3D LiDAR, Video, Grading)..."
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#FACC15]"
              autoFocus
            />
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200/90 dark:border-slate-800 rounded-xl bg-white dark:bg-[#111827]">
            {filteredCatalog.map((item) => {
              const isEnrolled = enrolledTrackIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  onClick={() => toggleTaskTrack(item.id)}
                  className="p-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#1A2236] cursor-pointer transition-colors text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{item.symbol}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase hidden sm:inline">
                        {formatCategoryLabel(item.category)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.name}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right hidden xs:block">
                      <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatKES(item.payoutKES)}
                      </div>
                      <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {item.quotaLabel}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => toggleTaskTrack(item.id, e)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                        isEnrolled
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-100 dark:bg-[#1A2236] text-slate-700 dark:text-slate-200 hover:bg-[#FACC15] hover:text-slate-950 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isEnrolled && <Check className="w-3 h-3" />}
                      <span>{isEnrolled ? 'Enrolled' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tracked Task Queues */}
      {isLoadingInitial && taskCatalog.length === 0 ? (
        <div className="py-10 px-4 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 border border-slate-200/90 dark:border-slate-800 rounded-2xl">
          <Loader2 className="w-6 h-6 animate-spin text-[#FACC15]" />
          <span>Loading allocated AI annotation queues...</span>
        </div>
      ) : activeTaskQueues.length === 0 ? (
        <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400 text-xs space-y-3 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
          <ListChecks className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-slate-900 dark:text-slate-200 font-bold">
            No annotation queues match the selected filter.
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-[11px]">
            Tap &ldquo;Add Annotation Track&rdquo; above to enroll in high-payout tasks starting at {formatKES(MIN_TASK_PAYOUT_KES)}.
          </p>
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="px-4 py-2 text-xs font-bold text-slate-950 bg-[#FACC15] hover:bg-[#EAB308] rounded-xl inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Annotation Track</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {activeTaskQueues.map((item) => {
            const TaskIcon = getTaskIcon(item.category);

            return (
              <div
                key={item.id}
                onClick={() => handleOpenTaskWorkspace(item.id)}
                className="p-4 rounded-2xl bg-slate-50/90 hover:bg-slate-100/90 dark:bg-[#161F33] dark:hover:bg-[#1C2740] border border-slate-200/90 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 cursor-pointer transition-all group"
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-sky-500/10 dark:bg-sky-400/15 text-sky-600 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
                    <TaskIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-[#FACC15] transition-colors truncate">
                        {item.symbol}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {formatCategoryLabel(item.category)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {item.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      <span>
                        Batch Scope:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {item.quotaLabel}
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        QA Threshold:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          95% Accuracy
                        </strong>
                      </span>
                      <span>•</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {ACTIVE_DEMAND_PERCENT}% Queue Ready
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/80 dark:border-slate-800"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="text-left sm:text-right">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Batch Payout (Min. 16k)
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {formatKES(item.payoutKES)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenTaskWorkspace(item.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-bold text-xs shadow-sm transition-colors cursor-pointer"
                  >
                    <span>Open Queue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => toggleTaskTrack(item.id, e)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                    title="Remove from active queues"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};