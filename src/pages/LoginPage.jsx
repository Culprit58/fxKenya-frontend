import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { 
  TrendingUp, 
  Lock, 
  Mail, 
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft
} from 'lucide-react';

export const LoginPage = ({ onSwitchToRegister, onSuccess }) => {
  const { login, verifyLoginOtp, updateProfile } = useAuth();
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [otpCode, setOtpCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);

    try {
      const res = await login(email, password);
      setIsSubmitting(false);

      if (res.success) {
        if (res.requiresOtp) {
          setPendingEmail(res.email || email);
          setInfoMsg(res.message || 'Enter the 6-digit verification code sent to your email/console.');
          setStep('otp');
        } else {
          onSuccess();
        }
      } else {
        setErrorMsg(res.message || 'Invalid email or password.');
      }
    } catch {
      setIsSubmitting(false);
      setErrorMsg('An unexpected error occurred. Please try again.');
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (otpCode.trim().length !== 6) {
      setErrorMsg('Please enter a valid 6-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyLoginOtp(pendingEmail, otpCode.trim());
      setIsSubmitting(false);

      if (res.success) {
        onSuccess();
      } else {
        setErrorMsg(res.message || 'Invalid verification code.');
      }
    } catch {
      setIsSubmitting(false);
      setErrorMsg('Verification failed. Please check your connection and try again.');
    }
  };

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        updateProfile({
          fullName: cred.user.displayName || '',
          email: cred.user.email || '',
          avatarUrl: cred.user.photoURL || '',
        });
        setIsSubmitting(false);
        onSuccess();
      }
    } catch (err) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'Google Sign-In was cancelled.');
    }
  };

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
            {step === 'otp' ? `Code sent to ${pendingEmail}` : 'Access your KSh multi-market trading account'}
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
                disabled={isSubmitting || otpCode.length !== 6}
                className="w-full py-3 px-4 bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSubmitting ? 'Verifying OTP...' : 'Verify & Sign In'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setOtpCode('');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="w-full py-2 text-xs text-[#6e6e73] dark:text-slate-400 hover:text-[#121214] dark:hover:text-white flex items-center justify-center gap-1.5 transition-colors"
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

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 bg-[#f9572a] hover:bg-[#e0461b] disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-[#f9572a]/25 transition-all flex items-center justify-center gap-2 mt-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSubmitting ? 'Authenticating...' : 'Continue to OTP Verification'}</span>
              </button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#e5e5e8] dark:border-[#242428]"></div>
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-wider">
                  <span className="bg-white dark:bg-[#141416] px-2 text-[#6e6e73] dark:text-[#8e8e93]">Or continue with</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isSubmitting}
                className="w-full py-3 px-4 bg-[#f6f6f7] dark:bg-[#1c1c1f] hover:bg-[#e5e5e8] dark:hover:bg-[#242428] border border-[#e5e5e8] dark:border-[#242428] text-[#121214] dark:text-slate-200 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.27 21.36 7.34 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.94 0 12s.46 3.84 1.26 5.42l4.02-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.27 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="pt-3 text-center text-xs text-[#6e6e73] dark:text-[#8e8e93] border-t border-[#e5e5e8] dark:border-[#242428]">
                <p>
                  Don't have an account yet?{' '}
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