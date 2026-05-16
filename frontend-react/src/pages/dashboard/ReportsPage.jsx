import { useApi } from '@/hooks/useApi';
import { dashboardService } from '@/services/dashboardService';
import HostelBarChart from '@/components/charts/BarChart';
import DonutChart from '@/components/charts/DonutChart';

export default function ReportsPage() {
  const { data: roomUtil,     loading: r1 } = useApi(() => dashboardService.getRoomUtilization());
  const { data: compStats,    loading: r2 } = useApi(() => dashboardService.getComplaintStatistics());
  const { data: feeSummary,   loading: r3 } = useApi(() => dashboardService.getFeeSummary());

  const roomBarData = (roomUtil || []).map(m => {
    const [occ, cap] = m.value.split('/').map(Number);
    return { label: m.label, value: cap ? Math.round((occ / cap) * 100) : 0 };
  });

  const complaintDonut = (compStats || []).map(m => ({
    name: m.label, value: parseInt(m.value, 10) || 0,
  }));

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <span className="eyebrow">Analytics</span>
        <h2>Hostel Reports &amp; Analytics</h2>
      </div>

      <div className="dashboard-grid">
        <article className="glass-panel" style={{ padding: '1.25rem' }}>
          <div className="panel-head"><div><span className="eyebrow">Capacity</span><h3>Block Occupancy (%)</h3></div></div>
          <HostelBarChart data={roomBarData} dataKey="value" nameKey="label" loading={r1} height={220} />
        </article>

        <article className="glass-panel" style={{ padding: '1.25rem' }}>
          <div className="panel-head"><div><span className="eyebrow">Issues</span><h3>Complaint Distribution</h3></div></div>
          <DonutChart data={complaintDonut} loading={r2} height={220} />
        </article>

        <article className="glass-panel panel-full" style={{ padding: '1.25rem' }}>
          <div className="panel-head"><div><span className="eyebrow">Finance</span><h3>Monthly Fee Summary</h3></div></div>
          <HostelBarChart
            data={(feeSummary || []).map(m => ({ label: m.label, value: m.value }))}
            dataKey="value" nameKey="label" loading={r3} height={200} />
        </article>

        <article className="glass-panel panel-full" style={{ padding: '1.25rem' }}>
          <div className="panel-head"><div><span className="eyebrow">Operational Summary</span><h3>Hostel Health Indicators</h3></div></div>
          <ul className="summary-list">
            {(roomUtil || []).map(m => <li key={m.label}><strong>{m.label}</strong>: {m.value} beds occupied</li>)}
            {(compStats || []).map(m => <li key={m.label}><strong>{m.label}</strong>: {m.value} complaint(s)</li>)}
          </ul>
        </article>
      </div>
    </div>
  );
}
