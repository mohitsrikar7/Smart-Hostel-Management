import { useState, useCallback } from 'react';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { complaintService } from '@/services/complaintService';
import Modal from '@/components/ui/Modal';
import { complaintPriorityBadge, complaintStatusBadge, formatDate } from '@/utils/formatters';

const STATUS_OPTS = ['Open', 'In Progress', 'Resolved', 'Closed'];

export default function ComplaintsPage() {
  const toast = useToast();
  const [statusFilter, setStatus] = useState('');
  const [updateId, setUpdateId]   = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { data: rawData, loading, refetch } = useApi(
    () => complaintService.getAll(1, 100, statusFilter || undefined),
    [statusFilter]
  );

  const complaints = rawData?.items ?? rawData ?? [];

  const handleUpdateStatus = useCallback(async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    setSubmitting(true);
    try {
      await complaintService.updateStatus(updateId, {
        status: fd.get('status'),
        resolutionNotes: fd.get('resolutionNotes') || null,
        resolvedByAdminId: null,
      });
      toast('Complaint status updated!', 'success');
      setUpdateId(null);
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [updateId, toast, refetch]);

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-toolbar">
        <div>
          <span className="eyebrow">Issue Desk</span>
          <h2>Complaint Resolution</h2>
        </div>
        <div className="toolbar-actions">
          <select className="form-select" style={{ minWidth: 160 }}
            value={statusFilter} onChange={e => setStatus(e.target.value)}>
            <option value="">All Complaints</option>
            {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="complaint-list">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 100, borderRadius: 'var(--radius)' }} />
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div className="empty-state glass-panel"><div className="empty-icon">✅</div><p>No complaints found</p></div>
      ) : (
        <div className="complaint-list">
          {complaints.map(c => (
            <article key={c.complaintId} className="glass-panel elevate" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.875rem' }}>{c.complaintCode}</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>·</span>
                    <span style={{ fontSize: '0.875rem' }}>{c.title}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {c.studentName} · {c.category} · {formatDate(c.createdAt)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                  <span className={`badge ${complaintPriorityBadge(c.priority)}`}>{c.priority}</span>
                  <span className={`badge ${complaintStatusBadge(c.status)}`}>{c.status}</span>
                </div>
              </div>
              {c.description && <p style={{ fontSize: '0.82rem', marginBottom: 10 }}>{c.description}</p>}
              {c.resolutionNotes && (
                <div style={{
                  padding: '0.5rem 0.75rem',
                  background: 'var(--surface)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem',
                  borderLeft: '3px solid var(--accent-success)',
                  marginBottom: 10,
                }}>
                  <strong>Resolution:</strong> {c.resolutionNotes}
                </div>
              )}
              <button className="btn btn-ghost btn-sm" onClick={() => setUpdateId(c.complaintId)}>
                Update Status
              </button>
            </article>
          ))}
        </div>
      )}

      <Modal isOpen={!!updateId} onClose={() => setUpdateId(null)} title="Update Complaint Status"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setUpdateId(null)}>Cancel</button>
            <button className="btn btn-primary" type="submit" form="updateComplaintForm" disabled={submitting}>
              {submitting ? <><span className="spinner" /> Updating…</> : 'Apply Update'}
            </button>
          </>
        }
      >
        <form id="updateComplaintForm" onSubmit={handleUpdateStatus}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">New Status</label>
            <select name="status" className="form-select" required>
              {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Resolution Notes (optional)</label>
            <textarea name="resolutionNotes" className="form-textarea"
              placeholder="Describe the resolution or next steps…" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
