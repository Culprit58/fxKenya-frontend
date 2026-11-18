import React from 'react';
import { 
  Cpu, 
  Smartphone, 
  Globe2, 
  Lock,
  TrendingUp,
  MapPin,
  ShieldCheck
} from 'lucide-react';

export const AboutUsPage = () => {
  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-12 pb-16 transition-colors duration-200">
      
      {/* Hero */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#121214] dark:text-white tracking-tight">
          About FX Kenya
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
          Pioneering localized, modern multi-market financial trading architecture tailored specifically for East African investors and traders.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#f9572a]/10 text-[#f9572a] flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#121214] dark:text-white">Our Mission</h2>
          <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
            To eliminate unnecessary cross-border friction, exorbitant foreign exchange conversion fees, and banking bottlenecks by giving Kenyan traders direct, institutional-grade access to multi-market trading denominated entirely in Kenyan Shillings (KSh).
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Globe2 className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#121214] dark:text-white">Our Vision</h2>
          <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
            To become the most dependable and intuitive fintech trading ecosystem in Africa, combining continuous algorithmic synthetics, global forex, equities, and real-time M-Pesa liquidity with uncompromising risk governance.
          </p>
        </div>
      </div>

      {/* Core Technology & Infrastructure */}
      <div className="p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#121214] dark:text-white">Platform Architecture & Security</h2>
          <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
            Engineered for high-frequency low-latency execution and double-entry financial ledger integrity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-2">
            <Cpu className="w-5 h-5 text-[#f9572a]" />
            <h4 className="text-sm font-bold text-[#121214] dark:text-white">Continuous Synthetic Engine</h4>
            <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
              Cryptographically audited pseudorandom continuous tick generators delivering constant volatility independent of central bank closures.
            </p>
          </div>

          <div className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-2">
            <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-sm font-bold text-[#121214] dark:text-white">Direct Daraja Gateway</h4>
            <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
              Safaricom Daraja API integration ensuring verified server-side callbacks and zero client-tampering deposit confirmations.
            </p>
          </div>

          <div className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-2">
            <Lock className="w-5 h-5 text-amber-500" />
            <h4 className="text-sm font-bold text-[#121214] dark:text-white">Double-Entry Financial Ledger</h4>
            <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
              Every stake, margin hold, price delta, and payout is permanently journaled with immutable transaction hashes and audit logs.
            </p>
          </div>
        </div>
      </div>

      {/* Regulatory & Operating Information */}
      <div className="p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-4 shadow-sm">
        <h2 className="text-lg font-bold text-[#121214] dark:text-white">Regulatory & Compliance Disclosure</h2>
        <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
          FX Kenya is operated in alignment with Kenyan financial technology and consumer data protection standards. Demo account functionality operates in an educational sandbox environment using virtual simulated funds. Real-money broker routing is conducted through appropriately licensed partner institutions. FX Kenya never promises or advertises guaranteed returns or risk-free financial trading.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#6e6e73] dark:text-[#8e8e93] font-mono">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#f9572a]" />
            <span>Delta Corner Tower, Westlands, Nairobi, Kenya</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Data Protection Act 2019 Compliant</span>
          </div>
        </div>
      </div>

    </div>
  );
};