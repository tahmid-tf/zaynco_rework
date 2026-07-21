import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Lock, Mail, ArrowRight, Eye, EyeOff, Zap } from 'lucide-react';

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // 2FA state
  const [requires2FA, setRequires2FA] = useState(false);
  const [tfaMethod, setTfaMethod] = useState<'email' | 'totp'>('email');
  const [tfaTempToken, setTfaTempToken] = useState('');
  const [code, setCode] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/bossman/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as {
        error?: string;
        token: string;
        requires2FA?: boolean;
        tfaMethod?: 'email' | 'totp';
        tfaTempToken?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.requires2FA) {
        setRequires2FA(true);
        setTfaMethod(data.tfaMethod || 'email');
        setTfaTempToken(data.tfaTempToken || '');
        return;
      }

      localStorage.setItem('bossman_token', data.token);
      navigate('/bossman');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/bossman/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, tfaTempToken }),
      });

      const data = (await res.json()) as { error?: string; token: string };

      if (!res.ok) {
        throw new Error(data.error || 'Invalid 2FA code');
      }

      localStorage.setItem('bossman_token', data.token);
      navigate('/bossman');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: '#0A0D14' }}
    >
      {/* Background glow orbs */}
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(39,118,234,0.07) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(0,232,255,0.04) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
              boxShadow: '0 0 40px rgba(39,118,234,0.35)',
            }}
          >
            <Zap size={26} className="text-white" />
          </div>
          <h1
            className="text-2xl font-bold text-white mb-1"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            Bossman CMS
          </h1>
          <p className="text-sm" style={{ color: '#4A5568' }}>
            Sign in to your admin panel
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-7 relative overflow-hidden"
          style={{ background: '#0D1117', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          {/* Subtle top gradient line */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(39,118,234,0.6), transparent)',
            }}
          />

          {error && (
            <div
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl mb-5 text-sm"
              style={{
                background: 'rgba(244,63,94,0.1)',
                border: '1px solid rgba(244,63,94,0.25)',
                color: '#F43F5E',
              }}
            >
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center text-[0.65rem] font-bold"
                style={{ background: 'rgba(244,63,94,0.2)' }}
              >
                !
              </span>
              {error}
            </div>
          )}

          {requires2FA ? (
            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div>
                <label
                  htmlFor="tfa-code"
                  className="block text-xs font-medium mb-2"
                  style={{ color: '#8B97B0' }}
                >
                  Two-Factor Authentication Code
                </label>
                <p className="text-xs mb-4" style={{ color: '#6A758B', lineHeight: '1.4' }}>
                  {tfaMethod === 'totp'
                    ? 'Enter the 6-digit code from Google Authenticator.'
                    : `A verification code has been sent to your email: ${email}`}
                </p>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Lock size={15} style={{ color: '#4A5568' }} />
                  </div>
                  <input
                    id="tfa-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-center font-mono tracking-widest text-white placeholder-[#2A3348] focus:outline-none transition-all duration-200"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = 'rgba(39,118,234,0.5)')}
                    onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                    required
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={loading || code.length !== 6}
                  className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl font-semibold text-sm text-white transition-all duration-300 hover:gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                    boxShadow: loading ? 'none' : '0 0 24px rgba(39,118,234,0.3)',
                  }}
                >
                  {loading ? 'Verifying...' : 'Verify Code'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRequires2FA(false);
                    setCode('');
                    setError('');
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold hover:bg-white/5 transition-all text-center"
                  style={{ color: '#8B97B0' }}
                >
                  Back to Login
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium mb-2"
                  style={{ color: '#8B97B0' }}
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Mail size={15} style={{ color: '#4A5568' }} />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@zaynco.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-[#2A3348] focus:outline-none transition-all duration-200"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = 'rgba(39,118,234,0.5)')}
                    onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium mb-2"
                  style={{ color: '#8B97B0' }}
                >
                  Password
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Lock size={15} style={{ color: '#4A5568' }} />
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-11 py-3 rounded-xl text-sm text-white placeholder-[#2A3348] focus:outline-none transition-all duration-200"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = 'rgba(39,118,234,0.5)')}
                    onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors hover:text-white"
                    style={{ color: '#4A5568' }}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl font-semibold text-sm text-white transition-all duration-300 hover:gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)',
                    boxShadow: loading ? 'none' : '0 0 24px rgba(39,118,234,0.3)',
                  }}
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      Sign in to Dashboard
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-[0.7rem] mt-6" style={{ color: '#2A3348' }}>
          Zaynco Bossman CMS · Secure Admin Access
        </p>
      </div>
    </div>
  );
}
