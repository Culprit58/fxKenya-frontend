import React from 'react';
import { 
  Building2, 
  ShieldCheck, 
  Cpu, 
  Smartphone, 
  Globe2, 
  Lock,
  TrendingUp,
  MapPin,
  CheckCircle2
} from 'lucide-react';

export const AboutUsPage = () => {
  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-12 pb-16">
      
      {/* Hero */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          About FX Kenya
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Pioneering localized, modern multi-market financial trading architecture tailored specifically for East African investors and traders.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-white">Our Mission</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            To eliminate unnecessary cross-border friction, exorbitant foreign exchange conversion fees, and banking bottlenecks by giving Kenyan traders direct, institutional-grade access to multi-market trading denominated entirely in Kenyan Shillings (KSh).
          </p>
        </div>

        <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
            <Globe2 className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-white">Our Vision</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            To become the most dependable and intuitive fintech trading ecosystem in Africa, combining continuous algorithmic synthetics, global forex, equities, and real-time M-Pesa liquidity with uncompromising risk governance.
          </p>
        </div>
      </div>

      {/* Core Technology & Infrastructure */}
      <div className="p-6 bg-[#0e1422] border border-slate-800 rounded-2xl space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white">Platform Architecture & Security</h2>
          <p className="text-xs text-slate-400">
            Engineered for high-frequency low-latency execution and double-entry financial ledger integrity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-[#080c14] border border-slate-800 rounded-xl space-y-2">
            <Cpu className="w-5 h-5 text-blue-400" />
            <h4 className="text-sm font-bold text-white">Continuous Synthetic Engine</h4>
            <p className="text-xs text-slate-400">
              Cryptographically audited pseudorandom continuous tick generators delivering constant volatility independent of central bank closures.
            </p>
          </div>

          <div className="p-4 bg-[#080c14] border border-slate-800 rounded-xl space-y-2">
            <Smartphone className="w-5 h-5 text-emerald-400" />
            <h4 className="text-sm font-bold text-white">Direct Daraja Gateway</h4>
            <p className="text-xs text-slate-400">
              Safaricom Daraja API integration ensuring verified server-side callbacks and zero client-tampering deposit confirmations.
            </p>
          </div>

          <div className="p-4 bg-[#080c14] border border-slate-800 rounded-xl space-y-2">
            <Lock className="w-5 h-5 text-amber-400" />
            <h4 className="text-sm font-bold text-white">Double-Entry Financial Ledger</h4>
            <p className="text-xs text-slate-400">
              Every stake, margin hold, price delta, and payout is permanently journaled with immutable transaction hashes and audit logs.
            </p>
          </div>
        </div>
      </div>

      {/* Regulatory & Operating Information */}
      <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-4">
        <h2 className="text-lg font-bold text-white">Regulatory & Compliance Disclosure</h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          FX Kenya is operated in alignment with Kenyan financial technology and consumer data protection standards. Demo account functionality operates in an educational sandbox environment using virtual simulated funds. Real-money broker routing is conducted through appropriately licensed partner institutions. FX Kenya never promises or advertises guaranteed returns or risk-free financial trading.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-400" />
            <span>Delta Corner Tower, Westlands, Nairobi, Kenya</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Data Protection Act 2019 Compliant</span>
          </div>
        </div>
      </div>

    </div>
  );
};