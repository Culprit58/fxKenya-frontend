import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES, formatQuotePrice, USD_TO_KES_RATE } from '../data/markets';
import API from '../services/api';
import {
  Search,
  Star,
  Languages,
  Mic,
  Tag,
  FileAudio,
  BookOpen,
  Sparkles,
  Globe2,
  ArrowRight,
} from 'lucide-react';

export const MarketsPage = ({ onNavigate }) => {
  const { markets, setSelectedMarketId, toggleFavorite: globalToggleFavorite } = useTrading();
  const { token } = useAuth();

  const [selectedCat, setSelectedCat] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const categories = [
    { id: 'all', label: 'All Tasks', icon: Globe2 },
    { id: 'favorites', label: 'Saved Tracks', icon: Star },
    { id: 'synthetic', label: 'Voice Prompts', icon: Mic },
    { id: 'rise_fall', label: 'Intent & Tone', icon: Tag },
    { id: 'forex', label: 'Translation', icon: Languages },
    { id: 'crypto', label: 'Transcription', icon: FileAudio },
    { id: 'commodities', label: 'Idioms & Proverbs', icon: BookOpen },
    { id: 'stocks', label: 'AI Grading', icon: Sparkles },
    { id: 'indices', label: 'Dialect Packs', icon: Globe2 },
  ];

  // Handle toggling saved task tracks locally and updating backend profile
  const handleToggleFavorite = async (marketId, e) => {
    if (e) e.stopPropagation();
    globalToggleFavorite(marketId);

    // If logged in, sync the updated saved tracks array to the Flask backend
    if (token) {
      try {
        setIsSyncing(true);
        const updatedFavorites = markets
          .filter((m) => (m.id === marketId ? !m.isFavorite : m.isFavorite))
          .map((m) => m.id);

        await API.put('/users/profile', {
          favoriteInstruments: updatedFavorites,
        });
      } catch (err) {
        console.error('Failed to persist saved task track to backend:', err.message);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const filtered = markets.filter((m) => {
    if (selectedCat === 'favorites' && !m.isFavorite) return false;
    if (selectedCat !== 'all' && selectedCat !== 'favorites' && m.category !== selectedCat) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return m.symbol.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#070B14] transition-colors duration-200">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Explore Native AI Training Tasks
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Browse 30+ task modules across Voice Prompts, Translation, Transcription, Intent Tagging, Idioms, and AI Grading.
            </p>
          </div>
          {isSyncing && (
            <span className="text-[11px] font-mono font-semibold text-amber-600 dark:text-[#FACC15] animate-pulse">
              Syncing saved tracks to server...
            </span>
          )}
        </div>

        {/* Search & Category Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by task code or language module..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#FACC15] font-sans shadow-sm transition-colors"
            />
          </div>

          {/* Categories Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
            {categories.map((c) => {
              const Icon = c.icon;
              const isActive = selectedCat === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-2xl transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer ${
                    isActive
                      ? 'bg-[#FACC15] text-slate-950 shadow-amber-500/20'
                      : 'bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/90 dark:border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Task Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => {
            const isPositive = m.change24h >= 0;
            return (
              <div
                key={m.id}
                className="p-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-3xl flex flex-col justify-between hover:border-amber-400/70 dark:hover:border-[#FACC15]/60 transition-all space-y-4 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={(e) => handleToggleFavorite(m.id, e)}
                        className="text-slate-400 hover:text-amber-500 dark:hover:text-[#FACC15] transition-colors cursor-pointer"
                        title="Save task track"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            m.isFavorite
                              ? 'text-amber-500 dark:text-[#FACC15] fill-amber-500 dark:fill-[#FACC15]'
                              : 'text-slate-400'
                          }`}
                        />
                      </button>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {m.symbol}
                      </h3>
                    </div>

                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                        isPositive
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {m.change24h.toFixed(2)}%
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-sans">
                    {m.name}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                    {m.description}
                  </p>
                </div>

                {/* Rate & Action */}
                <div className="pt-3.5 border-t border-slate-200/80 dark:border-slate-800 space-y-3.5 font-mono">
                  <div className="flex items-baseline justify-between">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Base Rate:{' '}
                      <strong className="text-slate-900 dark:text-white font-bold">
                        {formatQuotePrice(m.currentBid, m.digits)}
                      </strong>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      ≈{' '}
                      {formatKES(
                        m.currentBid * (m.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE)
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 font-sans">
                    <span>Bonus Cap: +{m.spread}</span>
                    <span>Training: Required</span>
                    <span>Min: KSh {m.minStakeKES}</span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedMarketId(m.id);
                      onNavigate('trade');
                    }}
                    className="w-full py-2.5 bg-amber-400/15 hover:bg-[#FACC15] text-amber-700 dark:text-[#FACC15] hover:text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-2xl border border-amber-400/30 hover:border-transparent transition-all flex items-center justify-center gap-1.5 font-sans shadow-sm cursor-pointer"
                  >
                    <span>Start Training &amp; Real Work</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};