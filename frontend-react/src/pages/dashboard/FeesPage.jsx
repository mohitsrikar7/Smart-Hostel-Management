import { useState, useCallback } from 'react';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { paymentService } from '@/services/paymentService';
import Modal from '@/components/ui/Modal';
import DataTable from '@/components/tables/DataTable';
import { feeStatusBadge, formatCurrency, formatDate, formatMonth } from '@/utils/formatters';

const PAYMENT_METHODS = ['Cash', 'UPI', 'Net Banking', 'Cheque', 'NEFT'];

export default function FeesPage() {
  const toast = useToast();
  const [addOpen, setAddOpen]        = useState(false);
  const [submitting, setSubmitting]  = useState(false);

  const { data: rawData, loading, refetch } = useApi(() => paymentService.getAll(1, 100));
  const payments = rawData?.items ?? rawData ?? [];

  const totalDue  = payments.reduce((s, p) => s + (p.amountDue  || 0), 0);
  const totalPaid = payments.reduce((s, p) => s + (p.amountPaid || 0), 0);
  const pending   = payments.filter(p => p.paymentStatus === 'Pending' || p.paymentStatus === 'Partial').length;

  const handlePayment = useCallback(async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    setSubmitting(true);
    try {
      await paymentService.create({
        studentId:     parseInt(fd.get('studentId'), 10),
        billingMonth:  fd.get('billingMonth'),
        amountDue:     parseFloat(fd.get('amountDue')),
        amountPaid:    parseFloat(fd.get('amountPaid')),
        paymentMethod: fd.get('paymentMethod'),
        paymentStatus: fd.get('paymentStatus'),
      });
      toast('Payment recorded successfully!', 'success');
      setAddOpen(false);
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [toast, refetch]);

  const columns = [
    { key: 'studentName', label: 'Student' },
    {
      key: 'billingMonth', label: 'Billing Month',
      render: v => formatMonth(v),
    },
    {
      key: 'amountDue', label: 'Amount Due',
      render: v => formatCurrency(v),
    },
    {
      key: 'amountPaid', label: 'Amount Paid',
      render: v => <span style={{ color: 'var(--accent-success)', fontWeight: 600 }}>{formatCurrency(v)}</span>,
    },
    {
      key: 'paymentStatus', label: 'Status',
      render: v => <span className={`badge ${feeStatusBadge(v)}`}>{v}</span>,
    },
    { key: 'paymentMethod', label: 'Method' },
    {
      key: 'receiptNumber', label: 'Receipt',
      render: v => v ? <span style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{v}</span> : <span className="badge badge-muted">—</span>,
    },
  ];

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-toolbar">
        <div>
          <span className="eyebrow">Finance</span>
          <h2>Fee Management</h2>
        </div>
        <button className="btn btn-primary" onClick={() => setAddOpen(true)}>+ Record Payment</button>
      </div>

      {/* Summary cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div className="eyebrow">Total Due</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: 6, color: 'var(--accent-danger)' }}>
            {formatCurrency(totalDue)}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div className="eyebrow">Total Collected</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: 6, color: 'var(--accent-success)' }}>
            {formatCurrency(totalPaid)}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div className="eyebrow">Pending Records</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: 6, color: 'var(--accent-warning)' }}>
            {pending}
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <DataTable columns={columns} data={payments} loading={loading} pageSize={10} emptyMessage="No payment records" />
      </div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Record Fee Payment"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" form="paymentForm" disabled={submitting}>
              {submitting ? <><span className="spinner" /> Saving…</> : 'Record Payment'}
            </button>
          </>
        }
      >
        <form id="paymentForm" onSubmit={handlePayment}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label className="form-label">Student ID *</label>
            <input name="studentId" type="number" className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Billing Month *</label>
            <input name="billingMonth" type="month" className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Payment Method *</label>
            <select name="paymentMethod" className="form-select" required>
              {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Amount Due ₹ *</label>
            <input name="amountDue" type="number" step="0.01" className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Amount Paid ₹ *</label>
            <input name="amountPaid" type="number" step="0.01" className="form-input" required />
          </div>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label className="form-label">Payment Status</label>
            <select name="paymentStatus" className="form-select">
              {['Paid', 'Pending', 'Partial'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
