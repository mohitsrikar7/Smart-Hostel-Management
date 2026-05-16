import { memo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = [
  'var(--accent)', 'var(--accent-2)', 'var(--accent-3)',
  'var(--accent-danger)', 'var(--accent-success)', 'var(--accent-info)',
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-2)', border: '1px solid var(--border-strong)',
      borderRadius: 8, padding: '8px 12px', fontSize: '0.8rem',
    }}>
      <div style={{ color: payload[0]?.payload?.fill ?? 'var(--accent)', fontWeight: 600 }}>
        {payload[0].name}
      </div>
      <div>Count: <strong>{payload[0].value}</strong></div>
    </div>
  );
};

const DonutChart = memo(function DonutChart({
  data = [],
  height = 220,
  loading = false,
  innerLabel,
}) {
  if (loading) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="skeleton" style={{
          width: 180, height: 180, borderRadius: '50%',
          background: 'conic-gradient(var(--surface-hover) 0deg, var(--surface) 360deg)',
        }} />
      </div>
    );
  }

  return (
    <div className="chart-reveal">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius="55%"
            outerRadius="80%"
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
});

export default DonutChart;
