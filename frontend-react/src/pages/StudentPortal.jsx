import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApi } from '@/hooks/useApi';
import { paymentService } from '@/services/paymentService';
import { complaintService } from '@/services/complaintService';
import { messService } from '@/services/messService';
import { formatDate, formatCurrency } from '@/utils/formatters';
import Modal from '@/components/ui/Modal';

const STATUS_COLOR = {
  Open:        { bg: 'rgba(239,68,68,0.12)',   color: '#ef4444' },
  'In Progress':{ bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
  Resolved:    { bg: 'rgba(34,197,94,0.12)',   color: '#22c55e' },
  Closed:      { bg: 'rgba(99,102,241,0.12)',  color: '#818cf8' },
};

const FEE_COLOR = {
  Paid:    { bg: 'rgba(34,197,94,0.12)',   color: '#22c55e' },
  Pending: { bg: 'rgba(239,68,68,0.12)',   color: '#ef4444' },
  Partial: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
};

export default function StudentPortal() {
  const { user, logout } = useAuth();
  const toast   = useToast();
  const navigate = useNavigate();
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [submitting,    setSubmitting]    = useState(false);
  const [activeTab,     setActiveTab]     = useState('overview');

  // Fetch data
  const { data: payments, loading: loadingPay } =
    useApi(() => paymentService.getByStudent(user?.userId), [user?.userId]);

  const { data: complaints, loading: loadingComp, refetch: refetchComplaints } =
    useApi(() => complaintService.getByStudent(user?.userId), [user?.userId]);

  const { data: mess, loading: loadingMess } =
    useApi(() => messService.getByStudent(user?.userId), [user?.userId]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleComplaintSubmit = useCallback(async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    setSubmitting(true);
    try {
      await complaintService.create({
        studentId:   user?.userId,
        title:       fd.get('title'),
        category:    fd.get('category'),
        description: fd.get('description'),
        priority:    fd.get('priority'),
      });
      toast('Complaint submitted successfully!', 'success');
      setComplaintOpen(false);
      refetchComplaints();
      e.target.reset();
    } catch {
      toast('Failed to submit complaint', 'error');
    } finally {
      setSubmitting(false);
    }
  }, [user, toast, refetchComplaints]);

  const payList      = Array.isArray(payments)  ? payments  : payments?.items  ?? [];
  const compList     = Array.isArray(complaints) ? complaints : complaints?.items ?? [];
  const messList     = Array.isArray(mess)       ? mess       : mess?.items       ?? [];
  const paidCount    = payList.filter(p => p.paymentStatus === 'Paid').length;
  const openComps    = compList.filter(c => c.status === 'Open' || c.status === 'In Progress').length;
  const presentDays  = messList.filter(m => m.attendanceStatus === 'Present').length;

  const TABS = [
    { id: 'overview',    label: '🏠 Overview'    },
    { id: 'fees',        label: '💳 Fee History'  },
    { id: 'complaints',  label: '📋 Complaints'   },
    { id: 'mess',        label: '🍽️ Mess'          },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'Inter, sans-serif' }}>

      {/* Top Bar */}
      <header style={{
        background: 'var(--glass)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(16px)',
        padding: '0 2rem',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, color: '#fff', fontSize: 14,
          }}>SH</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>Smart Hostel</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Student Portal</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>{user?.displayName}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Enrollment: {user?.enrollmentNo}</div>
          </div>
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, color: '#fff', fontSize: 15,
          }}>{(user?.displayName || 'S')[0].toUpperCase()}</div>
          <button onClick={handleLogout} className="btn btn-ghost btn-sm">Sign Out</button>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>

        {/* Welcome Banner */}
        <div style={{
          background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem',
          marginBottom: '1.75rem',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200,
            borderRadius: '50%', background: 'rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -30, right: 80, width: 120, height: 120,
            borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem', marginBottom: 4 }}>Welcome back 👋</p>
          <h1 style={{ color: '#fff', margin: 0, fontSize: '1.6rem' }}>{user?.displayName}</h1>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Block',        value: user?.blockName  || '—' },
              { label: 'Room',         value: user?.roomId ? `Room ${user.roomId}` : 'Not Assigned' },
              { label: 'Fee Status',   value: user?.feeStatus  || 'Pending' },
              { label: 'Enrollment',   value: user?.enrollmentNo || '—' },
            ].map(item => (
              <div key={item.label}>
                <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.label}</div>
                <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: 4,
          background: 'var(--surface)', borderRadius: 'var(--radius-sm)',
          padding: 4, marginBottom: '1.5rem', overflowX: 'auto',
        }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              flex: '0 0 auto',
              padding: '0.5rem 1rem',
              borderRadius: 6, border: 'none',
              fontSize: '0.82rem', fontWeight: 600,
              fontFamily: 'inherit', cursor: 'pointer',
              transition: 'var(--transition)',
              background: activeTab === t.id ? 'var(--accent)' : 'transparent',
              color:      activeTab === t.id ? '#fff' : 'var(--text-muted)',
            }}>{t.label}</button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Quick Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: '1rem' }}>
              {[
                { icon: '💳', label: 'Payments Made',    value: paidCount,    color: 'var(--accent-success)' },
                { icon: '📋', label: 'Open Complaints',  value: openComps,    color: 'var(--accent-danger)'  },
                { icon: '🍽️', label: 'Mess Present Days', value: presentDays, color: 'var(--accent-2)'       },
                { icon: '🏠', label: 'Room',              value: user?.roomId ? `#${user.roomId}` : 'N/A', color: 'var(--accent)' },
              ].map(s => (
                <div key={s.label} className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Recent Complaints */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0 }}>Recent Complaints</h3>
                <button className="btn btn-primary btn-sm" onClick={() => setComplaintOpen(true)}>+ New Complaint</button>
              </div>
              {loadingComp ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[1,2].map(i => <div key={i} style={{ height: 52, borderRadius: 8, background: 'var(--surface)', animation: 'shimmer 1.4s infinite' }} />)}
                </div>
              ) : compList.length === 0 ? (
                <div className="empty-state"><span className="empty-icon">📭</span><p>No complaints yet</p></div>
              ) : compList.slice(0,3).map(c => (
                <div key={c.complaintId} style={{
                  padding: '0.85rem', background: 'var(--surface)',
                  borderRadius: 'var(--radius-sm)', marginBottom: 8,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{c.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.category} · {formatDate(c.createdAt)}</div>
                  </div>
                  <span style={{
                    padding: '2px 10px', borderRadius: 100, fontSize: '0.72rem', fontWeight: 600,
                    ...( STATUS_COLOR[c.status] || { bg: 'var(--surface)', color: 'var(--text-muted)' }),
                    background: (STATUS_COLOR[c.status] || {}).bg,
                  }}>{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── FEES TAB ── */}
        {activeTab === 'fees' && (
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Fee Payment History</h3>
            {loadingPay ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[1,2,3].map(i => <div key={i} style={{ height: 56, borderRadius: 8, background: 'var(--surface)', animation: 'shimmer 1.4s infinite' }} />)}
              </div>
            ) : payList.length === 0 ? (
              <div className="empty-state"><span className="empty-icon">💳</span><p>No payment records found</p></div>
            ) : (
              <div className="table-shell">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Billing Month</th>
                      <th>Amount Due</th>
                      <th>Amount Paid</th>
                      <th>Balance</th>
                      <th>Method</th>
                      <th>Status</th>
                      <th>Paid On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payList.map(p => (
                      <tr key={p.paymentId}>
                        <td>{formatDate(p.billingMonth)}</td>
                        <td>{formatCurrency(p.amountDue)}</td>
                        <td>{formatCurrency(p.amountPaid)}</td>
                        <td style={{ color: p.balanceAfterPayment > 0 ? '#ef4444' : '#22c55e' }}>
                          {formatCurrency(p.balanceAfterPayment)}
                        </td>
                        <td>{p.paymentMethod}</td>
                        <td>
                          <span style={{
                            padding: '2px 10px', borderRadius: 100, fontSize: '0.72rem', fontWeight: 600,
                            background: (FEE_COLOR[p.paymentStatus] || {}).bg,
                            color:      (FEE_COLOR[p.paymentStatus] || {}).color,
                          }}>{p.paymentStatus}</span>
                        </td>
                        <td>{p.paidOn ? formatDate(p.paidOn) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── COMPLAINTS TAB ── */}
        {activeTab === 'complaints' && (
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>My Complaints</h3>
              <button className="btn btn-primary btn-sm" onClick={() => setComplaintOpen(true)}>+ New Complaint</button>
            </div>
            {loadingComp ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[1,2,3].map(i => <div key={i} style={{ height: 72, borderRadius: 8, background: 'var(--surface)', animation: 'shimmer 1.4s infinite' }} />)}
              </div>
            ) : compList.length === 0 ? (
              <div className="empty-state"><span className="empty-icon">📭</span><p>No complaints submitted yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {compList.map(c => (
                  <div key={c.complaintId} style={{
                    padding: '1rem 1.1rem', background: 'var(--surface)',
                    borderRadius: 'var(--radius-sm)',
                    borderLeft: `3px solid ${(STATUS_COLOR[c.status] || {}).color || 'var(--border)'}`,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {c.category} · {c.priority} Priority · {formatDate(c.createdAt)}
                        </div>
                      </div>
                      <span style={{
                        padding: '2px 10px', borderRadius: 100, fontSize: '0.72rem', fontWeight: 600, whiteSpace: 'nowrap', marginLeft: 8,
                        background: (STATUS_COLOR[c.status] || {}).bg,
                        color:      (STATUS_COLOR[c.status] || {}).color,
                      }}>{c.status}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.description}</p>
                    {c.resolutionNotes && (
                      <div style={{ marginTop: 8, padding: '0.5rem 0.75rem', background: 'rgba(34,197,94,0.08)', borderRadius: 6, fontSize: '0.78rem', color: '#22c55e' }}>
                        ✓ Resolution: {c.resolutionNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── MESS TAB ── */}
        {activeTab === 'mess' && (
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Mess Attendance</h3>
            {loadingMess ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 10 }}>
                {[1,2,3,4,5,6].map(i => <div key={i} style={{ height: 80, borderRadius: 8, background: 'var(--surface)', animation: 'shimmer 1.4s infinite' }} />)}
              </div>
            ) : messList.length === 0 ? (
              <div className="empty-state"><span className="empty-icon">🍽️</span><p>No mess attendance records found</p></div>
            ) : (
              <>
                {/* Summary */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                  {['Breakfast', 'Lunch', 'Dinner'].map(meal => {
                    const total   = messList.filter(m => m.mealType === meal).length;
                    const present = messList.filter(m => m.mealType === meal && m.attendanceStatus === 'Present').length;
                    return (
                      <div key={meal} style={{
                        flex: '1 1 150px', padding: '1rem', background: 'var(--surface)',
                        borderRadius: 'var(--radius-sm)', textAlign: 'center',
                      }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>
                          {meal === 'Breakfast' ? '🌅' : meal === 'Lunch' ? '☀️' : '🌙'}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--accent)' }}>{present}<span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/{total}</span></div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{meal}</div>
                      </div>
                    );
                  })}
                </div>
                {/* Table */}
                <div className="table-shell">
                  <table className="data-table">
                    <thead>
                      <tr><th>Date</th><th>Meal</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {messList.slice(0,20).map(m => (
                        <tr key={m.attendanceId}>
                          <td>{formatDate(m.attendanceDate)}</td>
                          <td>{m.mealType}</td>
                          <td>
                            <span style={{
                              padding: '2px 10px', borderRadius: 100, fontSize: '0.72rem', fontWeight: 600,
                              background: m.attendanceStatus === 'Present' ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                              color:      m.attendanceStatus === 'Present' ? '#22c55e' : '#ef4444',
                            }}>{m.attendanceStatus}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* New Complaint Modal */}
      <Modal isOpen={complaintOpen} onClose={() => setComplaintOpen(false)} title="Submit New Complaint">
        <form onSubmit={handleComplaintSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input name="title" className="form-input" placeholder="Brief issue title" required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select name="category" className="form-select" required>
                <option value="">Select</option>
                {['Electrical','Plumbing','Internet','Mess','Cleanliness','Water Purifier','Other'].map(c =>
                  <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select name="priority" className="form-select" required>
                <option value="Low">Low</option>
                <option value="Medium" selected>Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea name="description" className="form-textarea" placeholder="Describe the issue in detail..." required />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setComplaintOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <><span className="spinner" /> Submitting…</> : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
