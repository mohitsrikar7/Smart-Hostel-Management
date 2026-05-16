import { useState, useCallback } from 'react';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/context/ToastContext';
import { studentService } from '@/services/studentService';
import DataTable from '@/components/tables/DataTable';
import Modal from '@/components/ui/Modal';
import { feeStatusBadge, accountStatusBadge, formatDate } from '@/utils/formatters';

const STATUS_OPTS = ['active', 'pending', 'graduated', 'inactive'];
const FEE_OPTS    = ['Paid', 'Pending', 'Partial'];
const BLOCKS      = ['Block A', 'Block B', 'Block C', 'Block D', 'Block E'];

export default function StudentsPage() {
  const toast = useToast();
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatus]   = useState('');
  const [addOpen, setAddOpen]        = useState(false);
  const [submitting, setSubmitting]  = useState(false);
  const [deleteId, setDeleteId]      = useState(null);

  const dSearch = useDebounce(search, 300);

  const { data, loading, refetch } = useApi(() => studentService.getAll(1, 200), []);

  const students = (data?.items ?? data ?? []).filter(s => {
    const term = dSearch.toLowerCase();
    const matchSearch = !term
      || s.fullName?.toLowerCase().includes(term)
      || s.enrollmentNo?.toLowerCase().includes(term)
      || s.email?.toLowerCase().includes(term);
    const matchStatus = !statusFilter || s.accountStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAddStudent = useCallback(async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    setSubmitting(true);
    try {
      await studentService.create({
        enrollmentNo: fd.get('enrollmentNo'),
        fullName:     fd.get('fullName'),
        email:        fd.get('email'),
        phone:        fd.get('phone'),
        course:       fd.get('course'),
        guardianName: fd.get('guardianName'),
        guardianPhone:fd.get('guardianPhone'),
        gender:       fd.get('gender'),
        checkInDate:  fd.get('checkInDate'),
        blockName:    fd.get('blockName'),
        feeStatus:    fd.get('feeStatus') || 'Pending',
        accountStatus:fd.get('accountStatus') || 'pending',
        password:     fd.get('password'),
      });
      toast('Student registered successfully!', 'success');
      setAddOpen(false);
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [toast, refetch]);

  const handleDelete = useCallback(async () => {
    if (!deleteId) return;
    try {
      await studentService.delete(deleteId);
      toast('Student removed from the registry', 'success');
      setDeleteId(null);
      refetch();
    } catch (err) {
      toast(err.message, 'error');
    }
  }, [deleteId, toast, refetch]);

  const columns = [
    {
      key: 'fullName', label: 'Student',
      render: (v, row) => (
        <div className="student-name">
          <strong>{v}</strong>
          <span>{row.enrollmentNo}</span>
        </div>
      )
    },
    { key: 'blockName', label: 'Block' },
    { key: 'course',    label: 'Course' },
    {
      key: 'feeStatus', label: 'Fee Status',
      render: v => <span className={`badge ${feeStatusBadge(v)}`}>{v}</span>
    },
    {
      key: 'accountStatus', label: 'Status',
      render: v => <span className={`badge ${accountStatusBadge(v)}`}>{v}</span>
    },
    {
      key: 'studentId', label: 'Actions', sortable: false,
      render: (id) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => {
            studentService.updateStatus(id, 'active').then(refetch).catch(e => toast(e.message, 'error'));
          }}>Activate</button>
          <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(id)}>Remove</button>
        </div>
      )
    },
  ];

  return (
    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-toolbar">
        <div>
          <span className="eyebrow">Residents</span>
          <h2>Student Registry</h2>
        </div>
        <div className="toolbar-actions">
          <div className="search-field">
            <span className="search-icon">⌕</span>
            <input type="search" className="form-input"
              placeholder="Search by name or enrollment…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-select" style={{ minWidth: 140 }}
            value={statusFilter} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setAddOpen(true)}>+ Add Student</button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <DataTable columns={columns} data={students} loading={loading} pageSize={10} />
      </div>

      {/* Add Student Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Register New Student"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" form="addStudentForm" disabled={submitting}>
              {submitting ? <><span className="spinner" /> Saving…</> : 'Save Student'}
            </button>
          </>
        }
      >
        <form id="addStudentForm" onSubmit={handleAddStudent}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
          {[
            { name: 'fullName',     label: 'Full Name',      type: 'text',     span: 2, required: true },
            { name: 'enrollmentNo', label: 'Enrollment No',  type: 'text',     required: true },
            { name: 'email',        label: 'Email',          type: 'email',    required: true },
            { name: 'phone',        label: 'Phone',          type: 'tel',      required: true },
            { name: 'course',       label: 'Course',         type: 'text' },
            { name: 'guardianName', label: 'Guardian Name',  type: 'text' },
            { name: 'guardianPhone',label: 'Guardian Phone', type: 'tel' },
            { name: 'checkInDate',  label: 'Check-in Date',  type: 'date',     required: true },
            { name: 'password',     label: 'Password',       type: 'password', required: true, span: 2 },
          ].map(f => (
            <div key={f.name} className="form-group" style={f.span === 2 ? { gridColumn: '1/-1' } : {}}>
              <label className="form-label">{f.label}{f.required && ' *'}</label>
              <input name={f.name} type={f.type} className="form-input" required={f.required} />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Gender</label>
            <select name="gender" className="form-select">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Block</label>
            <select name="blockName" className="form-select" required>
              {BLOCKS.map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Fee Status</label>
            <select name="feeStatus" className="form-select">
              {FEE_OPTS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Remove Student"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete}>Yes, Remove</button>
          </>
        }
      >
        <p>This action permanently removes the student record. Are you sure you want to proceed?</p>
      </Modal>
    </div>
  );
}
