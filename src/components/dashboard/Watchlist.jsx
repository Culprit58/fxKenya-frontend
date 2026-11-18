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
      .filter(m => favoriteIds.includes(m.id))
      .filter(m => activeCategory === 'all' || m.category === activeCategory);
  }, [markets, favoriteIds, activeCategory]);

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
    <div className={`p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-4 shadow-sm text-[#121214] dark:text-slate-100 transition-colors duration-200 ${className}`}>
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Star className="w-4 h-4 fill-amber-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#121214] dark:text-white tracking-tight">{title}</h3>
              <span className="text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93]">
                ({favoriteIds.length} favorited)
              </span>
            </div>
            <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">Live prices with Flask backend profile persistence</p>
          </div>
        </div>

        {/* Sync Status Badge & Add Favorite Action */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93]">
            {isSyncing ? (
              <>
                <Loader2 className="w-3 h-3 text-[#f9572a] animate-spin" />
                <span className="text-[#f9572a]">Syncing...</span>
              </>
            ) : syncStatus === 'synced' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-emerald-600 dark:text-emerald-400">Backend Synced</span>
              </>
            ) : token ? (
              <>
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                <span className="text-[#6e6e73] dark:text-[#8e8e93]">Connected</span>
              </>
            ) : (
              <span className="text-[#6e6e73] dark:text-[#8e8e93]">Local Cache</span>
            )}
          </div>

          <button
            onClick={() => setIsPickerOpen(!isPickerOpen)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#f9572a] hover:bg-[#e0461b] rounded-xl transition-colors shadow-sm shadow-[#f9572a]/20 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Customize Favorites</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="truncate">{errorMessage}</span>
        </div>
      )}

      {/* Category Filter Pills */}
      {showCategoriesFilter && (
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
          {categoryPills.map(cat => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm ${
                  isActive
                    ? 'bg-[#f9572a] text-white font-semibold shadow-[#f9572a]/20'
                    : 'bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border border-[#e5e5e8] dark:border-[#242428]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Instrument Picker & Search Modal */}
      {isPickerOpen && (
        <div className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-3 animate-in fade-in duration-150 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#121214] dark:text-white">Toggle Favorite Instruments for your Profile</span>
            <button
              onClick={() => setIsPickerOpen(false)}
              className="text-xs font-semibold text-[#f9572a] hover:underline"
            >
              Done
            </button>
          </div>

          <div className="relative">
            <Search className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
            <input
              type="text"
              placeholder="Filter by symbol or name (e.g. Vol 75, EUR/USD, Gold, BTC)..."
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-sans shadow-sm"
              autoFocus
            />
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-[#e5e5e8] dark:divide-[#242428] border border-[#e5e5e8] dark:border-[#242428] rounded-xl bg-white dark:bg-[#141416]">
            {pickerInstruments.map(inst => {
              const isFav = favoriteIds.includes(inst.id);
              const isPositive = inst.change24h >= 0;

              return (
                <div
                  key={inst.id}
                  onClick={() => toggleFavoriteInstrument(inst.id)}
                  className="p-3 flex items-center justify-between hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f] cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => toggleFavoriteInstrument(inst.id, e)}
                      className="text-slate-400 hover:text-amber-500 transition-colors"
                      title={isFav ? 'Remove favorite' : 'Add favorite'}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'text-amber-500 fill-amber-500' : 'text-slate-400'}`} />
                    </button>
                    <div>
                      <div className="font-bold text-[#121214] dark:text-white flex items-center gap-2">
                        <span>{inst.symbol}</span>
                        <span className="text-[10px] text-[#6e6e73] dark:text-[#8e8e93] font-mono uppercase">{inst.category}</span>
                      </div>
                      <div className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93]">{inst.name}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right font-mono">
                      <div className="font-semibold text-[#121214] dark:text-white">{formatQuotePrice(inst.currentBid, inst.digits)}</div>
                      <div className={`text-[10px] ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {isPositive ? '+' : ''}{inst.change24h.toFixed(2)}%
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => toggleFavoriteInstrument(inst.id, e)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 ${
                        isFav
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                          : 'bg-[#f0f0f2] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-slate-300 hover:bg-[#f9572a] hover:text-white border border-[#e5e5e8] dark:border-[#242428]'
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
        <div className="py-12 text-center text-[#6e6e73] dark:text-[#8e8e93] text-xs space-y-3 border border-dashed border-[#e5e5e8] dark:border-[#242428] rounded-2xl">
          <Star className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-[#121214] dark:text-slate-200 font-semibold">No favorite instruments match the current filter.</p>
          <p className="text-[#6e6e73] dark:text-[#8e8e93] text-[11px]">
            Click "Customize Favorites" to add instruments to your personal profile.
          </p>
          <button
            onClick={() => setIsPickerOpen(true)}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-[#f9572a] hover:bg-[#e0461b] rounded-xl inline-flex items-center gap-1.5 shadow-sm shadow-[#f9572a]/25"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Customize Favorites</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#f6f6f7] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] border-b border-[#e5e5e8] dark:border-[#242428] text-[10px] uppercase">
              <tr>
                <th className="py-3 px-3">Instrument</th>
                <th className="py-3 px-3">Class</th>
                <th className="py-3 px-3 text-right">Bid Quote</th>
                <th className="py-3 px-3 text-right">Ask Quote</th>
                <th className="py-3 px-3 text-right">24h Shift</th>
                <th className="py-3 px-3 text-right">KSh Equivalent</th>
                <th className="py-3 px-3 text-center">Terminal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e8] dark:divide-[#242428]">
              {trackedInstruments.map(inst => {
                const isPositive = inst.change24h >= 0;
                const kshRef = inst.currentBid * (inst.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE);

                return (
                  <tr
                    key={inst.id}
                    onClick={() => handleLaunchTrade(inst.id)}
                    className="hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f] cursor-pointer transition-colors group"
                  >
                    <td className="py-3.5 px-3 font-sans">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => toggleFavoriteInstrument(inst.id, e)}
                          className="text-amber-500 hover:scale-110 transition-transform shrink-0"
                          title="Toggle favorite status"
                        >
                          <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                        </button>
                        <div>
                          <div className="font-bold text-[#121214] dark:text-white group-hover:text-[#f9572a] transition-colors flex items-center gap-1.5">
                            <span>{inst.symbol}</span>
                          </div>
                          <div className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93] line-clamp-1">{inst.name}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 uppercase text-[10px] text-[#6e6e73] dark:text-[#8e8e93]">
                      {inst.category.replace('_', ' ')}
                    </td>

                    <td className="py-3.5 px-3 text-right font-bold text-[#121214] dark:text-white tabular-nums">
                      {formatQuotePrice(inst.currentBid, inst.digits)}
                    </td>

                    <td className="py-3.5 px-3 text-right text-[#6e6e73] dark:text-slate-300 tabular-nums">
                      {formatQuotePrice(inst.currentAsk, inst.digits)}
                    </td>

                    <td
                      className={`py-3.5 px-3 text-right font-bold tabular-nums ${
                        isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isPositive ? '+' : ''}{inst.change24h.toFixed(2)}%
                    </td>

                    <td className="py-3.5 px-3 text-right text-[#f9572a] font-semibold tabular-nums">
                      {formatKES(kshRef)}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <div className="flex items-center justify-center font-sans" onClick={e => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleLaunchTrade(inst.id)}
                          className="px-3.5 py-1.5 bg-[#f9572a]/10 hover:bg-[#f9572a] text-[#f9572a] hover:text-white rounded-xl text-[11px] font-semibold transition-colors flex items-center gap-1"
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