import React from 'react';
import { 
  UserPlus, 
  ShieldCheck, 
  Smartphone, 
  LineChart, 
  ArrowUpRight, 
  ArrowRight
} from 'lucide-react';

export const HowItWorksPage = ({ onOpenAuth, onNavigate }) => {
  const steps = [
    {
      num: '01',
      title: 'Registration & Onboarding',
      icon: UserPlus,
      desc: 'Sign up in under 30 seconds with your email and Safaricom phone number. You are immediately assigned a Demo account loaded with KSh 1,000,000 virtual balance.',
      tip: 'Requires 18+ age verification.',
    },
    {
      num: '02',
      title: 'Identity Verification (KYC)',
      icon: ShieldCheck,
      desc: 'Submit your Kenyan National ID or Passport to unlock Tier 2 Real-Money trading and M-Pesa payouts in adherence to local regulatory standards.',
      tip: 'Automated document processing within 5 minutes.',
    },
    {
      num: '03',
      title: 'Practise with Demo or Fund Real',
      icon: Smartphone,
      desc: 'Test your strategies risk-free on Demo. When ready, switch to Real Account and initiate an instant M-Pesa STK push from as low as KSh 100.',
      tip: 'Zero deposit transaction fee.',
    },
    {
      num: '04',
      title: 'Select Market & Execute Orders',
      icon: LineChart,
      desc: 'Pick from 7 market classes. Place standard CFD trades with Stop Loss / Take Profit or high-yield Rise/Fall contracts with fixed returns up to 95%.',
      tip: 'All stakes and profits calculate natively in KSh.',
    },
    {
      num: '05',
      title: 'Monitor & Instant Payouts',
      icon: ArrowUpRight,
      desc: 'Track live unrealized P/L on your open positions. When you close trades in profit, request an instant M-Pesa B2C withdrawal straight to your phone.',
      tip: 'Withdrawals are processed within seconds.',
    },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-12 pb-16 transition-colors duration-200">
      
      {/* Top Banner */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#121214] dark:text-white tracking-tight">
          How FX Kenya Works
        </h1>
        <p className="text-xs sm:text-sm text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
          A step-by-step roadmap for Kenyan traders to access international and synthetic financial markets through a unified KSh account.
        </p>
      </div>

      {/* Step Cards */}
      <div className="space-y-4">
        {steps.map(s => {
          const Icon = s.icon;
          return (
            <div
              key={s.num}
              className="p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-[#f9572a] dark:hover:border-[#f9572a] transition-colors shadow-sm"
            >
              <div className="flex items-start gap-4">
                <span className="text-2xl font-mono font-extrabold text-[#f9572a]">
                  {s.num}
                </span>

                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-base font-bold text-[#121214] dark:text-white">{s.title}</h3>
                  </div>
                  <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
                    {s.desc}
                  </p>
                  <p className="text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93]">
                    Note: {s.tip}
                  </p>
                </div>
              </div>

              <div className="shrink-0 w-full md:w-auto">
                <button
                  onClick={() => onOpenAuth('register')}
                  className="w-full md:w-auto px-4 py-2.5 bg-[#f0f0f2] dark:bg-[#1c1c1f] hover:bg-[#f9572a] text-[#121214] dark:text-slate-300 hover:text-white text-xs font-semibold rounded-xl border border-[#e5e5e8] dark:border-[#242428] hover:border-transparent transition-all shadow-sm"
                >
                  Start Step
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Risk Management Principles */}
      <div className="p-6 bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl space-y-4 shadow-sm">
        <h3 className="text-base font-bold text-[#121214] dark:text-white">Responsible Trading & Risk Management</h3>
        <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
          At FX Kenya, your capital safety is paramount. We advocate strict risk controls:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#121214] dark:text-slate-300">
          <div className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-1">
            <strong className="text-[#121214] dark:text-white block">1. Never Risk What You Can't Lose</strong>
            <p className="text-[#6e6e73] dark:text-[#8e8e93] text-[11px]">Keep trading stakes within 1% - 3% of your overall equity per position.</p>
          </div>
          <div className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-1">
            <strong className="text-[#121214] dark:text-white block">2. Enforce Stop Losses</strong>
            <p className="text-[#6e6e73] dark:text-[#8e8e93] text-[11px]">Set automated stop losses to cap adverse market spikes on volatile synthetics.</p>
          </div>
          <div className="p-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl space-y-1">
            <strong className="text-[#121214] dark:text-white block">3. Master Demo First</strong>
            <p className="text-[#6e6e73] dark:text-[#8e8e93] text-[11px]">Execute at least 20 demo contracts to understand order settlement timing.</p>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center space-y-4 pt-4">
        <button
          onClick={() => onOpenAuth('register')}
          className="w-full sm:w-auto px-8 py-3.5 bg-[#f9572a] hover:bg-[#e0461b] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all inline-flex items-center justify-center gap-2"
        >
          <span>Create Free Demo Account</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};