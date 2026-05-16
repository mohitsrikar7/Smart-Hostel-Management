import { useApi } from '@/hooks/useApi';
import { wardenService } from '@/services/wardenService';

export default function WardensPage() {
  const { data = [], loading } = useApi(() => wardenService.getAll());

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <span className="eyebrow">Staff</span>
        <h2>Warden Management</h2>
      </div>

      {loading ? (
        <div className="warden-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 160, borderRadius: 'var(--radius)' }} />
          ))}
        </div>
      ) : (data ?? []).length === 0 ? (
        <div className="empty-state glass-panel"><div className="empty-icon">👮</div><p>No wardens registered</p></div>
      ) : (
        <div className="warden-grid">
          {(data ?? []).map(w => (
            <article key={w.wardenId} className="glass-panel elevate" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <div style={{
                width: 60, height: 60, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1rem', fontWeight: 800, fontSize: '1.25rem', color: '#fff',
              }}>
                {(w.fullName || 'W')[0]}
              </div>
              <h3 style={{ fontSize: '0.9rem', marginBottom: 4 }}>{w.fullName}</h3>
              <p style={{ fontSize: '0.78rem', marginBottom: 6 }}>{w.email}</p>
              <p style={{ fontSize: '0.78rem' }}>Block: <strong>{w.blockName || '—'}</strong></p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
