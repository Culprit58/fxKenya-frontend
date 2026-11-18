import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { useAuth } from '../context/AuthContext';
import { formatKES, formatQuotePrice, USD_TO_KES_RATE } from '../data/markets';
import API from '../services/api';
import { 
  Search, 
  Star, 
  TrendingUp, 
  Cpu, 
  Zap, 
  Coins, 
  Flame, 
  Building2, 
  Globe2,
  ArrowRight
} from 'lucide-react';

export const MarketsPage = ({ onNavigate }) => {
  const { markets, setSelectedMarketId, toggleFavorite: globalToggleFavorite } = useTrading();
  const { token } = useAuth();
  
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const categories = [
    { id: 'all', label: 'All Markets', icon: Globe2 },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'synthetic', label: 'Synthetic Indices', icon: Cpu },
    { id: 'rise_fall', label: 'Rise/Fall', icon: Zap },
    { id: 'forex', label: 'Forex Pairs', icon: TrendingUp },
    { id: 'crypto', label: 'Cryptocurrency', icon: Coins },
    { id: 'commodities', label: 'Commodities', icon: Flame },
    { id: 'stocks', label: 'Global Stocks', icon: Building2 },
    { id: 'indices', label: 'Global Indices', icon: Globe2 },
  ];

  // Handle toggling favorites locally and updating backend profile
  const handleToggleFavorite = async (marketId, e) => {
    if (e) e.stopPropagation();
    globalToggleFavorite(marketId);

    // If logged in, sync the updated favorites array to the Flask backend
    if (token) {
      try {
        setIsSyncing(true);
        const updatedFavorites = markets
          .filter(m => m.id === marketId ? !m.isFavorite : m.isFavorite)
          .map(m => m.id);

        await API.put('/users/profile', {
          favoriteInstruments: updatedFavorites
        });
      } catch (err) {
        console.error('Failed to persist favorite toggle to backend:', err.message);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const filtered = markets.filter(m => {
    if (selectedCat === 'favorites' && !m.isFavorite) return false;
    if (selectedCat !== 'all' && selectedCat !== 'favorites' && m.category !== selectedCat) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return m.symbol.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 transition-colors duration-200">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
            Explore Financial Markets
          </h1>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93]">
            Discover over 30+ liquid instruments across Forex, Synthetics, Cryptos, Commodities, and Stocks.
          </p>
        </div>
        {isSyncing && (
          <span className="text-[11px] font-mono text-[#f9572a] animate-pulse">
            Syncing favorites to server...
          </span>
        )}
      </div>

      {/* Search & Category Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
          <input
            type="text"
            placeholder="Search by symbol or asset name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-xs bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-sans shadow-sm transition-colors"
          />
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
          {categories.map(c => {
            const Icon = c.icon;
            const isActive = selectedCat === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm ${
                  isActive
                    ? 'bg-[#f9572a] text-white shadow-[#f9572a]/20'
                    : 'bg-white dark:bg-[#141416] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border border-[#e5e5e8] dark:border-[#242428]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Markets Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(m => {
          const isPositive = m.change24h >= 0;
          return (
            <div
              key={m.id}
              className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl flex flex-col justify-between hover:border-[#f9572a] dark:hover:border-[#f9572a] transition-all space-y-4 shadow-sm"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={(e) => handleToggleFavorite(m.id, e)}
                      className="text-[#6e6e73] dark:text-[#8e8e93] hover:text-amber-500 transition-colors"
                      title="Toggle favorite"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          m.isFavorite ? 'text-amber-500 fill-amber-500' : 'text-[#6e6e73] dark:text-[#8e8e93]'
                        }`}
                      />
                    </button>
                    <h3 className="text-base font-bold text-[#121214] dark:text-white">{m.symbol}</h3>
                  </div>

                  <span
                    className={`text-xs font-mono font-bold ${
                      isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isPositive ? '+' : ''}{m.change24h.toFixed(2)}%
                  </span>
                </div>

                <div className="text-xs font-medium text-[#6e6e73] dark:text-[#8e8e93] font-sans">
                  {m.name}
                </div>

                <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed line-clamp-2">
                  {m.description}
                </p>
              </div>

              {/* Price & Action */}
              <div className="pt-3.5 border-t border-[#e5e5e8] dark:border-[#242428] space-y-3.5 font-mono">
                <div className="flex items-baseline justify-between">
                  <div className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
                    Quote: <strong className="text-[#121214] dark:text-white">{formatQuotePrice(m.currentBid, m.digits)}</strong>
                  </div>
                  <div className="text-xs text-[#6e6e73] dark:text-slate-300">
                    ≈ {formatKES(m.currentBid * (m.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#6e6e73] dark:text-[#8e8e93] font-sans">
                  <span>Leverage: 1:{m.leverage}</span>
                  <span>Spread: {m.spread}</span>
                  <span>Min: KSh {m.minStakeKES}</span>
                </div>

                <button
                  onClick={() => {
                    setSelectedMarketId(m.id);
                    onNavigate('trade');
                  }}
                  className="w-full py-2.5 bg-[#f9572a]/10 hover:bg-[#f9572a] text-[#f9572a] hover:text-white font-semibold text-xs rounded-xl border border-[#f9572a]/25 hover:border-transparent transition-all flex items-center justify-center gap-1.5 font-sans shadow-sm"
                >
                  <span>Launch Market in Terminal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};