import { memo } from 'react';
import {
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-2)', border: '1px solid var(--border-strong)',
      borderRadius: 8, padding: '8px 12px', fontSize: '0.8rem',
    }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}{typeof p.value === 'number' && p.value <= 100 ? '%' : ''}</strong>
        </div>
      ))}
    </div>
  );
};

const HostelBarChart = memo(function HostelBarChart({
  data = [],
  dataKey = 'value',
  nameKey = 'label',
  color = 'var(--accent)',
  height = 220,
  loading = false,
}) {
  if (loading) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'flex-end', gap: 8, padding: '0 8px' }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton"
            style={{ flex: 1, height: `${[40, 65, 55, 80, 70, 50][i]}%`, borderRadius: 4 }} />
        ))}
      </div>
    );
  }

  const colors = [
    'var(--accent)', 'var(--accent-2)', 'var(--accent-3)',
    'var(--accent-info)', 'var(--accent-success)', 'var(--accent-warning)',
  ];

  return (
    <div className="chart-reveal">
      <ResponsiveContainer width="100%" height={height}>
        <ReBarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey={nameKey}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--surface-hover)' }} />
          <Bar dataKey={dataKey} radius={[4, 4, 0, 0]} maxBarSize={40}>
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} />
            ))}
          </Bar>
        </ReBarChart>
      </ResponsiveContainer>
    </div>
  );
});

export default HostelBarChart;
