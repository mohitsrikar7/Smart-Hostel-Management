import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const TABS = ['admin', 'student', 'register'];
const TAB_LABELS = { admin: 'Admin Login', student: 'Student Login', register: 'Register' };

export default function LoginPage() {
  const [tab, setTab] = useState('admin');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function handleAdminSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setLoading(true);
    try {
      const user = await login({ email: fd.get('email'), password: fd.get('password') }, 'admin');
      toast('Welcome back, ' + user.displayName + '!', 'success');
      navigate('/dashboard');
    } catch (err) {
      toast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleStudentSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setLoading(true);
    try {
      const user = await login({ enrollmentNo: fd.get('enrollmentNo'), password: fd.get('password') }, 'student');
      toast('Welcome, ' + user.displayName + '!', 'success');
      navigate('/student');
    } catch (err) {
      toast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  function handleRegisterSubmit(e) {
    e.preventDefault();
    toast('Registration request submitted for admin review', 'info');
    e.target.reset();
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background orbs */}
      <div style={{ position: 'absolute', top: '-15%', left: '-10%', width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,111,239,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-15%', right: '-10%', width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,217,192,0.10) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 460, zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            marginBottom: '1rem', fontSize: 20, fontWeight: 800, color: '#fff',
          }}>SH</div>
          <h1 style={{ marginBottom: 4 }}>Smart Hostel</h1>
          <p>Management System — Operations Portal</p>
        </div>

        {/* Auth Panel */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            background: 'var(--surface)',
            borderRadius: 'var(--radius-sm)',
            padding: 4,
            marginBottom: '1.75rem',
          }}>
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                flex: 1,
                padding: '0.45rem',
                borderRadius: 6,
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: 'pointer',
                transition: 'var(--transition)',
                background: tab === t ? 'var(--accent)' : 'transparent',
                color: tab === t ? '#fff' : 'var(--text-muted)',
              }}>{TAB_LABELS[t]}</button>
            ))}
          </div>

          {/* Admin Login */}
          {tab === 'admin' && (
            <form onSubmit={handleAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Demo credentials hint */}
              <div style={{
                padding: '0.6rem 0.85rem',
                background: 'rgba(124,111,239,0.10)',
                border: '1px solid rgba(124,111,239,0.25)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <span style={{ fontSize: '1rem' }}>🔑</span>
                <span>Demo — Username: <strong style={{ color: 'var(--accent)' }}>xyz</strong> &nbsp;·&nbsp; Password: <strong style={{ color: 'var(--accent)' }}>xyz123</strong></span>
              </div>
              <div className="form-group">
                <label className="form-label">Username / Email</label>
                <input name="email" type="text" className="form-input"
                  placeholder="xyz" defaultValue="xyz" required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input name="password" type="password" className="form-input"
                  placeholder="xyz123" defaultValue="xyz123" required />
              </div>
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
                {loading ? <><span className="spinner" /> Signing in…</> : 'Continue to Admin Dashboard →'}
              </button>
            </form>
          )}


          {/* Student Login */}
          {tab === 'student' && (
            <form onSubmit={handleStudentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Demo credentials hint */}
              <div style={{
                padding: '0.6rem 0.85rem',
                background: 'rgba(0,217,192,0.08)',
                border: '1px solid rgba(0,217,192,0.22)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <span style={{ fontSize: '1rem' }}>🎓</span>
                <span>Demo — Enrollment No: <strong style={{ color: 'var(--accent-2)' }}>rohan</strong> &nbsp;·&nbsp; Password: <strong style={{ color: 'var(--accent-2)' }}>rohan123</strong></span>
              </div>
              <div className="form-group">
                <label className="form-label">Enrollment Number</label>
                <input name="enrollmentNo" type="text" className="form-input"
                  placeholder="rohan" defaultValue="rohan" required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input name="password" type="password" className="form-input"
                  placeholder="rohan123" defaultValue="rohan123" required />
              </div>
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
                {loading ? <><span className="spinner" /> Signing in…</> : 'Continue to Student Portal →'}
              </button>
            </form>
          )}

          {/* Register */}
          {tab === 'register' && (
            <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input name="fullName" type="text" className="form-input" placeholder="Your full name" required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input name="email" type="email" className="form-input" placeholder="name@example.com" required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input name="phone" type="tel" className="form-input" placeholder="+91 98765 43210" required />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Block</label>
                <select name="block" className="form-select" required>
                  <option value="">Select block</option>
                  {['Block A', 'Block B', 'Block C', 'Block D', 'Block E'].map(b => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-secondary btn-block btn-lg">
                Submit Registration Request
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
