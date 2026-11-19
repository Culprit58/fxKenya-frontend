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
    <div className="flex flex-col h-full bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl overflow-hidden shadow-sm text-[#121214] dark:text-slate-100 transition-colors duration-200">
      
      {/* Search Input */}
      <div className="p-3 border-b border-[#e5e5e8] dark:border-[#242428] bg-[#f6f6f7] dark:bg-[#0b0b0c]">
        <div className="relative">
          <Search className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
          <input
            type="text"
            placeholder="Search markets (e.g. Vol 75, EUR, BTC)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-white dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-sans shadow-sm transition-colors"
          />
        </div>
      </div>

      {/* Category Pills/Tabs - Scrollable & Touch-friendly */}
      <div className="px-2.5 py-2 border-b border-[#e5e5e8] dark:border-[#242428] overflow-x-auto flex items-center gap-1.5 scrollbar-none whitespace-nowrap bg-[#f6f6f7] dark:bg-[#0b0b0c]">
        {categories.map(c => {
          const Icon = c.icon;
          const isActive = activeCategory === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium rounded-xl transition-colors shrink-0 shadow-sm ${
                isActive
                  ? 'bg-[#f9572a] text-white font-semibold shadow-[#f9572a]/20'
                  : 'bg-white dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white border border-[#e5e5e8] dark:border-[#242428]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Markets List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#e5e5e8] dark:divide-[#242428]">
        {filteredMarkets.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#6e6e73] dark:text-[#8e8e93] space-y-2">
            <p className="font-semibold text-[#121214] dark:text-slate-200">No markets found</p>
            <p>Matching "{searchQuery}"</p>
          </div>
        ) : (
          filteredMarkets.map(m => {
            const isSelected = m.id === selectedMarket?.id;
            const isPositive = m.change24h >= 0;

            return (
              <div
                key={m.id}
                onClick={() => setSelectedMarketId(m.id)}
                className={`flex items-center justify-between p-3.5 sm:p-3 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#f9572a]/10 border-l-4 border-[#f9572a] text-[#121214] dark:text-white'
                    : 'hover:bg-[#f6f6f7] dark:hover:bg-[#1c1c1f] active:bg-[#f0f0f2] dark:active:bg-[#242428] text-[#121214] dark:text-slate-300'
                }`}
              >
                {/* Left: Star + Symbol & Name */}
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(m.id);
                    }}
                    className="p-1 -ml-1 text-slate-400 hover:text-amber-500 transition-colors shrink-0"
                    title={m.isFavorite ? 'Remove favorite' : 'Add to favorites'}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        m.isFavorite ? 'text-amber-500 fill-amber-500' : 'text-slate-400 dark:text-slate-600'
                      }`}
                    />
                  </button>
                  <div className="min-w-0">
                    <div className={`font-bold text-xs leading-tight truncate ${
                      isSelected ? 'text-[#f9572a]' : 'text-[#121214] dark:text-white'
                    }`}>
                      {m.symbol}
                    </div>
                    <div className="text-[10px] text-[#6e6e73] dark:text-[#8e8e93] truncate mt-0.5">
                      {m.name}
                    </div>
                  </div>
                </div>

                {/* Right: Price & 24h Change */}
                <div className="text-right shrink-0 font-mono">
                  <div className="text-xs font-semibold text-[#121214] dark:text-white tabular-nums">
                    {formatQuotePrice(m.currentBid, m.digits)}
                  </div>
                  <div
                    className={`text-[10px] tabular-nums font-bold mt-0.5 ${
                      isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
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