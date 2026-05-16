import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useDebounce } from '@/hooks/useDebounce';

export default function TopBar({ onSidebarToggle, onSearch }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const debouncedSearch = useDebounce(search, 300);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  return (
    <header style={{
      height: 'var(--topbar-h)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
      borderBottom: '1px solid var(--border)',
      background: 'var(--bg-2)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      gap: '1rem',
    }}>
      {/* Left: hamburger + page title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button className="icon-btn" onClick={onSidebarToggle} title="Toggle sidebar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
        <div>
          <span className="eyebrow">Operations Center</span>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.2 }}>Admin Dashboard</div>
        </div>
      </div>

      {/* Right: search + notifications + user */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Search */}
        <div className="search-field">
          <span className="search-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
          <input
            type="search"
            className="form-input"
            placeholder="Search…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ minWidth: 200 }}
          />
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button
            className="icon-btn"
            onClick={() => setNotifOpen(o => !o)}
            title="Notifications"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span style={{
              position: 'absolute', top: 6, right: 6,
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--accent-danger)',
              border: '2px solid var(--bg-2)',
            }} />
          </button>

          {notifOpen && (
            <div className="notification-panel is-open glass-panel" style={{
              position: 'absolute', top: 44, right: 0, width: 320, zIndex: 100,
              padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem',
            }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>Notifications</div>
              {[
                { title: 'Fee Alert', text: '28 students have pending dues for May.' },
                { title: 'Maintenance Update', text: 'Water purifier complaint moved to In Progress.' },
                { title: 'Mess Attendance', text: 'Dinner attendance crossed 91% yesterday.' },
              ].map((n, i) => (
                <div key={i} className="notification-item">
                  <strong>{n.title}</strong>
                  <p>{n.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
