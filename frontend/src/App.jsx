// ============================================================
// FILE: App.jsx  — PhishGuard AI with Login Gate
// Stack: React.js + Tailwind CSS
// Role: Client Application
// Flow: Login → PhishGuard Dashboard → Express API → AI Check → Result
// ============================================================

import { useState } from 'react';

// --- Icons as simple SVG components (no extra library needed) ---
const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={2}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" strokeLinecap="round" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2.5}>
    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const WarnIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeLinejoin="round" />
    <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);
const DangerIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeLinecap="round" />
  </svg>
);
const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth={2}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="16 17 21 12 16 7" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="21" y1="12" x2="9" y2="12" strokeLinecap="round" />
  </svg>
);
const EyeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth={2}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const EyeOffIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth={2}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" strokeLinecap="round" />
    <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
  </svg>
);

// --- Sample URLs for quick testing ---
const SAMPLES = [
  { emoji: '✅', label: 'Safe Site', url: 'https://google.com', color: 'text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/10' },
  { emoji: '⚠️', label: 'Suspicious', url: 'http://secure-login-update.com', color: 'text-amber-400 border-amber-500/40 hover:bg-amber-500/10' },
  { emoji: '🚨', label: 'Phishing', url: 'http://verify-your-account@banking.evil.xyz', color: 'text-red-400 border-red-500/40 hover:bg-red-500/10' },
];

// ============================================================
// LOGIN PAGE COMPONENT
// ============================================================
function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [shake, setShake] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    if (!username.trim() || !password) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        onLoginSuccess(username.trim());
      } else {
        setError(data.error || 'Invalid credentials. Please try again.');
        setShake(true);
        setTimeout(() => setShake(false), 600);
      }
    } catch {
      setError('Cannot reach the backend server. Make sure it is running.');
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen text-white overflow-hidden flex items-center justify-center" style={{ background: '#060818' }}>
      {/* Glowing background blobs */}
      <div className="bg-glow" />

      {/* Decorative floating rings */}
      <div className="login-ring login-ring-1" />
      <div className="login-ring login-ring-2" />

      <div className="relative z-10 w-full max-w-sm px-4">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl mb-4 relative"
            style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.3))', border: '1px solid rgba(99,102,241,0.4)' }}>
            <span className="text-indigo-400">
              <ShieldIcon />
            </span>
            <span className="absolute inset-0 rounded-3xl" style={{ boxShadow: '0 0 32px rgba(99,102,241,0.4)' }} />
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent tracking-tight mb-1">
            PhishGuard AI
          </h1>
          <p className="text-slate-500 text-sm">Sign in to your account to continue</p>
        </div>

        {/* Login Card */}
        <div
          className={`glass rounded-3xl p-7 ${shake ? 'login-shake' : ''}`}
          style={{ boxShadow: error ? '0 0 0 1px rgba(239,68,68,0.3), 0 24px 64px rgba(0,0,0,0.5)' : '0 24px 64px rgba(0,0,0,0.5)' }}
        >
          <form onSubmit={handleLogin} className="flex flex-col gap-4">

            {/* Username field */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                  <UserIcon />
                </span>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  className="input-glow w-full bg-white/5 border border-white/10 text-white placeholder-slate-600 pl-11 pr-4 py-3 rounded-xl focus:outline-none focus:border-indigo-500/60 transition-all text-sm"
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                  <LockIcon />
                </span>
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className="input-glow w-full bg-white/5 border border-white/10 text-white placeholder-slate-600 pl-11 pr-11 py-3 rounded-xl focus:outline-none focus:border-indigo-500/60 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-4 py-3 rounded-xl fade-in flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            {/* Submit button */}
            <button
              id="login-submit"
              type="submit"
              disabled={loading || !username.trim() || !password}
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed mt-1 flex items-center justify-center gap-2"
              style={{
                background: (loading || !username.trim() || !password)
                  ? 'rgba(99,102,241,0.3)'
                  : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                boxShadow: (loading || !username.trim() || !password)
                  ? 'none'
                  : '0 0 28px rgba(99,102,241,0.45)',
              }}
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                    <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </>
              ) : (
                <>
                  <span className="text-indigo-200"><LockIcon /></span>
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Hint */}
          <p className="text-center text-slate-700 text-xs mt-5">
            Demo credentials: <span className="text-slate-500">web</span> / <span className="text-slate-500">web123</span>
          </p>
        </div>

        <p className="text-center text-slate-700 text-xs mt-6">
          AI-Powered Phishing Detection · Secured
        </p>
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP COMPONENT (Dashboard — shown after login)
// ============================================================
function Dashboard({ username, onLogout }) {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  // --- Send URL to backend for phishing check ---
  async function checkUrl(e) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setResult(data);
      // Keep last 4 scans in history
      setHistory(prev => [{ url: url.trim(), label: data.label }, ...prev].slice(0, 4));
    } catch {
      setError('Cannot reach backend. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  }

  // --- Styling helpers based on result label ---
  const STYLES = {
    SAFE: { gradient: 'from-emerald-500/20 to-transparent', border: 'border-emerald-500/40', icon: <CheckIcon />, iconBg: 'bg-emerald-500/20 text-emerald-400', bar: 'from-emerald-500 to-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300', title: 'text-emerald-400', dot: 'bg-emerald-400' },
    SUSPICIOUS: { gradient: 'from-amber-500/20 to-transparent', border: 'border-amber-500/40', icon: <WarnIcon />, iconBg: 'bg-amber-500/20 text-amber-400', bar: 'from-amber-500 to-yellow-400', badge: 'bg-amber-500/20 text-amber-300', title: 'text-amber-400', dot: 'bg-amber-400' },
    PHISHING: { gradient: 'from-red-500/20 to-transparent', border: 'border-red-500/40', icon: <DangerIcon />, iconBg: 'bg-red-500/20 text-red-400', bar: 'from-red-500 to-rose-400', badge: 'bg-red-500/20 text-red-300', title: 'text-red-400', dot: 'bg-red-400' },
  };
  const s = result ? STYLES[result.label] : null;

  const historyDot = { SAFE: 'bg-emerald-400', SUSPICIOUS: 'bg-amber-400', PHISHING: 'bg-red-400' };

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden" style={{ background: '#060818' }}>

      {/* Glowing background blobs */}
      <div className="bg-glow" />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-12">

        {/* ── HEADER ─────────────────────────────────────── */}
        <div className="text-center mb-10">
          {/* Status pill + logout */}
          <div className="flex items-center justify-between mb-6">
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
              System Online &nbsp;·&nbsp; API Ready
            </div>

            {/* Logged in user + logout */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                <span className="text-slate-400 font-medium">{username}</span>
              </span>
              <button
                id="logout-btn"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 glass rounded-full px-3 py-1.5 text-xs text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-all duration-200"
                title="Sign out"
              >
                <LogoutIcon /> Logout
              </button>
            </div>
          </div>

          {/* Logo + Title */}
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <ShieldIcon />
            </div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">
              PhishGuard AI
            </h1>
          </div>
          <p className="text-slate-400 text-sm">
            Paste any website URL to instantly detect phishing threats using AI heuristics.
          </p>
        </div>

        {/* ── MAIN CARD ──────────────────────────────────── */}
        <div className="glass rounded-3xl p-6 md:p-8 mb-6">

          {/* Quick Test Buttons */}
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Quick Test</p>
          <div className="grid grid-cols-3 gap-2 mb-6">
            {SAMPLES.map(s => (
              <button
                key={s.url}
                onClick={() => setUrl(s.url)}
                className={`text-xs font-medium border rounded-xl px-3 py-2.5 transition-all duration-200 ${s.color}`}
              >
                <span className="block text-base mb-0.5">{s.emoji}</span>
                {s.label}
              </button>
            ))}
          </div>

          {/* URL Input Form */}
          <form onSubmit={checkUrl} className="flex flex-col gap-3">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                <SearchIcon />
              </div>
              <input
                id="url-input"
                type="text"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="input-glow w-full bg-white/5 border border-white/10 text-white placeholder-slate-600 pl-11 pr-4 py-3.5 rounded-xl focus:outline-none focus:border-indigo-500/60 transition-all text-sm"
              />
            </div>
            <button
              id="analyze-btn"
              type="submit"
              disabled={loading || !url.trim()}
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: loading || !url.trim()
                  ? 'rgba(99,102,241,0.3)'
                  : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                boxShadow: loading || !url.trim() ? 'none' : '0 0 24px rgba(99,102,241,0.4)',
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  {/* Spinning loader */}
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                    <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing URL...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <SearchIcon /> Analyze URL
                </span>
              )}
            </button>
          </form>

          {/* Error Message */}
          {error && (
            <div className="mt-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-4 py-3 rounded-xl fade-in">
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* ── RESULT CARD ────────────────────────────────── */}
        {result && s && (
          <div className={`glass rounded-3xl p-6 md:p-8 mb-6 border ${s.border} bg-gradient-to-b ${s.gradient} fade-in`}>

            {/* Result Header */}
            <div className="flex items-center gap-4 mb-5">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.iconBg} flex-shrink-0`}>
                {s.icon}
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mb-0.5">Result</p>
                <h2 className={`text-xl font-bold ${s.title}`}>
                  {result.label === 'SAFE' && '✅ This URL is Safe'}
                  {result.label === 'SUSPICIOUS' && '⚠️ Suspicious URL Detected'}
                  {result.label === 'PHISHING' && '🚨 Phishing Attack Detected!'}
                </h2>
              </div>
              <span className={`ml-auto text-xs font-bold px-3 py-1.5 rounded-full ${s.badge}`}>
                Score: {result.score}%
              </span>
            </div>

            {/* Message */}
            <p className="text-slate-300 text-sm mb-5">{result.message}</p>

            {/* Threat Level Bar */}
            <div className="mb-5">
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>Threat Level</span>
                <span className="font-semibold">{result.score}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r bar-fill ${s.bar}`}
                  style={{ width: `${Math.max(result.score, 3)}%` }}
                />
              </div>
              {/* Scale labels */}
              <div className="flex justify-between text-xs text-slate-600 mt-1">
                <span>Safe (0%)</span>
                <span>Suspicious (20%)</span>
                <span>Phishing (40%+)</span>
              </div>
            </div>

            {/* Reason Flags */}
            {result.reasons.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Reasons Flagged</p>
                <div className="space-y-2">
                  {result.reasons.map((r, i) => (
                    <div key={i} className="flex items-start gap-2.5 bg-white/3 rounded-xl px-3 py-2.5">
                      <span className="mt-0.5 text-red-400 flex-shrink-0">
                        <svg viewBox="0 0 8 8" className="w-2 h-2 mt-1.5 fill-current"><circle cx="4" cy="4" r="4" /></svg>
                      </span>
                      <span className="text-slate-300 text-xs">{r}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.reasons.length === 0 && (
              <div className="flex items-center gap-2 bg-emerald-500/10 rounded-xl px-3 py-2.5">
                <span className="text-emerald-400"><CheckIcon /></span>
                <span className="text-emerald-300 text-xs">No suspicious patterns detected. This URL looks clean!</span>
              </div>
            )}
          </div>
        )}

        {/* ── SCAN HISTORY ───────────────────────────────── */}
        {history.length > 0 && (
          <div className="glass rounded-3xl p-6 mb-6">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">Recent Scans</p>
            <div className="space-y-2">
              {history.map((h, i) => (
                <div
                  key={i}
                  onClick={() => setUrl(h.url)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-colors group"
                >
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${historyDot[h.label]}`} />
                  <span className="text-slate-400 text-xs truncate flex-1 group-hover:text-slate-200 transition-colors">{h.url}</span>
                  <span className={`text-xs font-bold flex-shrink-0 ${h.label === 'SAFE' ? 'text-emerald-400' :
                      h.label === 'SUSPICIOUS' ? 'text-amber-400' : 'text-red-400'
                    }`}>{h.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ARCHITECTURE FLOW ──────────────────────────── */}
        <div className="glass rounded-3xl p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4 text-center">System Architecture</p>
          <div className="flex items-center justify-between gap-1 text-center flex-wrap">
            {[
              { icon: '🖥️', label: 'Client App', sub: 'React :5173' },
              { icon: '⚖️', label: 'Load Balancer', sub: 'Express' },
              { icon: '🔀', label: 'API Gateway', sub: 'Port 5000' },
              { icon: '🤖', label: 'AI Service', sub: 'Heuristics' },
              { icon: '🗄️', label: 'Database', sub: 'Memory Store' },
            ].map((item, i, arr) => (
              <div key={item.label} className="flex items-center gap-1">
                <div className="flex flex-col items-center min-w-[64px]">
                  <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-lg mb-1">{item.icon}</div>
                  <span className="text-xs text-slate-300 font-medium leading-tight">{item.label}</span>
                  <span className="text-xs text-slate-600">{item.sub}</span>
                </div>
                {i < arr.length - 1 && (
                  <span className="text-indigo-500/60 text-sm mx-0.5">→</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-700 text-xs mt-6">
          Built with React · Tailwind CSS · Node.js · Express
        </p>
      </div>
    </div>
  );
}

// ============================================================
// ROOT APP — handles login state and routing between pages
// ============================================================
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState('');

  function handleLoginSuccess(username) {
    setLoggedInUser(username);
    setIsLoggedIn(true);
  }

  function handleLogout() {
    setIsLoggedIn(false);
    setLoggedInUser('');
  }

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return <Dashboard username={loggedInUser} onLogout={handleLogout} />;
}
