import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getStoredReferralCode } from '../hooks/useReferralTracker';
import { PhoneVerificationCard } from '../components/auth/PhoneVerificationCard';
import {
  TrendingUp,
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
  Users,
  Loader2,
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
    if (!password) return { label: '', color: 'bg-[#e5e5e8] dark:bg-slate-800', width: 'w-0' };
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
      <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-10 gap-3 transition-colors duration-200">
        {errorMsg && (
          <div className="w-full max-w-md flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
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

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6e6e73] dark:text-[#8e8e93]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#f9572a]" />
          <span>Phone verification is required to unlock your KSh 150 bonus &amp; Dashboard</span>
        </div>

        {isPhoneVerified && (
          <button
            type="button"
            onClick={handleCompleteOnboarding}
            className="text-xs font-semibold text-[#f9572a] hover:underline transition-colors"
          >
            Continue to Dashboard →
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10 transition-colors duration-200">
      <div className="w-full max-w-md bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-2xl overflow-hidden text-[#121214] dark:text-slate-100 flex flex-col">
        {/* Header */}
        <div className="px-6 py-6 border-b border-[#e5e5e8] dark:border-[#242428] bg-[#f6f6f7] dark:bg-[#0b0b0c] text-center">
          <div className="inline-flex w-10 h-10 rounded-xl bg-[#f9572a] items-center justify-center text-white shadow-lg shadow-[#f9572a]/25 mb-3">
            <TrendingUp className="w-5 h-5 stroke-[2.5]" />
          </div>
          <h2 className="text-xl font-bold text-[#121214] dark:text-white tracking-tight">
            {step === 'otp' ? 'Verify Your Email' : 'Create FX Kenya Account'}
          </h2>
          <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] mt-1">
            {step === 'otp'
              ? `Code sent to ${pendingEmail}`
              : 'Free Demo Account with KSh 100,000 Virtual Funds'}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {step === 'otp' ? (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1.5">
                  6-Digit One-Time Password (OTP)
                </label>
                <div className="relative">
                  <KeyRound className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    disabled={isSubmitting}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="w-full pl-9 pr-3 py-2.5 text-center tracking-[0.4em] text-base font-bold bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-mono shadow-sm"
                  />
                </div>
                <p className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93] mt-1.5">
                  Enter the security code generated for your account. Expires in 5 minutes.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || otpCode.length !== 6}
                className="w-full py-3 px-4 bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2"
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
                className="w-full py-2 text-xs text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Registration Details</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1">
                  Full Legal Name
                </label>
                <div className="relative">
                  <User className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    disabled={isSubmitting}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full legal name"
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] shadow-sm transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1">
                    Phone (M-Pesa)
                  </label>
                  <div className="relative">
                    <Phone className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      disabled={isSubmitting}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07XXXXXXXX"
                      className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-mono shadow-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1">
                    Date of Birth
                  </label>
                  <div className="relative">
                    <Calendar className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                    <input
                      type="date"
                      required
                      value={dateOfBirth}
                      disabled={isSubmitting}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] shadow-sm transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    disabled={isSubmitting}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] shadow-sm transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300">
                    Referral Code (Optional)
                  </label>
                  {referralCode && (
                    <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      Invite Applied
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Users className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                  <input
                    type="text"
                    value={referralCode}
                    disabled={isSubmitting}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder="Enter referral code if invited"
                    className="w-full pl-9 pr-3 py-2.5 text-xs font-mono bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] shadow-sm transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300">
                    Password
                  </label>
                  {password && (
                    <span className="text-[10px] font-mono font-semibold text-[#6e6e73] dark:text-slate-300">
                      Strength: {strengthMeta.label}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    disabled={isSubmitting}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter strong password"
                    className="w-full pl-9 pr-9 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-mono shadow-sm transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {password && (
                  <div className="mt-2.5 space-y-1.5 p-3 bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl">
                    <div className="w-full h-1.5 bg-[#e5e5e8] dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${strengthMeta.color} ${strengthMeta.width}`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-[#6e6e73] dark:text-[#8e8e93] pt-0.5">
                      <span
                        className={`flex items-center gap-1 ${
                          passwordChecks.minLength ? 'text-emerald-600 dark:text-emerald-400' : ''
                        }`}
                      >
                        <Check className="w-3 h-3" /> Special (!@#$%^&amp;*)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    disabled={isSubmitting}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-9 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-mono shadow-sm transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-slate-200 transition-colors"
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
                  className="mt-0.5 w-3.5 h-3.5 rounded border-[#e5e5e8] dark:border-[#242428] text-[#f9572a] focus:ring-[#f9572a]"
                />
                <span className="text-[11px] leading-relaxed text-[#6e6e73] dark:text-[#8e8e93]">
                  I agree to the{' '}
                  <span className="text-[#121214] dark:text-slate-200 font-medium">
                    FX Kenya Terms &amp; Conditions
                  </span>{' '}
                  and{' '}
                  <span className="text-[#121214] dark:text-slate-200 font-medium">
                    Risk Disclosure
                  </span>
                  , and confirm I am at least 18 years old.
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting || !isStrongPassword || !agreeTerms}
                className="w-full py-3 px-4 bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>{isSubmitting ? 'Creating Account...' : 'Create Account & Verify'}</span>
              </button>

              {typeof onSwitchToLogin === 'function' && (
                <p className="text-center text-xs text-[#6e6e73] dark:text-[#8e8e93] pt-2">
                  Already have an FX Kenya account?{' '}
                  <button
                    type="button"
                    onClick={onSwitchToLogin}
                    className="font-semibold text-[#f9572a] hover:underline"
                  >
                    Log In
                  </button>
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
                      
