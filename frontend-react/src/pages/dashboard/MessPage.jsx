import { useApi } from '@/hooks/useApi';
import { messService } from '@/services/messService';

const MEAL_ICONS  = { Breakfast: '🌅', Lunch: '🍱', Dinner: '🌙', Snacks: '🫖' };
const MEAL_COLORS = { Breakfast: 'var(--accent-3)', Lunch: 'var(--accent-2)', Dinner: 'var(--accent)', Snacks: 'var(--accent-success)' };

export default function MessPage() {
  const { data: todayData, loading } = useApi(() => messService.getToday());

  // Fallback sample data if API not yet configured
  const meals = todayData ?? [
    { mealType: 'Breakfast', studentsPresent: 87, totalStudents: 120, date: new Date().toISOString() },
    { mealType: 'Lunch',     studentsPresent: 102, totalStudents: 120, date: new Date().toISOString() },
    { mealType: 'Dinner',    studentsPresent: 95,  totalStudents: 120, date: new Date().toISOString() },
    { mealType: 'Snacks',    studentsPresent: 64,  totalStudents: 120, date: new Date().toISOString() },
  ];

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <span className="eyebrow">Dining</span>
        <h2>Mess Attendance</h2>
        <p style={{ marginTop: 4 }}>Today's meal-wise attendance across the hostel</p>
      </div>

      {loading ? (
        <div className="mess-cards">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 140, borderRadius: 'var(--radius)' }} />
          ))}
        </div>
      ) : (
        <div className="mess-cards">
          {meals.map((m, i) => {
            const pct = m.totalStudents ? Math.round((m.studentsPresent / m.totalStudents) * 100) : 0;
            const color = MEAL_COLORS[m.mealType] || 'var(--accent)';
            return (
              <article key={i} className="glass-panel elevate mess-card" style={{ padding: '1.5rem' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>{MEAL_ICONS[m.mealType] || '🍽️'}</div>
                <h3 style={{ color, fontSize: '0.85rem', marginBottom: 4 }}>{m.mealType}</h3>
                <strong style={{ fontSize: '2rem', fontWeight: 800, display: 'block', marginBottom: 4 }}>
                  {m.studentsPresent}
                </strong>
                <p style={{ fontSize: '0.75rem', marginBottom: 10 }}>of {m.totalStudents} students</p>
                <div className="meter">
                  <div className="meter-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <div style={{ marginTop: 6, fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                  {pct}% present
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Meal schedule */}
      <article className="glass-panel" style={{ padding: '1.25rem' }}>
        <div className="panel-head">
          <div>
            <span className="eyebrow">Schedule</span>
            <h3>Mess Timings</h3>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {[
            { meal: 'Breakfast', time: '7:00 AM – 9:00 AM' },
            { meal: 'Lunch',     time: '12:00 PM – 2:00 PM' },
            { meal: 'Snacks',    time: '4:30 PM – 5:30 PM' },
            { meal: 'Dinner',    time: '7:30 PM – 9:30 PM' },
          ].map(t => (
            <div key={t.meal} style={{
              padding: '1rem', background: 'var(--surface)',
              borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
            }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{MEAL_ICONS[t.meal]} {t.meal}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{t.time}</div>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}
