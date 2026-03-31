import React, { useEffect, useState } from 'react';
import { allocationAPI, waitlistAPI } from '../../services/api';
import { Link } from 'react-router-dom';
import { Home, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MyAllocation() {
  const [allocation, setAllocation] = useState(null);
  const [history, setHistory]       = useState([]);
  const [waitlist, setWaitlist]     = useState(null);
  const [loading, setLoading]       = useState(true);

  const STATUS_ICON  = { APPROVED: CheckCircle, PENDING: Clock, REJECTED: XCircle, CANCELLED: XCircle };
  const STATUS_COLOR = { APPROVED: '#10b981', PENDING: '#f59e0b', REJECTED: '#ef4444', CANCELLED: '#94a3b8' };
  const STATUS_BADGE = { APPROVED: 'badge-success', PENDING: 'badge-warning', REJECTED: 'badge-danger', CANCELLED: 'badge-muted', COMPLETED: 'badge-info' };

  useEffect(() => {
    Promise.allSettled([
      allocationAPI.getMy(),
      allocationAPI.getMyHistory(),
      waitlistAPI.getMy(),
    ]).then(([a, h, w]) => {
      if (a.status === 'fulfilled') setAllocation(a.value.data.data);
      if (h.status === 'fulfilled') setHistory(h.value.data.data || []);
      if (w.status === 'fulfilled') setWaitlist(w.value.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const cancelAlloc = async () => {
    if (!window.confirm('Cancel your allocation?')) return;
    try {
      await allocationAPI.cancel(allocation.id);
      toast.success('Allocation cancelled');
      setAllocation(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const leaveWaitlist = async () => {
    if (!window.confirm('Remove yourself from waitlist?')) return;
    try { await waitlistAPI.removeMe(); toast.success('Removed from waitlist'); setWaitlist(null); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="spinner" /></div>;

  const StatusIcon = allocation ? (STATUS_ICON[allocation.status] || Home) : Home;

  return (
    <div>
      <div className="mb-6"><h1 className="page-title">My Room</h1><p className="page-subtitle">Your current allocation status</p></div>

      {/* Main allocation card */}
      {allocation ? (
        <div className="card mb-6">
          <div style={{ padding: '28px 32px', background: `linear-gradient(135deg,${STATUS_COLOR[allocation.status]}22,${STATUS_COLOR[allocation.status]}08)`, borderBottom: '1px solid #f1f5f9', borderRadius: '12px 12px 0 0' }}>
            <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: `${STATUS_COLOR[allocation.status]}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <StatusIcon size={30} color={STATUS_COLOR[allocation.status]} />
              </div>
              <div style={{ flex: 1 }}>
                <span className={`badge ${STATUS_BADGE[allocation.status]}`} style={{ marginBottom: 8 }}>{allocation.status}</span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Room {allocation.roomNumber}</h2>
                <div style={{ color: '#64748b', marginTop: 4 }}>{allocation.hostelName} • {allocation.roomType}</div>
              </div>
              {(allocation.status === 'PENDING' || allocation.status === 'APPROVED') && (
                <button className="btn btn-danger btn-sm" onClick={cancelAlloc}>Cancel</button>
              )}
            </div>
          </div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
              {[
                { label: 'Hostel', value: allocation.hostelName },
                { label: 'Room Number', value: allocation.roomNumber },
                { label: 'Room Type', value: allocation.roomType },
                { label: 'Academic Year', value: allocation.academicYear },
                { label: 'Allocation Date', value: allocation.allocationDate ? new Date(allocation.allocationDate).toLocaleDateString() : '—' },
                { label: 'Check-in Date', value: allocation.checkInDate ? new Date(allocation.checkInDate).toLocaleDateString() : '—' },
              ].map(d => (
                <div key={d.label} style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 14px' }}>
                  <div style={{ fontSize: '.7rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 4 }}>{d.label}</div>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{d.value || '—'}</div>
                </div>
              ))}
            </div>
            {allocation.adminRemarks && (
              <div style={{ marginTop: 16, background: '#f0fdf4', borderRadius: 8, padding: '12px 14px' }}>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: '#166534', marginBottom: 4 }}>ADMIN REMARKS</div>
                <div style={{ fontSize: '.875rem' }}>{allocation.adminRemarks}</div>
              </div>
            )}
          </div>
        </div>
      ) : waitlist ? (
        <div className="card mb-6">
          <div style={{ padding: '28px 32px', background: '#fffbeb', borderBottom: '1px solid #fef3c7', borderRadius: '12px 12px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Clock size={30} color="#f59e0b" />
              </div>
              <div>
                <div style={{ fontSize: '.8rem', fontWeight: 700, color: '#92400e', marginBottom: 4 }}>ON WAITLIST</div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f59e0b' }}>Position #{waitlist.position}</div>
                <div style={{ color: '#92400e', fontSize: '.875rem' }}>Applied {waitlist.appliedAt ? new Date(waitlist.appliedAt).toLocaleDateString() : '—'}</div>
              </div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={leaveWaitlist}>Leave Waitlist</button>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', background: '#fff7ed', borderRadius: 8, padding: 16 }}>
              <AlertTriangle size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: '.875rem' }}>
                You'll be automatically allocated a room when one becomes available. We process the waitlist in priority order (year of study + CGPA + application date). You'll be notified immediately upon allocation.
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card mb-6" style={{ padding: '40px 32px', textAlign: 'center' }}>
          <Home size={48} style={{ color: '#cbd5e1', margin: '0 auto 16px' }} />
          <h3 style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: 8 }}>No Active Allocation</h3>
          <p style={{ color: '#64748b', marginBottom: 20 }}>You haven't applied for a room yet. Browse available hostels and apply now.</p>
          <Link to="/student/hostels" className="btn btn-primary">Browse Hostels</Link>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="card">
          <div className="card-header"><span className="card-title">Allocation History</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Hostel</th><th>Room</th><th>Year</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {history.map(a => (
                  <tr key={a.id}>
                    <td>{a.hostelName}</td>
                    <td>{a.roomNumber}</td>
                    <td>{a.academicYear || '—'}</td>
                    <td><span className={`badge ${STATUS_BADGE[a.status]}`}>{a.status}</span></td>
                    <td className="text-sm text-muted">{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
