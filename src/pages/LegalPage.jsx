import React, { useState } from 'react';
import { 
  FileText, 
  ShieldAlert, 
  Lock, 
  AlertTriangle, 
  Scale, 
  Building2,
  Clock
} from 'lucide-react';

export const LegalPage = () => {
  const [activeDoc, setActiveDoc] = useState('terms');

  const documents = [
    { id: 'terms', title: 'Terms and Conditions', icon: FileText },
    { id: 'risk', title: 'Risk Disclosure Statement', icon: AlertTriangle },
    { id: 'privacy', title: 'Privacy & Data Protection', icon: Lock },
    { id: 'aml', title: 'Anti-Money Laundering (AML)', icon: Scale },
    { id: 'kyc', title: 'KYC Policy & Tier Limits', icon: ShieldAlert },
    { id: 'payments', title: 'Deposit & Withdrawal Policy', icon: Building2 },
    { id: 'complaints', title: 'Complaints Handling Policy', icon: Clock },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-8 pb-16">
      
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Legal & Compliance Documentation
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Governing agreements, risk notifications, and statutory disclosures for FX Kenya.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Document Navigation Sidebar (4 cols) */}
        <div className="md:col-span-4 space-y-1">
          {documents.map(doc => {
            const Icon = doc.icon;
            const isActive = activeDoc === doc.id;
            return (
              <button
                key={doc.id}
                onClick={() => setActiveDoc(doc.id)}
                className={`w-full flex items-center gap-2.5 p-3 text-xs font-semibold rounded-xl text-left transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-[#0b0f19] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{doc.title}</span>
              </button>
            );
          })}
        </div>

        {/* Document Content Viewport (8 cols) */}
        <div className="md:col-span-8 p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl text-xs text-slate-300 space-y-4 leading-relaxed">
          
          {activeDoc === 'terms' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">General Terms and Conditions of Service</h2>
              <p className="text-[11px] font-mono text-slate-500">Last updated: November 2026</p>
              
              <h3 className="text-sm font-bold text-white pt-2">1. Introduction & Acceptance</h3>
              <p>
                By accessing, registering with, or utilizing the services provided by FX Kenya ("the Platform"), you acknowledge that you have read, understood, and agreed to be legally bound by these Terms. If you do not accept these Terms, you must immediately discontinue use of the platform.
              </p>

              <h3 className="text-sm font-bold text-white pt-2">2. Eligibility & Age Restriction</h3>
              <p>
                Trading services are offered solely to individuals who are at least 18 years of age and possess full legal capacity under Kenyan law. Proof of age is verified through mandatory National Identity documentation prior to real-money disbursement.
              </p>

              <h3 className="text-sm font-bold text-white pt-2">3. Demo Account & Virtual Funds</h3>
              <p>
                Demo accounts provide simulated trading with virtual currency (KSh 1,000,000.00). Under no circumstances do virtual funds represent real legal tender, nor are they redeemable, withdrawable, or transferable to any real account.
              </p>
            </div>
          )}

          {activeDoc === 'risk' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">Statutory Risk Disclosure Statement</h2>
              <p className="text-[11px] font-mono text-slate-500">Notice under CMA Guidelines</p>

              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300">
                <strong>Crucial Warning:</strong> Trading CFDs, Foreign Exchange, and Synthetic Indices carries a high level of risk and may not be suitable for all investors. Leverage can work both to your advantage and to your disadvantage.
              </div>

              <h3 className="text-sm font-bold text-white pt-2">1. High Volatility of Synthetic and Digital Instruments</h3>
              <p>
                Synthetic indices fluctuate 24/7 at constant algorithmic volatility rates. Boom and Crash indices feature sudden upward and downward spikes that can liquidate under-margined positions within milliseconds if stop losses are omitted.
              </p>

              <h3 className="text-sm font-bold text-white pt-2">2. No Guarantees</h3>
              <p>
                FX Kenya never guarantees investment returns. Historical performance or demo backtesting does not provide a reliable indicator of future market outcomes.
              </p>
            </div>
          )}

          {activeDoc === 'privacy' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">Privacy Policy & Kenyan Data Protection Act 2019</h2>
              <p>
                FX Kenya complies fully with the Kenya Data Protection Act 2019. We collect identification details, phone numbers, and transactional records strictly for account authentication, Daraja payment reconciliation, and regulatory compliance.
              </p>
              <p>
                Your personal and biometric records are encrypted at rest and in transit using AES-256 protocols and are never sold or disclosed to unauthorized third parties.
              </p>
            </div>
          )}

          {activeDoc === 'aml' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">Anti-Money Laundering (AML) & Counter-Terrorism Policy</h2>
              <p>
                In compliance with the Proceeds of Crime and Anti-Money Laundering Act (POCAMLA) of Kenya, FX Kenya maintains strict monitoring systems to detect and prevent financial crimes.
              </p>
              <p>
                All M-Pesa deposits and withdrawals must originate from and be remitted to mobile accounts bearing the identical name as the verified trading account holder. Third-party deposits are strictly prohibited.
              </p>
            </div>
          )}

          {activeDoc === 'kyc' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">KYC Policy & Tier Limit Architecture</h2>
              <p>
                Tier 1 (Unverified): Full access to unlimited Demo sandbox trading.<br />
                Tier 2 (Verified): Requires submission of Kenyan National ID or Passport. Unlocks up to KSh 300,000 daily M-Pesa limits and institutional broker order execution.
              </p>
            </div>
          )}

          {activeDoc === 'payments' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">Deposit & Withdrawal Execution Policy</h2>
              <p>
                M-Pesa deposits are credited in real-time upon receipt of the Safaricom Daraja STK callback. Withdrawals are subjected to automated fraud screening and dispatched via M-Pesa B2C payout lines.
              </p>
            </div>
          )}

          {activeDoc === 'complaints' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">Complaints Handling & Dispute Resolution Policy</h2>
              <p>
                If you encounter any trade execution discrepancy or payment delay, submit a formal ticket to compliance@fxkenya.co.ke. All disputes are reviewed against server execution timestamps and resolved within 24 business hours.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};