import React from 'react';
import { useTrading } from '../context/TradingContext';
import { formatKES, formatQuotePrice, USD_TO_KES_RATE } from '../data/markets';
import { 
  TrendingUp, 
  ArrowRight, 
  Cpu, 
  Zap, 
  Coins, 
  Flame, 
  Building2, 
  Globe2, 
  Smartphone, 
  ChevronRight,
  CheckCircle2
} from 'lucide-react';

export const HomePage = ({ onNavigate, onOpenAuth }) => {
  const { markets, setSelectedMarketId } = useTrading();

  const popularMarkets = markets.filter(m => m.isPopular).slice(0, 6);

  const categories = [
    {
      id: 'synthetic',
      name: 'Synthetic Indices',
      icon: Cpu,
      description: 'Continuous 24/7 algorithmic markets unaffected by world news or market closures.',
      badge: '24/7/365',
      featured: 'Vol 75 & Boom 1000',
    },
    {
      id: 'rise_fall',
      name: 'Rise / Fall Trading',
      icon: Zap,
      description: 'High-payout directional contracts from 15s to 5 minutes with fixed known payouts up to 95%.',
      badge: 'Up to 95% Payout',
      featured: 'EUR/USD & Vol 100',
    },
    {
      id: 'forex',
      name: 'Forex Majors & Minors',
      icon: TrendingUp,
      description: 'Trade major, minor, and exotic currency pairs with leverage up to 1:500 and tight spreads.',
      badge: '1:500 Leverage',
      featured: 'EUR/USD, GBP/JPY',
    },
    {
      id: 'crypto',
      name: 'Cryptocurrencies',
      icon: Coins,
      description: 'Round-the-clock digital currency trading on Bitcoin, Ethereum, Solana, and altcoins.',
      badge: '24/7 Liquidity',
      featured: 'BTC/USD, ETH/USD',
    },
    {
      id: 'commodities',
      name: 'Spot Commodities',
      icon: Flame,
      description: 'Trade spot gold, silver, crude oil, and natural gas with direct KSh margin calculations.',
      badge: 'Spot Benchmarks',
      featured: 'Gold, Crude Oil',
    },
    {
      id: 'stocks',
      name: 'Global Stocks',
      icon: Building2,
      description: 'Access fractional shares in Apple, NVIDIA, Tesla, Microsoft, and leading international enterprises.',
      badge: 'Zero Stamp Duty',
      featured: 'Apple, Nvidia, Tesla',
    },
    {
      id: 'indices',
      name: 'Global Indices',
      icon: Globe2,
      description: 'Speculate on the economic pulse of nations via Wall Street 30, Nasdaq 100, and DAX 40.',
      badge: 'Cash Indices',
      featured: 'NAS100, US500',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-20 transition-colors duration-200">
      
      {/* HERO SECTION */}
      <section className="relative pt-10 sm:pt-16 lg:pt-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Hero Text */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#f9572a]/10 border border-[#f9572a]/25 rounded-full text-[#f9572a] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#f9572a] animate-pulse"></span>
              <span>Kenya's Premier Multi-Market Trading Gateway</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#121214] dark:text-white leading-[1.1] text-balance">
              Trade Multiple Markets. <br />
              <span className="text-[#f9572a]">
                One Powerful Platform.
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#6e6e73] dark:text-[#8e8e93] max-w-2xl leading-relaxed">
              Experience seamless access to Forex, Rise/Fall contracts, Synthetic Indices, Cryptocurrencies, and Global Stocks—all funded directly in <strong className="text-[#121214] dark:text-white">Kenyan Shillings (KSh)</strong> with instant <strong className="text-[#121214] dark:text-white">M-Pesa</strong> deposits and withdrawals.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                onClick={() => onOpenAuth('register')}
                className="px-6 py-3.5 bg-[#f9572a] hover:bg-[#e0461b] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2 group"
              >
                <span>Open Free Demo Account</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('markets')}
                className="px-6 py-3.5 bg-white dark:bg-[#141416] hover:bg-[#f0f0f2] dark:hover:bg-[#1c1c1f] text-[#121214] dark:text-white font-semibold text-sm rounded-xl border border-[#e5e5e8] dark:border-[#242428] transition-colors text-center"
              >
                Explore Available Markets
              </button>
            </div>

            {/* Trust bullet features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#e5e5e8] dark:border-[#242428] text-xs text-[#6e6e73] dark:text-[#8e8e93] font-mono">
              <div className="p-3 sm:p-0 rounded-xl bg-white sm:bg-transparent dark:bg-[#141416] sm:dark:bg-transparent border border-[#e5e5e8] sm:border-none dark:border-[#242428]">
                <div className="text-[#121214] dark:text-white font-bold text-base sm:text-lg tabular-nums">KSh 1,000,000</div>
                <div>Free Demo Funds</div>
              </div>
              <div className="p-3 sm:p-0 rounded-xl bg-white sm:bg-transparent dark:bg-[#141416] sm:dark:bg-transparent border border-[#e5e5e8] sm:border-none dark:border-[#242428]">
                <div className="text-emerald-600 dark:text-emerald-400 font-bold text-base sm:text-lg flex items-center gap-1">
                  <Smartphone className="w-4 h-4" />
                  <span>Instant</span>
                </div>
                <div>M-Pesa Daraja Payouts</div>
              </div>
              <div className="p-3 sm:p-0 rounded-xl bg-white sm:bg-transparent dark:bg-[#141416] sm:dark:bg-transparent border border-[#e5e5e8] sm:border-none dark:border-[#242428]">
                <div className="text-[#f9572a] font-bold text-base sm:text-lg tabular-nums">7 Markets</div>
                <div>24/7 Synthetic Trading</div>
              </div>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-[#e5e5e8] dark:border-[#242428] shadow-xl bg-white dark:bg-[#141416] group">
              <img
                src="/src/assets/images/hero_trading_terminal_1794471986486.jpg"
                alt="FX Kenya Trading Station"
                referrerPolicy="no-referrer"
                className="w-full h-72 sm:h-96 object-cover brightness-95 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              
              {/* Overlay card */}
              <div className="absolute bottom-4 left-4 right-4 p-4 bg-white/95 dark:bg-[#141416]/95 backdrop-blur-md rounded-xl border border-[#e5e5e8] dark:border-[#242428] shadow-lg">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#121214] dark:text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Volatility 75 Index (1s)</span>
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">+2.45%</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#6e6e73] dark:text-[#8e8e93] font-mono">
                  <span>Current: 421,500.00 PTS</span>
                  <button
                    onClick={() => {
                      setSelectedMarketId('synthetic-vol75');
                      onNavigate('trade');
                    }}
                    className="text-[#f9572a] hover:text-[#e0461b] font-bold flex items-center gap-1"
                  >
                    <span>Launch Terminal</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR MARKETS STRIP */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#121214] dark:text-white tracking-tight">Popular Trading Instruments</h2>
            <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">Real-time live prices with direct KSh reference conversion</p>
          </div>
          <button
            onClick={() => onNavigate('markets')}
            className="text-xs font-semibold text-[#f9572a] hover:text-[#e0461b] flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View all 30+ markets</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {popularMarkets.map(m => {
            const isPositive = m.change24h >= 0;
            return (
              <div
                key={m.id}
                onClick={() => {
                  setSelectedMarketId(m.id);
                  onNavigate('trade');
                }}
                className="p-4 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] hover:border-[#f9572a] dark:hover:border-[#f9572a] rounded-2xl cursor-pointer transition-all hover:-translate-y-0.5 group shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#121214] dark:text-white text-sm group-hover:text-[#f9572a] transition-colors">
                      {m.symbol}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#f0f0f2] dark:bg-[#1c1c1f] text-[#6e6e73] dark:text-[#8e8e93] uppercase font-mono">
                      {m.category.replace('_', ' ')}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold ${
                      isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isPositive ? '+' : ''}{m.change24h.toFixed(2)}%
                  </span>
                </div>

                <div className="flex items-baseline justify-between mt-3 pt-2.5 border-t border-[#e5e5e8] dark:border-[#242428] font-mono">
                  <span className="text-base font-bold text-[#121214] dark:text-white tabular-nums">
                    {formatQuotePrice(m.currentBid, m.digits)}
                  </span>
                  <span className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
                    ≈ {formatKES(m.currentBid * (m.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE))}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7 MARKET CATEGORIES SECTION */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
            Explore 7 Diverse Market Classes
          </h2>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93]">
            One single account connects Kenyan traders to both conventional financial exchanges and continuous synthetic algorithms.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                className="p-5 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl hover:border-[#f9572a]/50 transition-all flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#f9572a]/10 text-[#f9572a] border border-[#f9572a]/20 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      {cat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#121214] dark:text-white mb-1">{cat.name}</h3>
                    <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">{cat.description}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e5e5e8] dark:border-[#242428] flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93]">
                    Key: <strong className="text-[#121214] dark:text-slate-200">{cat.featured}</strong>
                  </span>
                  <button
                    onClick={() => {
                      onNavigate('trade');
                    }}
                    className="text-[#f9572a] hover:text-[#e0461b] font-semibold flex items-center gap-1"
                  >
                    <span>Trade</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="p-6 sm:p-10 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-3xl shadow-sm">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
              How It Works
            </h2>
            <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93]">
              Start trading the global markets in 5 straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up in 30 seconds with email and Kenyan phone number.' },
              { step: '02', title: 'Verify Identity', desc: 'Submit National ID or Passport to unlock Tier 2 Real trading limits.' },
              { step: '03', title: 'Choose Mode', desc: 'Practise with KSh 1,000,000 Demo funds or switch to Real account.' },
              { step: '04', title: 'Deposit via M-Pesa', desc: 'Instant Daraja STK Push deposits directly into your KSh wallet.' },
              { step: '05', title: 'Trade & Monitor', desc: 'Execute CFDs or Rise/Fall contracts and withdraw profits seamlessly.' },
            ].map(s => (
              <div key={s.step} className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl relative space-y-2">
                <span className="text-xs font-mono font-bold text-[#f9572a]">{s.step}</span>
                <h4 className="text-sm font-bold text-[#121214] dark:text-white">{s.title}</h4>
                <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE FX KENYA */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#121214] dark:text-white tracking-tight leading-tight">
              Built Specifically for Kenyan Financial Traders
            </h2>
            <p className="text-sm text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
              Traditional international brokers force Kenyan traders into USD accounts, causing high conversion fees and banking delays. FX Kenya is built from the ground up for KSh balance management, M-Pesa connectivity, and local regulatory alignment.
            </p>

            <div className="space-y-3.5">
              {[
                { title: 'Pure KSh Account Currency', text: 'All balances, stakes, profits, and withdrawals are natively denominated in Kenyan Shillings.' },
                { title: 'Instant M-Pesa STK Integration', text: 'Direct mobile phone prompts for zero-wait deposits and fast B2C automated withdrawals.' },
                { title: 'Continuous Synthetic Indices', text: 'Proprietary Volatility, Boom, and Crash markets engineered for 24/7 technical precision.' },
                { title: 'Dual Demo & Real Engine', text: 'Safely test strategies with risk-free virtual funds before allocating capital.' },
              ].map((feat, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#f9572a] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-[#121214] dark:text-white">{feat.title}</h4>
                    <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">{feat.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-[#e5e5e8] dark:border-[#242428] shadow-xl">
            <img
              src="/src/assets/images/kenya_nairobi_financial_1794471987559.jpg"
              alt="Nairobi Financial District"
              referrerPolicy="no-referrer"
              className="w-full h-72 sm:h-96 object-cover brightness-95"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"></div>
            <div className="absolute bottom-4 left-4 right-4 p-4 bg-white/95 dark:bg-[#141416]/95 backdrop-blur-md rounded-xl border border-[#e5e5e8] dark:border-[#242428] text-xs text-[#6e6e73] dark:text-[#8e8e93]">
              <strong className="text-[#121214] dark:text-white">Headquartered in Nairobi, Kenya:</strong> Dedicated customer support in English and Swahili with 24/7 technical monitoring.
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center py-12 px-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-3xl space-y-6 shadow-sm">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#121214] dark:text-white tracking-tight">
            Ready to experience modern multi-market trading?
          </h2>
          <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93] max-w-xl mx-auto">
            Open your demo account today with KSh 1,000,000 virtual balance. No deposit required.
          </p>
          <button
            onClick={() => onOpenAuth('register')}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#f9572a] hover:bg-[#e0461b] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all inline-flex items-center justify-center gap-2"
          >
            <span>Open Account Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

    </div>
  );
};