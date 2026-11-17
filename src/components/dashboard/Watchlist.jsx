import React, { useState, useEffect, useMemo } from 'react';
import { useTrading } from '../../context/TradingContext';
import { useAuth } from '../../context/AuthContext';
import { formatKES, formatQuotePrice, USD_TO_KES_RATE } from '../../data/markets';
import API from '../../services/api';
import { 
  Star, 
  Plus, 
  Search, 
  TrendingUp, 
  AlertCircle, 
  Loader2, 
  ChevronRight,
  Check,
  Globe2,
  Cpu,
  Zap,
  Coins,
  Flame,
  Building2
} from 'lucide-react';

const DEFAULT_FAVORITES = [
  'synthetic-vol75',
  'forex-eurusd',
  'crypto-btcusd',
  'commodity-xauusd',
  'synthetic-boom1000'
];

export const Watchlist = ({
  onNavigate,
  onSelectInstrument,
  title = 'Market Watchlist',
  showCategoriesFilter = true,
  className = '',
}) => {
  const { markets, setSelectedMarketId, toggleFavorite: globalToggleFavorite } = useTrading();
  const { user, token } = useAuth();

  // Local state for favorited instrument IDs
  const [favoriteIds, setFavoriteIds] = useState(() => {
    const saved = localStorage.getItem('fxke_favorite_instruments');
    return saved ? JSON.parse(saved) : DEFAULT_FAVORITES;
  });

  const [activeCategory, setActiveCategory] = useState('all');
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('local');
  const [errorMessage, setErrorMessage] = useState(null);

  // Save to localStorage as immediate offline cache
  useEffect(() => {
    localStorage.setItem('fxke_favorite_instruments', JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  // Fetch favorites from Flask backend when authenticated
  useEffect(() => {
    const fetchUserFavorites = async () => {
      if (!token) {
        setSyncStatus('local');
        return;
      }

      try {
        setIsSyncing(true);
        // Calls Flask backend route to fetch user profile / preferences
        const response = await API.get('/users/profile');
        if (response.success && response.user) {
          const remoteFavorites = response.user.favorite_instruments || response.user.favoriteInstruments;
          if (Array.isArray(remoteFavorites) && remoteFavorites.length > 0) {
            setFavoriteIds(remoteFavorites);
          }
        }
        setIsSyncing(false);
        setSyncStatus('synced');
        setErrorMessage(null);
      } catch (err) {
        setIsSyncing(false);
        setSyncStatus('error');
        setErrorMessage(err.message || 'Failed to sync watchlist with backend.');
      }
    };

    fetchUserFavorites();
  }, [token]);

  // Toggle Favorite status and sync with Flask backend
  const toggleFavoriteInstrument = async (instrumentId, e) => {
    if (e) e.stopPropagation();

    const isFav = favoriteIds.includes(instrumentId);
    const updated = isFav
      ? favoriteIds.filter(id => id !== instrumentId)
      : [...favoriteIds, instrumentId];

    setFavoriteIds(updated);
    globalToggleFavorite(instrumentId);

    // Persist changes through Flask backend API if authenticated
    if (token) {
      try {
        setIsSyncing(true);
        await API.put('/users/profile', {
          favoriteInstruments: updated
        });
        setIsSyncing(false);
        setSyncStatus('synced');
      } catch (err) {
        setIsSyncing(false);
        setSyncStatus('error');
        setErrorMessage(err.message || 'Failed to save favorite to server.');
      }
    }
  };

  // Launch market in Trading Terminal
  const handleLaunchTrade = (instrumentId) => {
    setSelectedMarketId(instrumentId);
    if (onSelectInstrument) {
      onSelectInstrument(instrumentId);
    }
    if (onNavigate) {
      onNavigate('trade');
    }
  };

  // Tracked instruments filtered by category
  const trackedInstruments = useMemo(() => {
    return markets
      .filter(m => favoriteIds.includes(m.id))
      .filter(m => activeCategory === 'all' || m.category === activeCategory);
  }, [markets, favoriteIds, activeCategory]);

  // Instruments available in the Picker Modal
  const pickerInstruments = useMemo(() => {
    const q = pickerSearch.toLowerCase().trim();
    return markets.filter(m => {
      return !q || m.symbol.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
    });
  }, [markets, pickerSearch]);

  const categoryPills = [
    { id: 'all', label: 'All', icon: Globe2 },
    { id: 'synthetic', label: 'Synthetics', icon: Cpu },
    { id: 'forex', label: 'Forex', icon: TrendingUp },
    { id: 'rise_fall', label: 'Rise/Fall', icon: Zap },
    { id: 'crypto', label: 'Crypto', icon: Coins },
    { id: 'commodities', label: 'Commodities', icon: Flame },
    { id: 'stocks', label: 'Stocks', icon: Building2 },
  ];

  return (
    <div className={`p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4 shadow-lg text-slate-100 ${className}`}>
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Star className="w-4 h-4 fill-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">{title}</h3>
              <span className="text-[11px] font-mono text-slate-400">
                ({favoriteIds.length} favorited)
              </span>
            </div>
            <p className="text-xs text-slate-400">Live prices with Flask backend profile persistence</p>
          </div>
        </div>

        {/* Sync Status Badge & Add Favorite Action */}
        <div className="flex items-center gap-2">
          {/* Cloud Status Pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0e1422] border border-slate-800 text-[11px] font-mono text-slate-400">
            {isSyncing ? (
              <>
                <Loader2 className="w-3 h-3 text-blue-400 animate-spin" />
                <span className="text-blue-300">Syncing...</span>
              </>
            ) : syncStatus === 'synced' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="text-emerald-300">Backend Profile Synced</span>
              </>
            ) : token ? (
              <>
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                <span className="text-slate-300">Connected</span>
              </>
            ) : (
              <span className="text-slate-500">Local Cache Mode</span>
            )}
          </div>

          {/* Add / Edit Watchlist Button */}
          <button
            onClick={() => setIsPickerOpen(!isPickerOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-sm shadow-blue-600/20 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Customize Favorites</span>
          </button>
        </div>
      </div>

      {/* Error notification if any */}
      {errorMessage && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="truncate">{errorMessage}</span>
        </div>
      )}

      {/* Category Filter Pills */}
      {showCategoriesFilter && (
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1">
          {categoryPills.map(cat => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-[#0e1422] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Instrument Picker & Search Modal */}
      {isPickerOpen && (
        <div className="p-4 bg-[#0e1422] border border-slate-700/80 rounded-xl space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Toggle Favorite Instruments for your Profile</span>
            <button
              onClick={() => setIsPickerOpen(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Done
            </button>
          </div>

          <div className="relative">
            <Search className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter by symbol or name (e.g. Vol 75, EUR/USD, Gold, BTC)..."
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-sans"
              autoFocus
            />
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-800/60 border border-slate-800 rounded-lg bg-[#080c14]">
            {pickerInstruments.map(inst => {
              const isFav = favoriteIds.includes(inst.id);
              const isPositive = inst.change24h >= 0;

              return (
                <div
                  key={inst.id}
                  onClick={() => toggleFavoriteInstrument(inst.id)}
                  className="p-2.5 flex items-center justify-between hover:bg-slate-800/40 cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => toggleFavoriteInstrument(inst.id, e)}
                      className="text-slate-600 hover:text-amber-400 transition-colors"
                      title={isFav ? 'Remove favorite' : 'Add favorite'}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} />
                    </button>
                    <div>
                      <div className="font-bold text-white flex items-center gap-2">
                        <span>{inst.symbol}</span>
                        <span className="text-[10px] text-slate-500 font-mono uppercase">{inst.category}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{inst.name}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right font-mono">
                      <div className="font-semibold text-white">{formatQuotePrice(inst.currentBid, inst.digits)}</div>
                      <div className={`text-[10px] ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isPositive ? '+' : ''}{inst.change24h.toFixed(2)}%
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => toggleFavoriteInstrument(inst.id, e)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1 ${
                        isFav
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-[#141b2d] text-slate-300 hover:bg-blue-600 hover:text-white border border-slate-700'
                      }`}
                    >
                      {isFav && <Check className="w-3 h-3" />}
                      <span>{isFav ? 'Favorite' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tracked Instruments Table / Grid */}
      {trackedInstruments.length === 0 ? (
        <div className="py-12 text-center text-slate-500 text-xs space-y-2 border border-dashed border-slate-800 rounded-xl">
          <Star className="w-8 h-8 mx-auto text-slate-600" />
          <p className="text-slate-300 font-semibold">No favorite instruments match the current filter.</p>
          <p className="text-slate-500 text-[11px]">
            Click "Customize Favorites" to add instruments to your personal profile.
          </p>
          <button
            onClick={() => setIsPickerOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Customize Favorites</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#090d16] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
              <tr>
                <th className="py-2.5 px-3">Instrument</th>
                <th className="py-2.5 px-3">Class</th>
                <th className="py-2.5 px-3 text-right">Bid Quote</th>
                <th className="py-2.5 px-3 text-right">Ask Quote</th>
                <th className="py-2.5 px-3 text-right">24h Shift</th>
                <th className="py-2.5 px-3 text-right">KSh Equivalent</th>
                <th className="py-2.5 px-3 text-center">Terminal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {trackedInstruments.map(inst => {
                const isPositive = inst.change24h >= 0;
                const kshRef = inst.currentBid * (inst.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE);

                return (
                  <tr
                    key={inst.id}
                    onClick={() => handleLaunchTrade(inst.id)}
                    className="hover:bg-slate-800/30 cursor-pointer transition-colors group"
                  >
                    {/* Symbol & Star Toggle */}
                    <td className="py-3 px-3 font-sans">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => toggleFavoriteInstrument(inst.id, e)}
                          className="text-amber-400 hover:scale-110 transition-transform shrink-0"
                          title="Toggle favorite status"
                        >
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        </button>
                        <div>
                          <div className="font-bold text-white group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                            <span>{inst.symbol}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 line-clamp-1">{inst.name}</div>
                        </div>
                      </div>
                    </td>

                    {/* Class */}
                    <td className="py-3 px-3 uppercase text-[10px] text-slate-400">
                      {inst.category.replace('_', ' ')}
                    </td>

                    {/* Bid Quote */}
                    <td className="py-3 px-3 text-right font-bold text-white tabular-nums">
                      {formatQuotePrice(inst.currentBid, inst.digits)}
                    </td>

                    {/* Ask Quote */}
                    <td className="py-3 px-3 text-right text-slate-300 tabular-nums">
                      {formatQuotePrice(inst.currentAsk, inst.digits)}
                    </td>

                    {/* 24h Change */}
                    <td
                      className={`py-3 px-3 text-right font-bold tabular-nums ${
                        isPositive ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {isPositive ? '+' : ''}{inst.change24h.toFixed(2)}%
                    </td>

                    {/* KSh Reference */}
                    <td className="py-3 px-3 text-right text-blue-300 font-semibold tabular-nums">
                      {formatKES(kshRef)}
                    </td>

                    {/* Quick Trade Action */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center font-sans" onClick={e => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleLaunchTrade(inst.id)}
                          className="px-3 py-1 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white rounded text-[11px] font-semibold transition-colors flex items-center gap-1"
                        >
                          <span>Trade</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};