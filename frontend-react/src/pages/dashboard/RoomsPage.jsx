import { useState, useCallback } from 'react';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { roomService } from '@/services/roomService';
import Modal from '@/components/ui/Modal';
import { occupancyPercent } from '@/utils/formatters';

const BLOCKS = ['Block A', 'Block B', 'Block C', 'Block D', 'Block E'];

export default function RoomsPage() {
  const toast = useToast();
  const [blockFilter, setBlock] = useState('');
  const [allocOpen, setAllocOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data: rawData, loading, refetch } = useApi(
    () => roomService.getAll(1, 100, blockFilter || undefined),
    [blockFilter]
  );

  const rooms = rawData?.items ?? rawData ?? [];

  const handleAllocate = useCallback(async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const roomId    = parseInt(fd.get('roomId'), 10);
    const studentId = parseInt(fd.get('studentId'), 10);
    setSubmitting(true);
    try {
      await roomService.allocate(roomId, studentId);
      toast(`Room allocation confirmed!`, 'success');
      setAllocOpen(false);
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [toast, refetch]);

  const getStatusStyle = (occupied, capacity) => {
    const pct = occupancyPercent(occupied, capacity);
    if (pct >= 100) return { color: 'var(--accent-danger)',  label: 'Full',      badgeClass: 'badge-danger' };
    if (pct >= 80)  return { color: 'var(--accent-warning)', label: 'Nearly Full',badgeClass: 'badge-warning' };
    return { color: 'var(--accent-success)', label: 'Available', badgeClass: 'badge-success' };
  };

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-toolbar">
        <div>
          <span className="eyebrow">Allocation</span>
          <h2>Room Management</h2>
        </div>
        <div className="toolbar-actions">
          <select className="form-select" style={{ minWidth: 160 }}
            value={blockFilter} onChange={e => setBlock(e.target.value)}>
            <option value="">All Blocks</option>
            {BLOCKS.map(b => <option key={b}>{b}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setAllocOpen(true)}>+ Allocate Room</button>
        </div>
      </div>

      {loading ? (
        <div className="room-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton skeleton-card" style={{ borderRadius: 'var(--radius)' }} />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <div className="empty-state glass-panel">
          <div className="empty-icon">🏠</div>
          <p>No rooms found {blockFilter && `in ${blockFilter}`}</p>
        </div>
      ) : (
        <div className="room-grid">
          {rooms.map(room => {
            const pct = occupancyPercent(room.currentOccupancy, room.capacity);
            const status = getStatusStyle(room.currentOccupancy, room.capacity);
            return (
              <article key={room.roomId} className="glass-panel elevate" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{room.roomNumber}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{room.roomType}</div>
                  </div>
                  <span className={`badge ${status.badgeClass}`}>{status.label}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                  {room.blockName} • Floor {room.floorNo}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 6 }}>
                  <span>{room.currentOccupancy}/{room.capacity} occupied</span>
                  <span style={{ color: status.color, fontWeight: 600 }}>{pct}%</span>
                </div>
                <div className="meter">
                  <div className="meter-fill" style={{ width: `${pct}%`, background: status.color }} />
                </div>
                {room.monthlyFee > 0 && (
                  <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    ₹{room.monthlyFee.toLocaleString('en-IN')}/month
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal isOpen={allocOpen} onClose={() => setAllocOpen(false)} title="Allocate Room"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setAllocOpen(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" form="allocForm" disabled={submitting}>
              {submitting ? <><span className="spinner" /> Allocating…</> : 'Confirm Allocation'}
            </button>
          </>
        }
      >
        <form id="allocForm" onSubmit={handleAllocate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Room ID *</label>
            <input name="roomId" type="number" className="form-input" placeholder="Room ID" required />
          </div>
          <div className="form-group">
            <label className="form-label">Student ID *</label>
            <input name="studentId" type="number" className="form-input" placeholder="Student ID" required />
          </div>
        </form>
      </Modal>
    </div>
  );
}
