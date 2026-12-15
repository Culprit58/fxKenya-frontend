import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { PhoneVerificationCard } from '../components/auth/PhoneVerificationCard';
import {
  Lock,
  Mail,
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

const TRUSTED_DEVICES_STORAGE_KEY = 'fxke_trusted_devices_v1';
const REMEMBER_ME_PREF_KEY = 'fxke_remember_me_pref';

function normalizeEmail(raw = '') {
  return String(raw).trim().toLowerCase();
}

function getTrustedDevicesMap() {
  try {
    const raw = localStorage.getItem(TRUSTED_DEVICES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function isDeviceTrustedForEmail(rawEmail) {
  const normalized = normalizeEmail(rawEmail);
  if (!normalized) return false;
  const map = getTrustedDevicesMap();
  return Boolean(map[normalized]?.trusted);
}

function setDeviceTrustedForEmail(rawEmail, trusted) {
  const normalized = normalizeEmail(rawEmail);
  if (!normalized) return;
  try {
    const map = getTrustedDevicesMap();
    if (trusted) {
      map[normalized] = {
        trusted: true,
        updatedAt: Date.now(),
      };
    } else {
      delete map[normalized];
    }
    localStorage.setItem(TRUSTED_DEVICES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function hasVerifiedPhone(payload = {}, firebaseUser = null) {
  const userObj = payload?.user || payload?.data?.user || {};
  if (
    payload?.phoneVerified === true ||
    payload?.phone_verified === true ||
    userObj?.phoneVerified === true ||
    userObj?.phone_verified === true ||
    userObj?.isPhoneVerified === true
  ) {
    return true;
  }
  if (
    payload?.requiresPhoneVerification === true ||
    payload?.phoneVerified === false ||
    payload?.phone_verified === false ||
    userObj?.phoneVerified === false ||
    userObj?.phone_verified === false
  ) {
    return false;
  }
  // If no explicit unverified flag is returned, require KSh 21 phone verification unless already marked verified
  return Boolean(firebaseUser?.phoneNumber && firebaseUser?.metadata?.creationTime && false);
}

export const LoginPage = ({ onSwitchToRegister, onSuccess }) => {
  const { login, verifyLoginOtp, updateProfile } = useAuth();
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp' | 'phone_verify' | 'verified'

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneForVerify, setPhoneForVerify] = useState('');
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_ME_PREF_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [otpCode, setOtpCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(REMEMBER_ME_PREF_KEY, String(rememberMe));
    } catch {
      // Ignore storage errors
    }
  }, [rememberMe]);

  const extractPhoneFromResponse = (res = {}) => {
    const userObj = res?.user || res?.data?.user || {};
    return (
      res?.phone ||
      res?.phoneNumber ||
      userObj?.phone ||
      userObj?.phone_number ||
      userObj?.phoneNumber ||
      ''
    );
  };

  const completeSignIn = (targetEmail, authResult = {}, firebaseUser = null) => {
    const resolvedEmail = targetEmail || pendingEmail || email;
    if (resolvedEmail) {
      setDeviceTrustedForEmail(resolvedEmail, rememberMe);
    }

    const extractedPhone = extractPhoneFromResponse(authResult) || firebaseUser?.phoneNumber || '';
    if (extractedPhone) {
      setPhoneForVerify(extractedPhone);
    }

    const phoneAlreadyVerified = hasVerifiedPhone(authResult, firebaseUser);
    setIsSubmitting(false);

    if (!phoneAlreadyVerified) {
      setIsPhoneVerified(false);
      setErrorMsg('');
      setInfoMsg(
        'Complete the KSh 21 phone verification step below to unlock your account and dashboard.'
      );
      setStep('phone_verify');
      return;
    }

    setIsPhoneVerified(true);
    setStep('verified');
    if (typeof onSuccess === 'function') {
      onSuccess();
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || step === 'verified') return;
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);

    const normalized = normalizeEmail(email);
    const skipOtpOnTrustedDevice = rememberMe && isDeviceTrustedForEmail(normalized);

    try {
      const res = await login(normalized, password, {
        rememberMe,
        skipOtp: skipOtpOnTrustedDevice,
      });

      if (res?.success) {
        const extractedPhone = extractPhoneFromResponse(res);
        if (extractedPhone) {
          setPhoneForVerify(extractedPhone);
        }

        if (res.requiresOtp && !skipOtpOnTrustedDevice) {
          setPendingEmail(res.email || normalized);
          setInfoMsg(
            res.message || 'Enter the 6-digit verification code sent to your email.'
          );
          setStep('otp');
          setIsSubmitting(false);
        } else {
          completeSignIn(res.email || normalized, res);
        }
      } else {
        setIsSubmitting(false);
        setErrorMsg(res?.message || 'Invalid email or password.');
      }
    } catch {
      setIsSubmitting(false);
      setErrorMsg('An unexpected error occurred. Please try again.');
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || step === 'verified') return;

    setErrorMsg('');
    setInfoMsg('');

    const cleanOtp = otpCode.trim();
    if (cleanOtp.length !== 6) {
      setErrorMsg('Please enter a valid 6-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyLoginOtp(pendingEmail || normalizeEmail(email), cleanOtp, {
        rememberMe,
      });

      if (res?.success) {
        completeSignIn(pendingEmail || email, res);
      } else {
        setIsSubmitting(false);
        setErrorMsg(res?.message || 'Invalid verification code.');
      }
    } catch {
      setIsSubmitting(false);
      setErrorMsg('Verification failed. Please check your connection and try again.');
    }
  };

  const handleGoogleLogin = async () => {
    if (isSubmitting || step === 'verified') return;
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        const googleEmail = cred.user.email || '';
        updateProfile({
          fullName: cred.user.displayName || '',
          email: googleEmail,
          avatarUrl: cred.user.photoURL || '',
        });
        completeSignIn(googleEmail, {}, cred.user);
      } else {
        setIsSubmitting(false);
      }
    } catch (err) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'Google Sign-In was cancelled.');
    }
  };

  if (step === 'phone_verify') {
    return (
      <div className="min-h-[82vh] flex flex-col items-center justify-center px-4 py-12 gap-4 bg-[#F4F6FA] dark:bg-[#060911] transition-colors duration-200">
        <div className="w-full max-w-md flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/90 dark:bg-[#0D1322]/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 shadow-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
            <Building2 className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
            AfriLugha Contributor Registry
          </span>
          <span className="text-emerald-700 dark:text-emerald-400">Step 2 of 2</span>
        </div>

        {errorMsg && (
          <div className="w-full max-w-md flex items-center gap-2.5 px-4 py-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-800 dark:text-rose-200 text-xs font-medium shadow-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="w-full max-w-md flex items-center gap-2.5 px-4 py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-800 dark:text-emerald-200 text-xs font-medium shadow-xs">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{infoMsg}</span>
          </div>
        )}

        <PhoneVerificationCard
          initialPhone={phoneForVerify}
          verificationFee={21}
          onVerifiedSuccess={() => {
            setErrorMsg('');
            setIsPhoneVerified(true);
            setStep('verified');
            setTimeout(() => {
              if (typeof onSuccess === 'function') {
                onSuccess();
              }
            }, 1200);
          }}
        />

        <div className="w-full max-w-md flex items-center justify-between pt-1 px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
            <span>KSh 100 training fee is required</span>
          </span>

          <button
            type="button"
            onClick={() => {
              if (!isPhoneVerified) {
                setErrorMsg('Please complete the KSh 100 training fee first to continue.');
                return;
              }
              if (typeof onSuccess === 'function') {
                onSuccess();
              }
            }}
            className="font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Use Another Account</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] w-full flex items-center justify-center px-4 py-12 bg-[#F4F6FA] dark:bg-[#060911] transition-colors duration-200">
      <div className="w-full max-w-md bg-white/95 dark:bg-[#0D1322]/90 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 rounded-2xl shadow-[0_20px_50px_rgba(2,6,23,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
        {/* Top Institutional Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-[#FACC15] to-emerald-500" />

        {/* Institutional Header */}
        <div className="px-6 pt-6 pb-5 border-b border-slate-200/80 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#090E1A]/80">
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-amber-600 dark:text-[#FACC15]" />
              AfriLugha Portal
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3 h-3" />
              Encrypted Session
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-white tracking-tight">
            {step === 'otp' ? 'Two-Factor Verification' : 'Contributor Sign In'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            {step === 'otp'
              ? `Enter the 6-digit security code sent to ${pendingEmail}`
              : 'Sign in to access your AI annotation training, cohort modules, and workspace.'}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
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
                    disabled={isSubmitting || step === 'verified'}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full pl-10 pr-3.5 py-2.5 text-center tracking-[0.42em] text-base font-bold bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] font-mono transition-all"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                  Security code expires in 5 minutes. Do not share this code.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || step === 'verified' || otpCode.length !== 6}
                className="w-full py-3 px-4 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting || step === 'verified' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>
                  {step === 'verified'
                    ? 'Verified — Redirecting...'
                    : isSubmitting
                    ? 'Verifying OTP...'
                    : 'Verify & Sign In'}
                </span>
              </button>

              <button
                type="button"
                disabled={isSubmitting || step === 'verified'}
                onClick={() => {
                  setStep('credentials');
                  setOtpCode('');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="w-full py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login Credentials</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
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
                    disabled={isSubmitting || step === 'verified'}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="youremail@gmail.com"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-slate-50 dark:bg-[#121A2E] border border-slate-300/90 dark:border-slate-700/90 rounded-xl text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 focus:border-[#FACC15] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute inset-y-0 left-0 pl-3.5 my-auto w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    disabled={isSubmitting || step === 'verified'}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
              </div>

              {/* Remember Me on This Device */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    disabled={isSubmitting || step === 'verified'}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setRememberMe(checked);
                      if (!checked && email) {
                        setDeviceTrustedForEmail(email, false);
                      }
                    }}
                    className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-700 text-amber-500 focus:ring-[#FACC15] bg-slate-50 dark:bg-[#121A2E] accent-[#FACC15]"
                  />
                  <span>Trust this device</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || step === 'verified'}
                className="w-full py-3 px-4 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                {isSubmitting || step === 'verified' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>
                  {step === 'verified'
                    ? 'Signed In — Redirecting...'
                    : isSubmitting
                    ? 'Authenticating...'
                    : rememberMe && isDeviceTrustedForEmail(email)
                    ? 'Sign In'
                    : 'Sign In'}
                </span>
              </button>

              <div className="pt-4 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800/90">
                <p>
                  New to AfriLugha?{' '}
                  <button
                    type="button"
                    onClick={onSwitchToRegister}
                    className="text-amber-700 dark:text-[#FACC15] font-bold hover:underline cursor-pointer"
                  >
                    Register for training
                  </button>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};