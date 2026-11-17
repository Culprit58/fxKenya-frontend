import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowRight,
  Shield,
  Lock,
  UserCheck
} from 'lucide-react';

export const VerificationPage = () => {
  const { user, submitKYC } = useAuth();

  const [idType, setIdType] = useState('National ID');
  const [idNumber, setIdNumber] = useState('32948190');
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const kycStatus = user?.kycStatus || 'unverified';

  const handleUpload = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    const res = await submitKYC({
      idType,
      idNumber,
      fileFrontName: fileName || 'national_id_front.jpg',
    });

    setIsSubmitting(false);
    setFeedback(res.message);
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          KYC Identity Verification
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          In compliance with the Capital Markets Authority (CMA) guidelines and Anti-Money Laundering (AML) regulations.
        </p>
      </div>

      {/* Current Status Card */}
      <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              kycStatus === 'verified'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : kycStatus === 'pending'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {kycStatus === 'verified' ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : kycStatus === 'pending' ? (
              <Clock className="w-6 h-6 animate-pulse" />
            ) : (
              <Shield className="w-6 h-6" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">
                Account Status:{' '}
                <span className="uppercase text-blue-400 font-mono">
                  {kycStatus}
                </span>
              </h3>
              <span className="text-xs font-mono text-emerald-400">
                (Tier {user?.kycTier || 1} Standard)
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {kycStatus === 'verified'
                ? 'Your identity is verified. Full M-Pesa deposits and unlimited real trading enabled.'
                : kycStatus === 'pending'
                ? 'Verification documents submitted. Our automated compliance engine is reviewing your submission.'
                : 'Submit valid Kenyan National ID or Passport to unlock Real-Money trading and M-Pesa payouts.'}
            </p>
          </div>
        </div>

        {kycStatus === 'verified' && (
          <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0">
            <UserCheck className="w-4 h-4" />
            <span>Eligible for Real Trading</span>
          </div>
        )}
      </div>

      {/* KYC Submission Form */}
      {kycStatus !== 'verified' && (
        <div className="p-6 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-5">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Upload Identification Documents</h3>
            <p className="text-xs text-slate-400">
              Accepted: Kenya National Identity Card, Passport, or Alien Registration Card.
            </p>
          </div>

          {feedback && (
            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl text-xs text-blue-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Document Type
                </label>
                <select
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="National ID">Republic of Kenya National ID</option>
                  <option value="Passport">Kenyan International Passport</option>
                  <option value="Military / Alien ID">Alien Registration Card</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  ID / Document Number
                </label>
                <input
                  type="text"
                  required
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="e.g. 32948190"
                  className="w-full px-3 py-2 text-xs font-mono bg-[#090d15] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Simulated file drag & drop zone */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Front Photo of Document (Clear, no glare)
              </label>
              <div
                onClick={() => setFileName('national_id_cheruiyot_front.jpg')}
                className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-[#080c14]"
              >
                <UploadCloud className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <div className="text-xs text-slate-300 font-medium">
                  {fileName ? (
                    <span className="text-emerald-400 font-mono font-bold flex items-center justify-center gap-1.5">
                      <FileText className="w-4 h-4" />
                      <span>{fileName} (Ready)</span>
                    </span>
                  ) : (
                    <>Click to select or drag document photo here</>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 mt-1 font-mono">
                  JPG, PNG, or PDF up to 10MB
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting to Compliance...' : 'Submit Verification'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Compliance Information Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-slate-300">Tier 1: Basic Demo & Limited Access</div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Automatic upon registration. Includes full unlimited demo trading with KSh 1,000,000 virtual balance and live charting.
          </p>
        </div>

        <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-emerald-400">Tier 2: Full Verified Real Trading</div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Requires National ID verification. Allows up to KSh 300,000 daily M-Pesa deposits and instant B2C withdrawals.
          </p>
        </div>
      </div>

    </div>
  );
};