import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { auth, googleProvider } from '../../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { 
  X, 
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
  ArrowLeft
} from 'lucide-react';

export const AuthModal = ({
  isOpen,
  initialMode = 'login',
  defaultCountry = 'Kenya',
  onClose,
  onSuccess,
}) => {
  const { login, register, verifyOtp, updateProfile } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'otp'

  // Clean, unpopulated form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [country] = useState(defaultCountry);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP verification states
  const [otpCode, setOtpCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
    setInfoMsg('');
    setOtpCode('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  // Password strength rules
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
    if (!password) return { label: '', color: 'bg-slate-800', width: 'w-0' };
    if (strengthScore <= 2) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
    if (strengthScore === 3) return { label: 'Fair', color: 'bg-amber-500', width: 'w-2/4' };
    if (strengthScore === 4) return { label: 'Good', color: 'bg-cyan-400', width: 'w-3/4' };
    return { label: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
  };

  const strengthMeta = getStrengthMeta();

  // Format Kenyan phone number to E.164 (+254...) for Firebase Auth compatibility
  const formatKenyanPhone = (rawPhone) => {
    const cleaned = rawPhone.replace(/\s+/g, '');
    if (cleaned.startsWith('0')) {
      return `+254${cleaned.slice(1)}`;
    }
    if (cleaned.startsWith('254')) {
      return `+${cleaned}`;
    }
    return cleaned;
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setDateOfBirth('');
    setConfirmPassword('');
    setAgreeTerms(false);
    setOtpCode('');
    setPendingEmail('');
    setErrorMsg('');
    setInfoMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await login(email, password);
        setIsSubmitting(false);
        if (res.success) {
          resetForm();
          onSuccess();
          onClose();
        } else {
          setErrorMsg(res.message);
        }
      } else if (mode === 'register') {
        if (!isStrongPassword) {
          setErrorMsg('Please choose a stronger password meeting all security requirements.');
          setIsSubmitting(false);
          return;
        }
        if (password !== confirmPassword) {
          setErrorMsg('Passwords do not match.');
          setIsSubmitting(false);
          return;
        }
        if (!agreeTerms) {
          setErrorMsg('You must accept the FX Kenya Terms & Conditions and Risk Disclosure.');
          setIsSubmitting(false);
          return;
        }

        const formattedPhone = formatKenyanPhone(phone);

        const res = await register({
          fullName,
          email,
          phone: formattedPhone,
          country,
          dateOfBirth,
          password,
        });

        setIsSubmitting(false);

        if (res.success) {
          if (res.requiresOtp) {
            setPendingEmail(res.email || email);
            setInfoMsg(res.message || 'Enter the 6-digit verification code sent to your email.');
            setMode('otp');
          } else {
            resetForm();
            onSuccess();
            onClose();
          }
        } else {
          setErrorMsg(res.message);
        }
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
      setErrorMsg('Please enter the valid 6-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyOtp(pendingEmail, otpCode.trim());
      setIsSubmitting(false);

      if (res.success) {
        resetForm();
        onSuccess();
        onClose();
      } else {
        setErrorMsg(res.message || 'Invalid verification code.');
      }
    } catch {
      setIsSubmitting(false);
      setErrorMsg('Verification failed. Please check your connection and try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#101726] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-100 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0d1320] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <TrendingUp className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {mode === 'otp'
                  ? 'Verify Your Email'
                  : mode === 'login'
                  ? 'Sign In to FX Kenya'
                  : 'Create FX Kenya Account'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {mode === 'otp'
                  ? `Code sent to ${pendingEmail}`
                  : mode === 'login'
                  ? 'Access your KSh multi-market trading account'
                  : 'Free Demo Account with KSh 1,000,000 Virtual Funds'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {mode === 'otp' ? (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  6-Digit One-Time Password (OTP)
                </label>
                <div className="relative">
                  <KeyRound className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="w-full pl-9 pr-3 py-2.5 text-center tracking-[0.4em] text-base font-bold bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Enter the 6-digit security code generated for your account. Expires in 5 minutes.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || otpCode.length !== 6}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSubmitting ? 'Verifying OTP...' : 'Verify & Activate Account'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="w-full py-2 text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Registration Details</span>
              </button>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                  <>
                    {/* Full name */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Full Legal Name
                      </label>
                      <div className="relative">
                        <User className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Enter your full legal name"
                          className="w-full pl-9 pr-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* Phone & Date of Birth */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Phone (M-Pesa)
                        </label>
                        <div className="relative">
                          <Phone className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="07XXXXXXXX"
                            className="w-full pl-9 pr-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Date of Birth
                        </label>
                        <div className="relative">
                          <Calendar className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
                          <input
                            type="date"
                            required
                            value={dateOfBirth}
                            onChange={(e) => setDateOfBirth(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-300">
                      Password
                    </label>
                    {mode === 'register' && password && (
                      <span className="text-[10px] font-mono font-semibold text-slate-300">
                        Strength: {strengthMeta.label}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-9 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Strong Password Meter & Checklist */}
                  {mode === 'register' && (
                    <div className="mt-2 space-y-1.5">
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${strengthMeta.color} ${strengthMeta.width}`}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-400 pt-0.5">
                        <span className={`flex items-center gap-1 ${passwordChecks.minLength ? 'text-emerald-400' : ''}`}>
                          <Check className="w-3 h-3" /> 8+ characters
                        </span>
                        <span className={`flex items-center gap-1 ${passwordChecks.hasUpper ? 'text-emerald-400' : ''}`}>
                          <Check className="w-3 h-3" /> Uppercase (A-Z)
                        </span>
                        <span className={`flex items-center gap-1 ${passwordChecks.hasLower ? 'text-emerald-400' : ''}`}>
                          <Check className="w-3 h-3" /> Lowercase (a-z)
                        </span>
                        <span className={`flex items-center gap-1 ${passwordChecks.hasNumber ? 'text-emerald-400' : ''}`}>
                          <Check className="w-3 h-3" /> Number (0-9)
                        </span>
                        <span className={`flex items-center gap-1 col-span-2 ${passwordChecks.hasSpecial ? 'text-emerald-400' : ''}`}>
                          <Check className="w-3 h-3" /> Special symbol (!@#$%^&*)
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                {mode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute inset-y-0 left-0 pl-3 my-auto w-4 h-4 text-slate-500 pointer-events-none" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full pl-9 pr-9 py-2 text-xs bg-[#090d15] border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'register' && (
                  <label className="flex items-start gap-2 pt-1 text-xs text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-0.5 rounded border-slate-700 text-blue-600 focus:ring-0"
                    />
                    <span>
                      I confirm that I am at least 18 years old, and accept the FX Kenya{' '}
                      <span className="text-blue-400 hover:underline">Terms of Service</span> and{' '}
                      <span className="text-blue-400 hover:underline">Risk Disclosure</span>.
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? 'Verifying...'
                      : mode === 'login'
                      ? 'Sign In to Account'
                      : 'Continue to Email Verification'}
                  </span>
                </button>
              </form>

              {/* Social Google Login with Firestore Cloud Sync */}
              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800"></div>
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-wider">
                  <span className="bg-[#101726] px-2 text-slate-500">Or continue with</span>
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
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
                      onClose();
                    }
                  } catch (err) {
                    setIsSubmitting(false);
                    setErrorMsg(err.message || 'Google Sign-In was cancelled.');
                  }
                }}
                disabled={isSubmitting}
                className="w-full py-2 px-4 bg-[#141b2d] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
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
                <span>Continue with Google</span>
              </button>

              {/* Mode switch */}
              <div className="pt-2 text-center text-xs text-slate-400 border-t border-slate-800">
                {mode === 'login' ? (
                  <p>
                    Don't have an account yet?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('register');
                        setErrorMsg('');
                      }}
                      className="text-blue-400 font-semibold hover:underline"
                    >
                      Create one in 30 seconds
                    </button>
                  </p>
                ) : (
                  <p>
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setErrorMsg('');
                      }}
                      className="text-blue-400 font-semibold hover:underline"
                    >
                      Sign In here
                    </button>
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};