import React, { useState, useEffect, useMemo } from 'react';
import { useTrading } from '../../context/TradingContext';
import { useAuth } from '../../context/AuthContext';
import { formatKES, formatQuotePrice } from '../../data/markets';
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
} from 'lucide-react';

const RATE_PER_SENTENCE_KES = 20;
const TASK_DEMAND_PERCENT = 100;

const CATEGORY_LABELS = {
  forex: 'TRANSLATION',
  synthetic: 'VOICE PROMPTS',
  rise_fall: 'INTENT & TONE',
  crypto: 'TRANSCRIPTION',
  commodities: 'IDIOMS & PROVERBS',
  stocks: 'AI GRADING',
  indices: 'DIALECT PACKS',
};

const formatCategoryLabel = (category = '') =>
  CATEGORY_LABELS[category] || category.replace(/_/g, ' ').toUpperCase();

const DEFAULT_WATCHLIST = [
  'synthetic-vol75',
  'forex-eurusd',
  'crypto-btcusd',
  'commodity-xauusd',
  'synthetic-boom1000',
];

export const Watchlist = ({
  onNavigate,
  onSelectInstrument,
  title = 'Tasks Workspace',
  showCategoriesFilter = true,
  className = '',
}) => {
  const { markets = [], setSelectedMarketId } = useTrading();
  const { token } = useAuth();

  const [watchlistIds, setWatchlistIds] = useState(() => {
    try {
      const saved =
        localStorage.getItem('fxke_watchlist_instruments') ||
        localStorage.getItem('fxke_favorite_instruments');
      return saved ? JSON.parse(saved) : DEFAULT_WATCHLIST;
    } catch {
      return DEFAULT_WATCHLIST;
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
      localStorage.setItem('fxke_watchlist_instruments', JSON.stringify(watchlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [watchlistIds]);

  useEffect(() => {
    let active = true;

    const fetchWatchlist = async () => {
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
            response.user.watchlist_instruments ||
            response.user.watchlistInstruments ||
            response.user.favorite_instruments ||
            response.user.favoriteInstruments;
          if (Array.isArray(remoteList)) {
            setWatchlistIds(remoteList);
          }
        }
        setSyncStatus('synced');
        setErrorMessage(null);
      } catch (err) {
        if (!active) return;
        setSyncStatus('error');
        setErrorMessage(err?.message || 'Failed to sync task queues with backend.');
      } finally {
        if (active) {
          setIsLoadingInitial(false);
          setIsSyncing(false);
        }
      }
    };

    fetchWatchlist();
    return () => {
      active = false;
    };
  }, [token]);

  const toggleWatchlistInstrument = async (instrumentId, e) => {
    if (e) e.stopPropagation();

    const exists = watchlistIds.includes(instrumentId);
    const updated = exists
      ? watchlistIds.filter((id) => id !== instrumentId)
      : [...watchlistIds, instrumentId];

    setWatchlistIds(updated);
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
        setErrorMessage(err?.message || 'Failed to save task queues to server.');
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleLaunchTrade = (instrumentId) => {
    setSelectedMarketId(instrumentId);
    if (onSelectInstrument) {
      onSelectInstrument(instrumentId);
    }
    if (onNavigate) {
      onNavigate('trade');
    }
  };

  const trackedInstruments = useMemo(() => {
    return markets
      .filter((m) => watchlistIds.includes(m.id))
      .filter((m) => activeCategory === 'all' || m.category === activeCategory);
  }, [markets, watchlistIds, activeCategory]);

  const pickerInstruments = useMemo(() => {
    const q = pickerSearch.toLowerCase().trim();
    return markets.filter((m) => {
      return (
        !q ||
        m.symbol.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q)
      );
    });
  }, [markets, pickerSearch]);

  const categoryPills = [
    { id: 'all', label: 'All Tasks', icon: Globe2 },
    { id: 'synthetic', label: 'Voice Tasks', icon: Mic },
    { id: 'forex', label: 'Text Tasks', icon: Languages },
    { id: 'rise_fall', label: 'Intent & Tone', icon: Tag },
    { id: 'crypto', label: 'Data Tasks', icon: FileAudio },
    { id: 'commodities', label: 'Idioms & Proverbs', icon: BookOpen },
    { id: 'stocks', label: 'Other Tasks', icon: Sparkles },
  ];

  const getTaskIcon = (category) => {
    switch (category) {
      case 'synthetic':
        return Mic;
      case 'forex':
      case 'commodities':
        return Languages;
      case 'crypto':
      case 'rise_fall':
        return FileAudio;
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
                ({watchlistIds.length} active tracks)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
              Complete available tasks and earn {formatKES(RATE_PER_SENTENCE_KES)} per sentence at 100% demand.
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
              <span>Local Cache</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsPickerOpen(!isPickerOpen)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-[#FACC15] hover:bg-[#EAB308] rounded-xl transition-colors shadow-sm shadow-amber-500/20 flex-1 sm:flex-none min-w-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="truncate">Add Task Track</span>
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
              Select Native Language &amp; AI Task Queues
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
              placeholder="Search language (e.g. Swahili, Kalenjin, Kikuyu, Luo)..."
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#FACC15]"
              autoFocus
            />
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200/90 dark:border-slate-800 rounded-xl bg-white dark:bg-[#111827]">
            {pickerInstruments.map((inst) => {
              const inList = watchlistIds.includes(inst.id);

              return (
                <div
                  key={inst.id}
                  onClick={() => toggleWatchlistInstrument(inst.id)}
                  className="p-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#1A2236] cursor-pointer transition-colors text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{inst.symbol}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase hidden sm:inline">
                        {formatCategoryLabel(inst.category)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {inst.name}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right hidden xs:block">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {formatKES(RATE_PER_SENTENCE_KES)} / sentence
                      </div>
                      <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {TASK_DEMAND_PERCENT}% Demand
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => toggleWatchlistInstrument(inst.id, e)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                        inList
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-100 dark:bg-[#1A2236] text-slate-700 dark:text-slate-200 hover:bg-[#FACC15] hover:text-slate-950 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {inList && <Check className="w-3 h-3" />}
                      <span>{inList ? 'Enrolled' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tracked Task Queues */}
      {isLoadingInitial && markets.length === 0 ? (
        <div className="py-10 px-4 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 border border-slate-200/90 dark:border-slate-800 rounded-2xl">
          <Loader2 className="w-6 h-6 animate-spin text-[#FACC15]" />
          <span>Loading real native language tasks...</span>
        </div>
      ) : trackedInstruments.length === 0 ? (
        <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400 text-xs space-y-3 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
          <ListChecks className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-slate-900 dark:text-slate-200 font-bold">
            No language task tracks match the current filter.
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-[11px]">
            Tap &ldquo;Add Task Track&rdquo; above to enroll in voice, text, or data task batches.
          </p>
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="px-4 py-2 text-xs font-bold text-slate-950 bg-[#FACC15] hover:bg-[#EAB308] rounded-xl inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task Track</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {trackedInstruments.map((inst) => {
            const TaskIcon = getTaskIcon(inst.category);

            return (
              <div
                key={inst.id}
                onClick={() => handleLaunchTrade(inst.id)}
                className="p-4 rounded-2xl bg-slate-50/90 hover:bg-slate-100/90 dark:bg-[#161F33] dark:hover:bg-[#1C2740] border border-slate-200/90 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 cursor-pointer transition-all group"
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-sky-500/10 dark:bg-sky-400/15 text-sky-600 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
                    <TaskIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-[#FACC15] transition-colors truncate">
                        {inst.symbol}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {formatCategoryLabel(inst.category)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {inst.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      <span>
                        Rate:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {formatKES(RATE_PER_SENTENCE_KES)} / sentence
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        Ref:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {formatQuotePrice(inst.currentBid, inst.digits)}
                        </strong>
                      </span>
                      <span>•</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {TASK_DEMAND_PERCENT}% Demand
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
                      Pay Per Sentence
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {formatKES(RATE_PER_SENTENCE_KES)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLaunchTrade(inst.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-950 font-bold text-xs shadow-sm transition-colors cursor-pointer"
                  >
                    <span>Start Task</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => toggleWatchlistInstrument(inst.id, e)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                    title="Remove from task list"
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