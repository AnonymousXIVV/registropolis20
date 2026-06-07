import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, MessageCircle, User, CheckCircle, Loader2, Mail, Phone, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { realAuthAPI } from '@/services/authService';
import { toast } from 'sonner';

type AuthMethod = 'phone' | 'email';
type PhoneStep = 'phone' | 'otp' | 'profile';
type EmailMode = 'login' | 'signup';

const COUNTRY_CODES = [
  { code: '+44', flag: '🇬🇧', name: 'UK' },
  { code: '+1', flag: '🇺🇸', name: 'US' },
  { code: '+234', flag: '🇳🇬', name: 'Nigeria' },
  { code: '+27', flag: '🇿🇦', name: 'South Africa' },
  { code: '+233', flag: '🇬🇭', name: 'Ghana' },
  { code: '+254', flag: '🇰🇪', name: 'Kenya' },
  { code: '+49', flag: '🇩🇪', name: 'Germany' },
  { code: '+33', flag: '🇫🇷', name: 'France' },
  { code: '+971', flag: '🇦🇪', name: 'UAE' },
  { code: '+91', flag: '🇮🇳', name: 'India' },
];

function finishSignIn(result: any, signIn: (u: any) => void, navigate: (p: string) => void) {
  localStorage.setItem('auth_token', result.token);
  localStorage.setItem('user', JSON.stringify(result.user));
  signIn(result.user);
  navigate('/dashboard');
}

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn } = useAuth();

  const [method, setMethod] = useState<AuthMethod>(
    searchParams.get('method') === 'email' ? 'email' : 'phone'
  );

  // Phone state
  const [phoneStep, setPhoneStep] = useState<PhoneStep>('phone');
  const [countryCode, setCountryCode] = useState('+44');
  const [localNumber, setLocalNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Email state
  const [emailMode, setEmailMode] = useState<EmailMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailName, setEmailName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const fullPhone = countryCode + localNumber.replace(/\D/g, '');

  // ── Phone handlers ──────────────────────────────────────────

  const handleSendOTP = async () => {
    if (!localNumber.trim()) return toast.error('Enter your phone number');
    setLoading(true);
    try {
      await realAuthAPI.requestOTP(fullPhone);
      setPhoneNumber(fullPhone);
      setPhoneStep('otp');
      toast.success('Code sent via WhatsApp!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to send code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const code = otp.join('');
    if (code.length !== 6) return toast.error('Enter the 6-digit code');
    setLoading(true);
    try {
      const result = await realAuthAPI.verifyOTP(phoneNumber, code);
      if (result.isNewUser) {
        setPhoneStep('profile');
      } else {
        finishSignIn(result, signIn, navigate);
      }
    } catch (err: any) {
      toast.error(err.message || 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async () => {
    if (!name.trim()) return toast.error('Enter your name');
    setLoading(true);
    try {
      const result = await realAuthAPI.completeProfile(phoneNumber, name);
      finishSignIn(result, signIn, navigate);
    } catch (err: any) {
      toast.error(err.message || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 5) document.getElementById(`otp-${index + 1}`)?.focus();
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  // ── Email handlers ──────────────────────────────────────────

  const handleEmailSubmit = async () => {
    if (!email.trim() || !password.trim()) return toast.error('Fill in all fields');
    if (emailMode === 'signup' && !emailName.trim()) return toast.error('Enter your name');
    setLoading(true);
    try {
      let result;
      if (emailMode === 'signup') {
        result = await realAuthAPI.emailSignup(email, password, emailName);
      } else {
        result = await realAuthAPI.emailLogin(email, password);
      }
      finishSignIn(result, signIn, navigate);
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const switchMethod = (m: AuthMethod) => {
    setMethod(m);
    setPhoneStep('phone');
    setOtp(['', '', '', '', '', '']);
  };

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex flex-col">
      {/* Nav */}
      <div className="flex items-center justify-between px-6 py-5">
        <span className="text-xl font-bold text-[#1a1f36] tracking-tight">
          BUZZER<span className="text-[#C9A96E]">•</span>
        </span>
        <button
          onClick={() => navigate('/')}
          className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          Back to home
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">

          {/* Method tabs — only show at top-level phone/email selection */}
          {(method === 'phone' && phoneStep === 'phone') || method === 'email' ? (
            <div className="flex gap-2 mb-6 p-1 bg-white rounded-xl border border-slate-100 shadow-sm">
              <button
                onClick={() => switchMethod('phone')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  method === 'phone'
                    ? 'bg-[#1a1f36] text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Phone size={15} /> WhatsApp
              </button>
              <button
                onClick={() => switchMethod('email')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  method === 'email'
                    ? 'bg-[#1a1f36] text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Mail size={15} /> Email
              </button>
            </div>
          ) : null}

          <AnimatePresence mode="wait">

            {/* ── Phone: enter number ── */}
            {method === 'phone' && phoneStep === 'phone' && (
              <motion.div key="phone-entry" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 bg-[#25D366] rounded-2xl flex items-center justify-center">
                    <MessageCircle size={20} className="text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-[#1a1f36]">Sign in with WhatsApp</h1>
                    <p className="text-sm text-slate-500">We'll send a 6-digit code via WhatsApp</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Country</label>
                    <select
                      value={countryCode}
                      onChange={e => setCountryCode(e.target.value)}
                      className="mt-1.5 w-full px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1a1f36]"
                    >
                      {COUNTRY_CODES.map(c => (
                        <option key={c.code} value={c.code}>{c.flag} {c.name} ({c.code})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone Number</label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="px-3 py-3 bg-slate-100 rounded-xl text-sm font-semibold text-slate-600 border border-slate-200 whitespace-nowrap">{countryCode}</span>
                      <input
                        type="tel"
                        value={localNumber}
                        onChange={e => setLocalNumber(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendOTP()}
                        placeholder="7911 123456"
                        className="flex-1 px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a1f36]"
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">Without leading 0 — e.g. 7911 123456</p>
                  </div>
                  <button
                    onClick={handleSendOTP}
                    disabled={loading || !localNumber.trim()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-[#1a1f36] text-white rounded-xl font-semibold text-sm transition-all hover:bg-[#252d4a] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? <Loader2 size={17} className="animate-spin" /> : <>Send WhatsApp Code <ArrowRight size={15} /></>}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Phone: OTP entry ── */}
            {method === 'phone' && phoneStep === 'otp' && (
              <motion.div key="phone-otp" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}>
                <button onClick={() => setPhoneStep('phone')} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
                  <ArrowLeft size={15} /> Back
                </button>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 bg-[#25D366] rounded-2xl flex items-center justify-center">
                    <MessageCircle size={20} className="text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-[#1a1f36]">Check WhatsApp</h1>
                    <p className="text-sm text-slate-500">Code sent to {phoneNumber}</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-5">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">6-Digit Code</label>
                    <div className="mt-3 flex gap-2 justify-between">
                      {otp.map((digit, i) => (
                        <input
                          key={i} id={`otp-${i}`} type="text" inputMode="numeric" maxLength={1} value={digit}
                          onChange={e => handleOtpChange(e.target.value, i)}
                          onKeyDown={e => handleOtpKeyDown(e, i)}
                          className="w-12 h-14 text-center text-xl font-bold rounded-xl border border-slate-200 bg-slate-50 text-[#1a1f36] focus:outline-none focus:ring-2 focus:ring-[#1a1f36] transition-all"
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={handleVerifyOTP}
                    disabled={loading || otp.join('').length !== 6}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-[#1a1f36] text-white rounded-xl font-semibold text-sm transition-all hover:bg-[#252d4a] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? <Loader2 size={17} className="animate-spin" /> : <>Verify Code <CheckCircle size={15} /></>}
                  </button>
                  <button onClick={handleSendOTP} disabled={loading} className="w-full text-sm text-slate-500 hover:text-slate-700 transition-colors">
                    Didn't get it? Resend code
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Phone: profile completion ── */}
            {method === 'phone' && phoneStep === 'profile' && (
              <motion.div key="phone-profile" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 bg-[#C9A96E] rounded-2xl flex items-center justify-center">
                    <User size={20} className="text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-[#1a1f36]">Your Profile</h1>
                    <p className="text-sm text-slate-500">Almost there — just your name</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
                    <input
                      type="text" value={name} onChange={e => setName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleCompleteProfile()}
                      placeholder="e.g. Jordan Smith"
                      className="mt-1.5 w-full px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a1f36]"
                      autoFocus
                    />
                  </div>
                  <button
                    onClick={handleCompleteProfile}
                    disabled={loading || !name.trim()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-[#1a1f36] text-white rounded-xl font-semibold text-sm transition-all hover:bg-[#252d4a] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? <Loader2 size={17} className="animate-spin" /> : <>Enter Buzzer <ArrowRight size={15} /></>}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Email auth ── */}
            {method === 'email' && (
              <motion.div key="email" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 bg-[#1a1f36] rounded-2xl flex items-center justify-center">
                    <Mail size={20} className="text-[#C9A96E]" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-[#1a1f36]">
                      {emailMode === 'login' ? 'Welcome back' : 'Create account'}
                    </h1>
                    <p className="text-sm text-slate-500">
                      {emailMode === 'login' ? 'Sign in with your email' : 'Sign up with your email'}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
                  {emailMode === 'signup' && (
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text" value={emailName} onChange={e => setEmailName(e.target.value)}
                        placeholder="Jordan Smith"
                        className="mt-1.5 w-full px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a1f36]"
                        autoFocus
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</label>
                    <input
                      type="email" value={email} onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a1f36]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Password</label>
                    <div className="mt-1.5 relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password} onChange={e => setPassword(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleEmailSubmit()}
                        placeholder={emailMode === 'signup' ? 'At least 6 characters' : '••••••••'}
                        className="w-full px-3 py-3 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a1f36]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(s => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleEmailSubmit}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-[#1a1f36] text-white rounded-xl font-semibold text-sm transition-all hover:bg-[#252d4a] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading
                      ? <Loader2 size={17} className="animate-spin" />
                      : emailMode === 'login'
                        ? <>Sign In <ArrowRight size={15} /></>
                        : <>Create Account <ArrowRight size={15} /></>
                    }
                  </button>

                  <div className="pt-1 text-center">
                    {emailMode === 'login' ? (
                      <p className="text-sm text-slate-500">
                        No account?{' '}
                        <button onClick={() => setEmailMode('signup')} className="text-[#1a1f36] font-semibold hover:underline">
                          Create one
                        </button>
                      </p>
                    ) : (
                      <p className="text-sm text-slate-500">
                        Already have one?{' '}
                        <button onClick={() => setEmailMode('login')} className="text-[#1a1f36] font-semibold hover:underline">
                          Sign in
                        </button>
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          <p className="mt-5 text-center text-xs text-slate-400">
            By continuing you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
