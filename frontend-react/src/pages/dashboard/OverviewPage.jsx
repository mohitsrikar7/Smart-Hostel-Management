import { useEffect, useRef } from 'react';
import { useApi } from '@/hooks/useApi';
import { dashboardService } from '@/services/dashboardService';
import StatCard from '@/components/ui/StatCard';
import HostelBarChart from '@/components/charts/BarChart';
import DonutChart from '@/components/charts/DonutChart';

const REFRESH_INTERVAL = 60_000; // 60 seconds

export default function OverviewPage() {
  const { data: overview, loading: ovLoading, refetch: refetchOverview }
    = useApi(() => dashboardService.getOverview());
  const { data: roomUtil, loading: ruLoading }
    = useApi(() => dashboardService.getRoomUtilization());
  const { data: complaintStats, loading: csLoading }
    = useApi(() => dashboardService.getComplaintStatistics());
  const { data: feeSummary, loading: fsLoading }
    = useApi(() => dashboardService.getFeeSummary());

  // Auto-refresh overview stats every 60s
  const timerRef = useRef(null);
  useEffect(() => {
    timerRef.current = setInterval(refetchOverview, REFRESH_INTERVAL);
    return () => clearInterval(timerRef.current);
  }, [refetchOverview]);

  // Transform room utilization for bar chart
  const roomBarData = (roomUtil || []).map(m => {
    const [occ, cap] = m.value.split('/').map(Number);
    return { label: m.label, value: cap ? Math.round((occ / cap) * 100) : 0, occupied: occ, capacity: cap };
  });

  // Complaint donut data
  const complaintDonutData = (complaintStats || []).map(m => ({
    name: m.label, value: parseInt(m.value, 10) || 0,
  }));

  const stats = [
    { label: 'Total Students',     value: overview?.totalStudents,     sub: 'Active & pending residents', trend: 'up',   color: 'var(--accent)' },
    { label: 'Available Rooms',    value: overview?.availableRooms,    sub: 'Beds ready for allocation',  trend: 'down', color: 'var(--accent-2)' },
    { label: 'Occupied Rooms',     value: overview?.occupiedRooms,     sub: 'Stable occupancy rate',      trend: null,   color: 'var(--accent-3)' },
    { label: 'Pending Complaints', value: overview?.pendingComplaints, sub: 'Open + In Progress',         trend: 'down', color: 'var(--accent-danger)' },
    { label: 'Fee Dues',           value: overview?.studentsWithDues,  sub: 'Students with balance',      trend: 'down', color: 'var(--accent-warning)' },
  ];

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Section header */}
      <div>
        <span className="eyebrow">Live Overview</span>
        <h2 style={{ marginTop: 4 }}>Hostel Operations Dashboard</h2>
        <p style={{ fontSize: '0.82rem', marginTop: 2 }}>
          Real-time data from the hostel backend • Auto-refreshes every 60s
        </p>
      </div>

      {/* KPI Stats */}
      <div className="stats-grid">
        {stats.map(s => (
          <StatCard key={s.label} loading={ovLoading} {...s} />
        ))}
      </div>

      {/* Charts row */}
      <div className="dashboard-grid">
        {/* Room utilization bar chart */}
        <article className="glass-panel" style={{ padding: '1.25rem' }}>
          <div className="panel-head">
            <div>
              <span className="eyebrow">Capacity</span>
              <h3>Block-wise Room Utilization</h3>
            </div>
          </div>
          <HostelBarChart
            data={roomBarData}
            dataKey="value"
            nameKey="label"
            loading={ruLoading}
            height={200}
          />
          {/* Availability indicators */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1rem' }}>
            {roomBarData.map(b => (
              <div key={b.label} style={{
                padding: '0.65rem', background: 'var(--surface)',
                borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 4 }}>{b.label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  {b.occupied}/{b.capacity} occupied
                </div>
                <div className="meter">
                  <div className="meter-fill" style={{ width: `${b.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* Complaint statistics donut */}
        <article className="glass-panel" style={{ padding: '1.25rem' }}>
          <div className="panel-head">
            <div>
              <span className="eyebrow">Issues</span>
              <h3>Complaint Status Overview</h3>
            </div>
          </div>
          <DonutChart data={complaintDonutData} loading={csLoading} height={200} />
        </article>

        {/* Fee collection trend bar */}
        <article className="glass-panel panel-full" style={{ padding: '1.25rem' }}>
          <div className="panel-head">
            <div>
              <span className="eyebrow">Finance</span>
              <h3>Fee Collection by Month</h3>
            </div>
          </div>
          <HostelBarChart
            data={(feeSummary || []).map(m => ({ label: m.label, value: m.value }))}
            dataKey="value"
            nameKey="label"
            loading={fsLoading}
            height={200}
          />
        </article>

        {/* Activity timeline */}
        <article className="glass-panel" style={{ padding: '1.25rem' }}>
          <div className="panel-head">
            <div>
              <span className="eyebrow">Recent</span>
              <h3>Activity Timeline</h3>
            </div>
          </div>
          <div className="timeline">
            {[
              { title: 'Room A-204 allocation updated', desc: 'Student moved from waiting list to active occupancy.' },
              { title: 'Complaint CMP-1002 resolved', desc: 'Network issue cleared after router reset in Block B.' },
              { title: 'Mess attendance synced', desc: 'Daily attendance records pushed to analytics summary.' },
              { title: 'Receipt generated', desc: 'Payment receipt RCPT-2026-0511 created for Diya Sharma.' },
              { title: 'New student registered', desc: 'Aarav Mehta enrolled in Block A — pending room allocation.' },
            ].map((item, i) => (
              <div key={i} className="timeline-item">
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
