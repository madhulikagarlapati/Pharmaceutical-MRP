import { useState } from 'react';
import anagaLogo from '../imports/WhatsApp_Image_2026-08-29_at_2.03.19_PM.jpeg';
import { User, getPasswordDaysLeft, roleLabels } from '../data/users';

interface LoginProps {
  onLogin: (user: User) => void;
  users: User[];
}

export default function Login({ onLogin, users }: LoginProps) {
  const [username, setUsername] = useState('manish@anaga.in');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showHint, setShowHint] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter your username and password.');
      return;
    }
    const found = users.find(u =>
      (u.email === username || u.username === username) && u.password === password
    );
    if (!found) {
      setError('Invalid username or password. Please try again.');
      return;
    }
    if (!found.active) {
      setError('Your account has been deactivated. Contact your administrator.');
      return;
    }
    const daysLeft = getPasswordDaysLeft(found);
    setError('');
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(found); }, 900);
    void daysLeft; // shown in post-login dashboard
  }

  return (
    <div style={{
      minHeight: '100vh',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      display: 'flex',
      background: '#070D1A',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* Left panel — branding */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 48px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background glow blobs */}
        <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(29,78,216,0.18) 0%, transparent 70%)', top: '10%', left: '10%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.12) 0%, transparent 70%)', bottom: '20%', right: '15%', pointerEvents: 'none' }} />
        {/* Grid */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '48px 48px', pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <img
            src={anagaLogo}
            alt="ANAGA Software Solutions"
            style={{ width: 200, height: 200, objectFit: 'contain', marginBottom: 28, filter: 'drop-shadow(0 0 40px rgba(29,78,216,0.4))' }}
          />
          <div style={{ marginBottom: 12 }}>
            <h1 style={{ fontSize: 32, fontWeight: 800, color: '#FFFFFF', margin: 0, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              Material Resource
            </h1>
            <h1 style={{ fontSize: 32, fontWeight: 800, background: 'linear-gradient(135deg, #3B82F6, #06B6D4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: '4px 0 0', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              Planning System
            </h1>
          </div>
          <p style={{ fontSize: 14, color: '#6B7FA8', marginTop: 10, letterSpacing: '0.04em', fontWeight: 500 }}>
            PHARMACEUTICAL MANUFACTURING ERP
          </p>

          {/* Feature highlights */}
          <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'left' }}>
            {[
              ['Real-time Inventory Monitoring', '#3B82F6'],
              ['Batch Traceability & GRN Management', '#06B6D4'],
              ['Automated Shortage Alerts & MOQ Checks', '#8B5CF6'],
              ['21 CFR Part 11 Audit Trail Compliance', '#22C55E'],
            ].map(([text, color]) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, boxShadow: `0 0 8px ${color}`, flexShrink: 0 }} />
                <span style={{ fontSize: 13.5, color: '#94A3B8', fontWeight: 500 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={{ width: 1, background: 'rgba(255,255,255,0.06)', flexShrink: 0 }} />

      {/* Right panel — form */}
      <div style={{
        width: 460,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 44px',
        background: '#0B1120',
      }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          {/* Header */}
          <div style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#FFFFFF', margin: '0 0 6px', letterSpacing: '-0.02em' }}>Welcome back</h2>
            <p style={{ fontSize: 13.5, color: '#6B7FA8', margin: 0, fontWeight: 400 }}>Sign in to your MRP account to continue</p>
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '11px 14px', marginBottom: 20, fontSize: 13, color: '#FCA5A5', display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#FCA5A5" strokeWidth="2"/><path d="M12 8v4M12 16h.01" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7FA8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>
                Username / Email
              </label>
              <div style={{ position: 'relative' }}>
                <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4B5D82' }} width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/></svg>
                <input
                  type="text"
                  placeholder="Enter your email address"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  autoComplete="username"
                  style={{
                    width: '100%', padding: '10px 12px 10px 38px',
                    background: 'rgba(255,255,255,0.05)', border: '1.5px solid rgba(255,255,255,0.1)',
                    borderRadius: 10, fontSize: 13.5, color: '#E2E8F0', outline: 'none',
                    fontFamily: "'Plus Jakarta Sans', sans-serif", transition: 'border-color 0.15s',
                  }}
                  onFocus={e => (e.target.style.borderColor = '#3B82F6')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7FA8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4B5D82' }} width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{
                    width: '100%', padding: '10px 40px 10px 38px',
                    background: 'rgba(255,255,255,0.05)', border: '1.5px solid rgba(255,255,255,0.1)',
                    borderRadius: 10, fontSize: 13.5, color: '#E2E8F0', outline: 'none',
                    fontFamily: "'Plus Jakarta Sans', sans-serif", transition: 'border-color 0.15s',
                  }}
                  onFocus={e => (e.target.style.borderColor = '#3B82F6')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4B5D82', padding: 4 }}>
                  {showPassword
                    ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                    : <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>
                  }
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94A3B8', cursor: 'pointer', fontWeight: 500 }}>
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} style={{ width: 15, height: 15, accentColor: '#3B82F6' }} />
                Remember me
              </label>
              <a href="#" style={{ fontSize: 13, color: '#3B82F6', textDecoration: 'none', fontWeight: 600 }} onClick={e => e.preventDefault()}>
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '12px 16px',
                background: loading ? 'rgba(29,78,216,0.6)' : 'linear-gradient(135deg, #1D4ED8 0%, #2563EB 100%)',
                color: 'white',
                border: 'none',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxShadow: loading ? 'none' : '0 4px 16px rgba(29,78,216,0.4)',
                transition: 'all 0.2s',
                letterSpacing: '0.02em',
              }}
            >
              {loading
                ? <><span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} /> Signing in...</>
                : <>Sign In <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M12 5l7 7-7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg></>
              }
            </button>
          </form>

          {/* Sample credentials hint */}
          <div style={{ marginTop: 20, background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.18)', borderRadius: 10, padding: '10px 14px' }}>
            <button type="button" onClick={() => setShowHint(!showHint)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#60A5FA', fontSize: 12, fontWeight: 600, padding: 0, display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#60A5FA" strokeWidth="2"/><path d="M12 8v4M12 16h.01" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round"/></svg>
              {showHint ? 'Hide' : 'Show'} sample credentials
            </button>
            {showHint && (
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
                {users.slice(0, 4).map(u => (
                  <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94A3B8', background: 'rgba(0,0,0,0.2)', borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}
                    onClick={() => { setUsername(u.email); setPassword(u.password); }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', color: '#60A5FA' }}>{u.email}</span>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{u.password}</span>
                    <span style={{ color: '#475569' }}>{roleLabels[u.role].split(' ')[0]}</span>
                  </div>
                ))}
                <p style={{ fontSize: 10, color: '#475569', margin: '4px 0 0', fontStyle: 'italic' }}>Click a row to auto-fill</p>
              </div>
            )}
          </div>

          <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <a href="#" style={{ fontSize: 12, color: '#4B5D82', textDecoration: 'none', fontWeight: 500 }} onClick={e => e.preventDefault()}>
              Help & Support
            </a>
            <span style={{ fontSize: 11, color: '#2D3E5C', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.04em' }}>
              v2.4.1 · Aug 2026
            </span>
          </div>
        </div>

        <p style={{ position: 'absolute', bottom: 20, fontSize: 11.5, color: '#2D3E5C', textAlign: 'center', fontWeight: 500 }}>
          Powered by <strong style={{ color: '#3B82F6' }}>ANAGA Software Solutions</strong> · Code • Create • Innovate
        </p>
      </div>
    </div>
  );
}
