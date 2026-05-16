import { memo, useEffect, useRef } from 'react';

const StatCard = memo(function StatCard({ label, value, sub, trend, loading, icon, color = 'var(--accent)' }) {
  const numRef = useRef(null);
  const prevRef = useRef(0);

  // Animate counter with requestAnimationFrame
  useEffect(() => {
    if (loading || value == null) return;
    const target  = Number(value);
    const start   = prevRef.current;
    const dur     = 800;
    const startTs = performance.now();

    function step(ts) {
      const elapsed  = ts - startTs;
      const progress = Math.min(elapsed / dur, 1);
      const ease     = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      const current  = Math.round(start + (target - start) * ease);

      if (numRef.current) {
        numRef.current.textContent = new Intl.NumberFormat('en-IN').format(current);
      }
      if (progress < 1) requestAnimationFrame(step);
      else prevRef.current = target;
    }

    requestAnimationFrame(step);
  }, [value, loading]);

  if (loading) {
    return (
      <article className="glass-panel elevate" style={{ padding: '1.25rem' }}>
        <div className="skeleton skeleton-text" style={{ width: '60%', marginBottom: 12 }} />
        <div className="skeleton skeleton-title" style={{ width: '40%', height: 32, marginBottom: 8 }} />
        <div className="skeleton skeleton-text" style={{ width: '50%' }} />
      </article>
    );
  }

  return (
    <article className="glass-panel elevate fade-up" style={{ padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
      {/* Background accent orb */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: color, opacity: 0.08,
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </span>
        {icon && (
          <span style={{ color, opacity: 0.8 }}>{icon}</span>
        )}
      </div>

      <div style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 6, color }}>
        <span ref={numRef}>0</span>
      </div>

      {sub && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
          {trend === 'up'   && <span style={{ color: 'var(--accent-success)' }}>↑</span>}
          {trend === 'down' && <span style={{ color: 'var(--accent-danger)' }}>↓</span>}
          {sub}
        </div>
      )}
    </article>
  );
});

export default StatCard;
