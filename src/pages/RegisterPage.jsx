import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getStoredReferralCode } from '../hooks/useReferralTracker';
import { PhoneVerificationCard } from '../components/auth/PhoneVerificationCard';
import {
  Lock,
  Mail,
  User,
  Phone,
  Calendar,
  Check,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
  Loader2,
  Building2,
  CheckCircle2,
} from 'lucide-react';

export const RegisterPage = ({ defaultCountry = 'Kenya', onSwitchToLogin, onSuccess }) => {
  const { register, verifyOtp } = useAuth();
  const [step, setStep] = useState('form'); // 'form' | 'otp' | 'phone_verify'

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [referralCode, setReferralCode] = useState(() => getStoredReferralCode());
  const [country] = useState(defaultCountry);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [otpCode, setOtpCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const saved = getStoredReferralCode();
    if (saved && !referralCode) {
      setReferralCode(saved);
    }
  }, [referralCode]);

  // Password strength validation
  const passwordChecks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
  const strengthScore = Object.values(passwordChecks).filter(Boolean).length;
  const isStrongPassword = strengthScore === 5;

  const getStrengthMeta = () => {
    if (!password) return { label: '', color: 'bg-slate-200 dark:bg-slate-800', width: 'w-0' };
    if (strengthScore <= 2) return { label: 'Weak', color: 'bg-rose-500', width: 'w-1/4' };
    if (strengthScore === 3) return { label: 'Fair', color: 'bg-amber-500', width: 'w-2/4' };
    if (strengthScore === 4) return { label: 'Good', color: 'bg-cyan-500', width: 'w-3/4' };
    return { label: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
  };
  const strengthMeta = getStrengthMeta();

  const formatKenyanPhone = (rawPhone) => {
    const cleaned = rawPhone.replace(/\s+/g, '');
    if (cleaned.startsWith('0')) return `+254${cleaned.slice(1)}`;
    if (cleaned.startsWith('254')) return `+${cleaned}`;
    return cleaned;
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setInfoMsg('');

    if (!isStrongPassword) {
      setErrorMsg('Please choose a stronger password meeting all security requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('You must accept the FX Kenya Terms & Conditions and Risk Disclosure.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedPhone = formatKenyanPhone(phone);
      const trimmedRef = referralCode.trim();
      if (trimmedRef) {
        try {
          localStorage.setItem('fxke_referrer_code', trimmedRef);
        } catch {
          // ignore storage errors
        }
      }

      const res = await register({
        fullName,
        email,
        phone: formattedPhone,
        country,
        dateOfBirth,
        password,
        referralCode: trimmedRef || undefined,
      });

      setIsSubmitting(false);
      if (res?.success) {
        if (res.requiresOtp) {
          setPendingEmail(res.email || email);
          setInfoMsg(res.message || 'Enter the 6-digit verification code sent to your email.');
          setStep('otp');
        } else {
          setIsEmailVerified(true);
          setStep('phone_verify');
        }
      } else {
        setErrorMsg(res?.message || 'Registration could not be completed.');
      }
    } catch {
      setIsSubmitting(false);
      setErrorMsg('An unexpected error occurred during registration.');
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    if (otpCode.trim().length !== 6) {
      setErrorMsg('Please enter a valid 6-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyOtp(pendingEmail, otpCode.trim());
      setIsSubmitting(false);
      if (res?.success) {
        setErrorMsg('');
        setInfoMsg('');
        setIsEmailVerified(true);
        setStep('phone_verify');
      } else {
        setErrorMsg(res?.message || 'Invalid verification code.');
      }
    } catch {
      setIsSubmitting(false);
      setErrorMsg('Verification failed. Please try again.');
    }
  };

  const handleCompleteOnboarding = () => {
    if (!isEmailVerified || !isPhoneVerified) {
      setErrorMsg('Complete both email and phone verification before accessing the dashboard.');
      return;
    }
    if (typeof onSuccess === 'function') {
      onSuccess();
    }
  };

  if (step === 'phone_verify') {
    return (
      <div className="min-h-[85vh] w-full flex flex-col items-center justify-center px-4 py-12 gap-4 bg-[#F4F6FA] dark:bg-[#060911] transition-colors duration-200">
        <div className="w-full max-w-md flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/90 dark:bg-[#0D1322]/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 shadow-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
            <Building2 className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
            AfriLugha Contributor Enrollment
          </span>
          <span className="text-emerald-700 dark:text-emerald-400">Final Step</span>
        </div>

        {errorMsg && (
          <div className="w-full max-w-md flex items-start gap-2.5 px-4 py-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-800 dark:text-rose-200 text-xs font-medium shadow-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <PhoneVerificationCard
          initialPhone={phone}
          onVerifiedSuccess={() => {
            setErrorMsg('');
            setIsPhoneVerified(true);
            setTimeout(() => {
              if (typeof onSuccess === 'function') {
                onSuccess();
              }
            }, 1200);
          }}
        />

        <div className="w-full max-w-md flex items-center justify-between px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
            <span>Phone verification unlocks your KSh 150 bonus &amp; Dashboard</span>
          </span>

          {isPhoneVerified && (
            <button
              type="button"
              onClick={handleCompleteOnboarding}
              className="text-xs font-bold text-amber-700 dark:text-[#FACC15] hover:underline transition-colors cursor-pointer"
            >
              Continue to Dashboard →
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] w-full flex items-center justify-center px-4 py-10 bg-[#F4F6FA] dark:bg-[#060911] transition-colors duration-200">
      <div className="w-full max-w-md bg-white/95 dark:bg-[#0D1322]/90 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 rounded-2xl shadow-[0_20px_50px_rgba(2,6,23,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
        {/* Top Institutional Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-[#FACC15] to-emerald-500" />

        {/* Institutional Header */}
        <div className="px-6 pt-6 pb-5 border-b border-slate-200/80 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#090E1A]/80">
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
              AfriLugha Registry
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3 h-3" />
              {step === 'otp' ? 'Email Check' : 'Cohort Enrollment'}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-white tracking-tight">
            {step === 'otp' ? 'Verify Email Address' : 'Contributor Registration'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            {step === 'otp'
              ? `Enter the 6-digit verification code sent to ${pendingEmail}`
              : 'Register for structured AI annotation training and direct task placement.'}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-800 dark:text-rose-200 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2.5 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-800 dark:text-emerald-200 text-xs font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <span>{infoMsg}</span>
            </div>
          )}

          {step === 'otp' ? (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  6-Digit One-Time Password (OTP)
                </label>
                <div className="relative">
                  <KeyRound className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    disabled={isSubmitting}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full pl-10 pr-3.5 py-2.5 text-center tracking-[0.42em] text-base font-bold bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] font-mono transition-all"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                  Code expires in 5 minutes. Check your inbox or spam folder if needed.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || otpCode.length !== 6}
                className="w-full py-3 px-4 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>{isSubmitting ? 'Verifying OTP...' : 'Continue to Phone Verification'}</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStep('form')}
                className="w-full py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Registration Details</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Legal Name
                </label>
                <div className="relative">
                  <User className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    disabled={isSubmitting}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full legal name"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Phone (M-Pesa)
                  </label>
                  <div className="relative">
                    <Phone className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      disabled={isSubmitting}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07XXXXXXXX"
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] font-mono transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Date of Birth
                  </label>
                  <div className="relative">
                    <Calendar className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      type="date"
                      required
                      value={dateOfBirth}
                      disabled={isSubmitting}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    disabled={isSubmitting}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="youremail@gmail.com"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  {password && (
                    <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300">
                      {strengthMeta.label}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    disabled={isSubmitting}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create strong password"
                    className="w-full pl-10 pr-10 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] font-mono transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {password && (
                  <div className="mt-2.5 space-y-2 p-3 bg-slate-50/90 dark:bg-[#121A2E]/90 border border-slate-200/90 dark:border-slate-800 rounded-xl">
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${strengthMeta.color} ${strengthMeta.width}`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 pt-0.5">
                      <span
                        className={`flex items-center gap-1 ${
                          passwordChecks.minLength ? 'text-emerald-700 dark:text-emerald-400' : ''
                        }`}
                      >
                        <Check className="w-3 h-3" /> 8+ Characters
                      </span>
                      <span
                        className={`flex items-center gap-1 ${
                          passwordChecks.hasUpper ? 'text-emerald-700 dark:text-emerald-400' : ''
                        }`}
                      >
                        <Check className="w-3 h-3" /> Uppercase (A-Z)
                      </span>
                      <span
                        className={`flex items-center gap-1 ${
                          passwordChecks.hasLower ? 'text-emerald-700 dark:text-emerald-400' : ''
                        }`}
                      >
                        <Check className="w-3 h-3" /> Lowercase (a-z)
                      </span>
                      <span
                        className={`flex items-center gap-1 ${
                          passwordChecks.hasNumber ? 'text-emerald-700 dark:text-emerald-400' : ''
                        }`}
                      >
                        <Check className="w-3 h-3" /> Number (0-9)
                      </span>
                      <span
                        className={`flex items-center gap-1 ${
                          passwordChecks.hasSpecial ? 'text-emerald-700 dark:text-emerald-400' : ''
                        }`}
                      >
                        <Check className="w-3 h-3" /> Special (!@#$%^&amp;*)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    disabled={isSubmitting}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-10 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] font-mono transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  disabled={isSubmitting}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-700 text-amber-500 focus:ring-[#FACC15] bg-slate-50 dark:bg-[#121A2E] accent-[#FACC15]"
                />
                <span className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  I agree to the{' '}
                  <span className="text-slate-900 dark:text-slate-200 font-semibold">
                    AfriLugha Terms &amp; Conditions
                  </span>{' '}
                  and{' '}
                  <span className="text-slate-900 dark:text-slate-200 font-semibold">
                    Risk Disclosure
                  </span>
                  , and confirm I am at least 18 years old.
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting || !isStrongPassword || !agreeTerms}
                className="w-full py-3 px-4 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
              </button>

              {typeof onSwitchToLogin === 'function' && (
                <div className="pt-4 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800/90">
                  <p>
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={onSwitchToLogin}
                      className="font-bold text-amber-700 dark:text-[#FACC15] hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </p>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};