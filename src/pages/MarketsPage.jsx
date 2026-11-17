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
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Explore Financial Markets
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Discover over 30+ liquid instruments across Forex, Synthetics, Cryptos, Commodities, and Stocks.
          </p>
        </div>
        {isSyncing && (
          <span className="text-[11px] font-mono text-blue-400 animate-pulse">
            Syncing favorites to server...
          </span>
        )}
      </div>

      {/* Search & Category Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by symbol or asset name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#0b0f19] border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-sans"
          />
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1">
          {categories.map(c => {
            const Icon = c.icon;
            const isActive = selectedCat === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#0e1422] text-slate-400 hover:text-white border border-slate-800/80'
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
              className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl flex flex-col justify-between hover:border-slate-700 transition-all space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleToggleFavorite(m.id, e)}
                      className="text-slate-600 hover:text-amber-400 transition-colors"
                      title="Toggle favorite"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          m.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                        }`}
                      />
                    </button>
                    <h3 className="text-base font-bold text-white">{m.symbol}</h3>
                  </div>

                  <span
                    className={`text-xs font-mono font-bold ${
                      isPositive ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {isPositive ? '+' : ''}{m.change24h.toFixed(2)}%
                  </span>
                </div>

                <div className="text-xs text-slate-400 font-sans">
                  {m.name}
                </div>

                <p className="text-xs text-slate-400/90 leading-relaxed line-clamp-2">
                  {m.description}
                </p>
              </div>

              {/* Price & Action */}
              <div className="pt-3 border-t border-slate-800/80 space-y-3 font-mono">
                <div className="flex items-baseline justify-between">
                  <div className="text-xs text-slate-400">
                    Quote: <strong className="text-white">{formatQuotePrice(m.currentBid, m.digits)}</strong>
                  </div>
                  <div className="text-xs text-slate-300">
                    ≈ {formatKES(m.currentBid * (m.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 font-sans">
                  <span>Leverage: 1:{m.leverage}</span>
                  <span>Spread: {m.spread}</span>
                  <span>Min: KSh {m.minStakeKES}</span>
                </div>

                <button
                  onClick={() => {
                    setSelectedMarketId(m.id);
                    onNavigate('trade');
                  }}
                  className="w-full py-2 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white font-semibold text-xs rounded-xl border border-blue-500/30 hover:border-transparent transition-all flex items-center justify-center gap-1.5 font-sans"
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