import React from 'react';
import { useTrading } from '../../context/TradingContext';
import { formatQuotePrice } from '../../data/markets';
import { 
  Search, 
  Star, 
  TrendingUp, 
  Zap, 
  Cpu, 
  Coins, 
  Flame, 
  Building2, 
  Globe2 
} from 'lucide-react';

export const MarketSelector = () => {
  const { 
    markets, 
    selectedMarket, 
    setSelectedMarketId, 
    toggleFavorite, 
    activeCategory, 
    setActiveCategory,
    searchQuery,
    setSearchQuery 
  } = useTrading();

  const categories = [
    { id: 'all', label: 'All', icon: Globe2 },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'synthetic', label: 'Synthetics', icon: Cpu },
    { id: 'rise_fall', label: 'Rise/Fall', icon: Zap },
    { id: 'forex', label: 'Forex', icon: TrendingUp },
    { id: 'crypto', label: 'Crypto', icon: Coins },
    { id: 'commodities', label: 'Commodities', icon: Flame },
    { id: 'stocks', label: 'Stocks', icon: Building2 },
    { id: 'indices', label: 'Indices', icon: Globe2 },
  ];

  const filteredMarkets = markets.filter(m => {
    // Category filter
    if (activeCategory === 'favorites') {
      if (!m.isFavorite) return false;
    } else if (activeCategory !== 'all') {
      if (m.category !== activeCategory) return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        m.symbol.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-[#0b0f19] border border-slate-800/80 rounded-xl overflow-hidden shadow-lg text-slate-100">
      
      {/* Search Input */}
      <div className="p-3 border-b border-slate-800/80 bg-[#0d1320]">
        <div className="relative">
          <Search className="absolute inset-y-0 left-0 pl-2.5 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search markets (e.g. Vol 75, EUR, BTC)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#090d15] border border-slate-700/80 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-sans"
          />
        </div>
      </div>

      {/* Category Pills/Tabs */}
      <div className="px-2 py-2 border-b border-slate-800/60 overflow-x-auto flex items-center gap-1 scrollbar-none whitespace-nowrap bg-[#090d16]">
        {categories.map(c => {
          const Icon = c.icon;
          const isActive = activeCategory === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors shrink-0 ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Markets List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
        {filteredMarkets.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No markets found matching "{searchQuery}"
          </div>
        ) : (
          filteredMarkets.map(m => {
            const isSelected = m.id === selectedMarket.id;
            const isPositive = m.change24h >= 0;

            return (
              <div
                key={m.id}
                onClick={() => setSelectedMarketId(m.id)}
                className={`flex items-center justify-between p-2.5 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-blue-600/15 border-l-2 border-blue-500 text-white'
                    : 'hover:bg-slate-800/40 text-slate-300'
                }`}
              >
                {/* Left: Star + Symbol & Name */}
                <div className="flex items-center gap-2 min-w-0 pr-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(m.id);
                    }}
                    className="text-slate-600 hover:text-amber-400 transition-colors shrink-0"
                    title={m.isFavorite ? 'Remove favorite' : 'Add to favorites'}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        m.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                  <div className="truncate">
                    <div className="font-bold text-xs text-white leading-tight truncate">
                      {m.symbol}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {m.name}
                    </div>
                  </div>
                </div>

                {/* Right: Price & 24h Change */}
                <div className="text-right shrink-0 font-mono">
                  <div className="text-xs font-semibold text-white tabular-nums">
                    {formatQuotePrice(m.currentBid, m.digits)}
                  </div>
                  <div
                    className={`text-[10px] tabular-nums font-medium ${
                      isPositive ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {isPositive ? '+' : ''}{m.change24h.toFixed(2)}%
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};