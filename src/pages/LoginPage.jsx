import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { PhoneVerificationCard } from '../components/auth/PhoneVerificationCard';
import {
  TrendingUp,
  Lock,
  Mail,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
  Loader2,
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
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-10 gap-3 transition-colors duration-200">
        {errorMsg && (
          <div className="w-full max-w-md flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="w-full max-w-md flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs">
            <ShieldCheck className="w-4 h-4 shrink-0" />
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

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6e6e73] dark:text-[#8e8e93]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#f9572a]" />
          <span>KSh 21 phone verification is required before entering the Dashboard</span>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!isPhoneVerified) {
              setErrorMsg('Please complete the KSh 21 phone verification first to continue.');
              return;
            }
            if (typeof onSuccess === 'function') {
              onSuccess();
            }
          }}
          className="text-xs text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Use Another Account</span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 transition-colors duration-200">
      <div className="w-full max-w-md bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl shadow-2xl overflow-hidden text-[#121214] dark:text-slate-100 flex flex-col">
        {/* Header */}
        <div className="px-6 py-6 border-b border-[#e5e5e8] dark:border-[#242428] bg-[#f6f6f7] dark:bg-[#0b0b0c] text-center">
          <div className="inline-flex w-10 h-10 rounded-xl bg-[#f9572a] items-center justify-center text-white shadow-lg shadow-[#f9572a]/25 mb-3">
            <TrendingUp className="w-5 h-5 stroke-[2.5]" />
          </div>
          <h2 className="text-xl font-bold text-[#121214] dark:text-white tracking-tight">
            {step === 'otp' ? 'Two-Factor Authentication' : 'Sign In to FX Kenya'}
          </h2>
          <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] mt-1">
            {step === 'otp'
              ? `Code sent to ${pendingEmail}`
              : 'Access your KSh multi-market trading account'}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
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
                    disabled={isSubmitting || step === 'verified'}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="w-full pl-9 pr-3 py-2.5 text-center tracking-[0.4em] text-base font-bold bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-mono shadow-sm"
                  />
                </div>
                <p className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93] mt-1.5">
                  Enter the security code generated for your login. Expires in 5 minutes.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || step === 'verified' || otpCode.length !== 6}
                className="w-full py-3 px-4 bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2"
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
                className="w-full py-2 text-xs text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login Credentials</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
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
                    disabled={isSubmitting || step === 'verified'}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] shadow-sm transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121214] dark:text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    disabled={isSubmitting || step === 'verified'}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-9 py-2.5 text-xs bg-[#f6f6f7] dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl text-[#121214] dark:text-white placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#f9572a] font-mono shadow-sm transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me on This Device */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-[#6e6e73] dark:text-slate-300">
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
                    className="w-3.5 h-3.5 rounded border-[#e5e5e8] dark:border-[#242428] text-[#f9572a] focus:ring-[#f9572a] bg-[#f6f6f7] dark:bg-[#1c1c1f]"
                  />
                  <span>Remember me on this device (skip OTP next time)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || step === 'verified'}
                className="w-full py-3 px-4 bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2 mt-2"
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
                    ? 'Sign In (Trusted Device)'
                    : 'Continue to OTP Verification'}
                </span>
              </button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#e5e5e8] dark:border-[#242428]"></div>
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-wider">
                  <span className="bg-white dark:bg-[#141416] px-2 text-[#6e6e73] dark:text-[#8e8e93]">
                    Or continue with
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isSubmitting || step === 'verified'}
                className="w-full py-3 px-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] hover:bg-[#e5e5e8] dark:hover:bg-[#242428] border border-[#e5e5e8] dark:border-[#242428] text-[#121214] dark:text-slate-200 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.27 21.36 7.34 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.94 0 12s.46 3.84 1.26 5.42l4.02-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.27 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                )}
                <span>{isSubmitting ? 'Connecting to Google...' : 'Continue with Google'}</span>
              </button>

              <div className="pt-3 text-center text-xs text-[#6e6e73] dark:text-[#8e8e93] border-t border-[#e5e5e8] dark:border-[#242428]">
                <p>
                  Don&apos;t have an account yet?{' '}
                  <button
                    type="button"
                    onClick={onSwitchToRegister}
                    className="text-[#f9572a] font-semibold hover:underline"
                  >
                    Create one in 30 seconds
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
