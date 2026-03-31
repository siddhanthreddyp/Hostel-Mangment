import React, { useEffect, useState, useCallback } from 'react';
import { allocationAPI } from '../../services/api';
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_BADGE = { PENDING: 'badge-warning', APPROVED: 'badge-success', REJECTED: 'badge-danger', CANCELLED: 'badge-muted', COMPLETED: 'badge-info' };
const STATUSES = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

export default function ManageAllocations() {
  const [allocs, setAllocs]   = useState([]);
  const [total, setTotal]     = useState(0);
  const [filter, setFilter]   = useState('ALL');
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    allocationAPI.getAll({ status: filter === 'ALL' ? undefined : filter, page, size: 15 })
      .then(r => { setAllocs(r.data.data.content || []); setTotal(r.data.data.totalElements || 0); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [filter, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(0); }, [filter]);

  const approve = async (id) => {
    const remarks = window.prompt('Remarks (optional):') ?? 'Approved';
    try { await allocationAPI.approve(id, remarks); toast.success('Approved!'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const reject = async (id) => {
    const remarks = window.prompt('Reason for rejection:') ?? 'Rejected';
    try { await allocationAPI.reject(id, remarks); toast.success('Rejected'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div className="flex-between mb-6">
        <div><h1 className="page-title">Allocations</h1><p className="page-subtitle">{total} total applications</p></div>
        <button className="btn btn-secondary" onClick={load}><RefreshCw size={15} /> Refresh</button>
      </div>

      <div className="filter-bar">
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>{s}</button>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="flex-center" style={{ height: 200 }}><div className="spinner" /></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Student</th><th>Hostel</th><th>Room</th><th>Year</th>
                <th>Status</th><th>Applied</th><th>Remarks</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {allocs.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>No applications found</td></tr>
                ) : allocs.map(a => (
                  <tr key={a.id}>
                    <td><div style={{ fontWeight: 600 }}>{a.studentName}</div><div className="text-xs text-muted">{a.studentEmail}</div></td>
                    <td>{a.hostelName}</td>
                    <td><span className="badge badge-info">{a.roomNumber}</span><div className="text-xs text-muted">{a.roomType}</div></td>
                    <td>{a.academicYear || '—'}</td>
                    <td><span className={`badge ${STATUS_BADGE[a.status]}`}>{a.status}</span></td>
                    <td className="text-sm text-muted">{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—'}</td>
                    <td className="text-sm text-muted" style={{ maxWidth: 140 }}>{a.adminRemarks || '—'}</td>
                    <td>
                      {a.status === 'PENDING' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => approve(a.id)}><CheckCircle size={13} /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => reject(a.id)}><XCircle size={13} /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {total > 15 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid #f1f5f9', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p - 1)} disabled={page === 0}>Prev</button>
            <span style={{ padding: '6px 12px', fontSize: '.875rem' }}>Page {page + 1}</span>
            <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p + 1)} disabled={(page + 1) * 15 >= total}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
