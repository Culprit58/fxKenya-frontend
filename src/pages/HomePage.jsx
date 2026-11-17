import React from 'react';
import { useTrading } from '../context/TradingContext';
import { formatKES, formatQuotePrice, USD_TO_KES_RATE } from '../data/markets';
import { 
  TrendingUp, 
  ArrowRight, 
  ShieldCheck, 
  Cpu, 
  Zap, 
  Coins, 
  Flame, 
  Building2, 
  Globe2, 
  Smartphone, 
  ChevronRight,
  CheckCircle2,
  Lock,
  Layers,
  BarChart3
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
    <div className="space-y-20 pb-20">
      
      {/* HERO SECTION */}
      <section className="relative pt-12 lg:pt-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Text */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded-full text-blue-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              <span>Kenya's Premier Multi-Market Trading Gateway</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1] text-balance">
              Trade Multiple Markets. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-400">
                One Powerful Platform.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Experience seamless access to Forex, Rise/Fall contracts, Synthetic Indices, Cryptocurrencies, and Global Stocks—all funded directly in <strong>Kenyan Shillings (KSh)</strong> with instant <strong>M-Pesa</strong> deposits and withdrawals.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => onOpenAuth('register')}
                className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 group"
              >
                <span>Open Free Demo Account</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('markets')}
                className="px-6 py-3.5 bg-[#141b2d] hover:bg-slate-800 text-slate-200 font-semibold text-sm rounded-xl border border-slate-700/80 transition-colors"
              >
                Explore Available Markets
              </button>
            </div>

            {/* Trust bullet features */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/80 text-xs text-slate-400 font-mono">
              <div>
                <div className="text-white font-bold text-base sm:text-lg tabular-nums">KSh 1,000,000</div>
                <div>Free Demo Funds</div>
              </div>
              <div>
                <div className="text-emerald-400 font-bold text-base sm:text-lg flex items-center gap-1">
                  <Smartphone className="w-4 h-4" />
                  <span>Instant</span>
                </div>
                <div>M-Pesa Daraja Payouts</div>
              </div>
              <div>
                <div className="text-blue-400 font-bold text-base sm:text-lg tabular-nums">7 Markets</div>
                <div>24/7 Synthetic Trading</div>
              </div>
            </div>
          </div>

          {/* Right Hero Visual: Trading Terminal & Nairobi Skyline Preview */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl bg-[#0e1422] group">
              <img
                src="/src/assets/images/hero_trading_terminal_1794471986486.jpg"
                alt="FX Kenya Trading Station"
                referrerPolicy="no-referrer"
                className="w-full h-80 sm:h-96 object-cover brightness-95 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-transparent to-black/30"></div>
              
              {/* Overlay card */}
              <div className="absolute bottom-4 left-4 right-4 p-4 bg-[#0d1424]/90 backdrop-blur-md rounded-xl border border-slate-700/80">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>Volatility 75 Index (1s)</span>
                  </span>
                  <span className="text-emerald-400 font-mono font-bold">+2.45%</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>Current: 421,500.00 PTS</span>
                  <button
                    onClick={() => {
                      setSelectedMarketId('synthetic-vol75');
                      onNavigate('trade');
                    }}
                    className="text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1"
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
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Popular Trading Instruments</h2>
            <p className="text-xs text-slate-400">Real-time live prices with direct KSh reference conversion</p>
          </div>
          <button
            onClick={() => onNavigate('markets')}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <span>View all 30+ markets</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {popularMarkets.map(m => {
            const isPositive = m.change24h >= 0;
            return (
              <div
                key={m.id}
                onClick={() => {
                  setSelectedMarketId(m.id);
                  onNavigate('trade');
                }}
                className="p-4 bg-[#0f1626] border border-slate-800/80 hover:border-blue-500/50 rounded-xl cursor-pointer transition-all hover:-translate-y-0.5 group shadow-md"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors">
                      {m.symbol}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">
                      {m.category.replace('_', ' ')}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold ${
                      isPositive ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {isPositive ? '+' : ''}{m.change24h.toFixed(2)}%
                  </span>
                </div>

                <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-slate-800/60 font-mono">
                  <span className="text-base font-bold text-slate-100 tabular-nums">
                    {formatQuotePrice(m.currentBid, m.digits)}
                  </span>
                  <span className="text-xs text-slate-400">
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
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Explore 7 Diverse Market Classes
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            One single account connects Kenyan traders to both conventional financial exchanges and continuous synthetic algorithms.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                className="p-5 bg-[#0e1422] border border-slate-800 rounded-2xl hover:border-slate-700 transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                      {cat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white mb-1">{cat.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{cat.description}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono text-slate-400">
                    Key: <strong className="text-slate-200">{cat.featured}</strong>
                  </span>
                  <button
                    onClick={() => {
                      onNavigate('trade');
                    }}
                    className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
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
      <section className="px-4 sm:px-6 max-w-7xl mx-auto py-12 bg-[#0c121e] border border-slate-800/80 rounded-3xl">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            How It Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Start trading the global markets in 5 straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { step: '01', title: 'Create Account', desc: 'Sign up in 30 seconds with email and Kenyan phone number.' },
            { step: '02', title: 'Verify Identity', desc: 'Submit National ID or Passport to unlock Tier 2 Real trading limits.' },
            { step: '03', title: 'Choose Mode', desc: 'Practise with KSh 1,000,000 Demo funds or switch to Real account.' },
            { step: '04', title: 'Deposit via M-Pesa', desc: 'Instant Daraja STK Push deposits directly into your KSh wallet.' },
            { step: '05', title: 'Trade & Monitor', desc: 'Execute CFDs or Rise/Fall contracts and withdraw profits seamlessly.' },
          ].map(s => (
            <div key={s.step} className="p-4 bg-[#101726] border border-slate-800 rounded-xl relative space-y-2">
              <span className="text-xs font-mono font-bold text-blue-500">{s.step}</span>
              <h4 className="text-sm font-bold text-white">{s.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE FX KENYA */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Built Specifically for Kenyan Financial Traders
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Traditional international brokers force Kenyan traders into USD accounts, causing high conversion fees and banking delays. FX Kenya is built from the ground up for KSh balance management, M-Pesa connectivity, and local regulatory alignment.
            </p>

            <div className="space-y-3">
              {[
                { title: 'Pure KSh Account Currency', text: 'All balances, stakes, profits, and withdrawals are natively denominated in Kenyan Shillings.' },
                { title: 'Instant M-Pesa STK Integration', text: 'Direct mobile phone prompts for zero-wait deposits and fast B2C automated withdrawals.' },
                { title: 'Continuous Synthetic Indices', text: 'Proprietary Volatility, Boom, and Crash markets engineered for 24/7 technical precision.' },
                { title: 'Dual Demo & Real Engine', text: 'Safely test strategies with risk-free virtual funds before allocating capital.' },
              ].map((feat, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-white">{feat.title}</h4>
                    <p className="text-xs text-slate-400">{feat.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl">
            <img
              src="/src/assets/images/kenya_nairobi_financial_1794471987559.jpg"
              alt="Nairobi Financial District"
              referrerPolicy="no-referrer"
              className="w-full h-80 sm:h-96 object-cover brightness-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-transparent to-transparent"></div>
            <div className="absolute bottom-4 left-4 right-4 p-4 bg-[#0d1424]/90 backdrop-blur-md rounded-xl border border-slate-700/80 text-xs text-slate-300">
              <strong className="text-white">Headquartered in Nairobi, Kenya:</strong> Dedicated customer support in English and Swahili with 24/7 technical monitoring.
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto text-center py-12 bg-gradient-to-b from-[#101726] to-[#0a0e17] border border-slate-800 rounded-3xl space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Ready to experience modern multi-market trading?
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
          Open your demo account today with KSh 1,000,000 virtual balance. No deposit required.
        </p>
        <button
          onClick={() => onOpenAuth('register')}
          className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all inline-flex items-center gap-2"
        >
          <span>Open Account Now</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

    </div>
  );
};