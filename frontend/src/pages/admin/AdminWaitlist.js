import React, { useEffect, useState } from 'react';
import { waitlistAPI } from '../../services/api';
import { Clock, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminWaitlist() {
  const [list, setList]     = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    waitlistAPI.getAll().then(r => setList(r.data.data || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <div>
      <div className="flex-between mb-6">
        <div>
          <h1 className="page-title">Waitlist</h1>
          <p className="page-subtitle">{list.length} students waiting</p>
        </div>
        <button className="btn btn-secondary" onClick={load}><RefreshCw size={15} /> Refresh</button>
      </div>

      <div className="card">
        {loading ? <div className="flex-center" style={{ height: 200 }}><div className="spinner" /></div> : (
          list.length === 0 ? (
            <div className="empty-state"><Clock size={48} /><h3>Waitlist is empty</h3><p>No students currently waiting</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>#</th><th>Student</th><th>Gender</th><th>Preferred Type</th>
                  <th>Priority Score</th><th>Applied</th><th>Status</th>
                </tr></thead>
                <tbody>
                  {list.map((w, i) => (
                    <tr key={w.id}>
                      <td><span style={{ fontWeight: 800, color: '#4f46e5' }}>{i + 1}</span></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{w.student?.fullName || '—'}</div>
                        <div className="text-xs text-muted">{w.student?.email}</div>
                      </td>
                      <td>{w.student?.gender || '—'}</td>
                      <td>{w.preferredRoomType || 'Any'}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress" style={{ width: 60 }}>
                            <div className="progress-bar" style={{ width: `${Math.min((w.priorityScore || 0) / 70 * 100, 100)}%`, background: '#4f46e5' }} />
                          </div>
                          <span className="text-sm">{w.priorityScore || 0}</span>
                        </div>
                      </td>
                      <td className="text-sm text-muted">{w.createdAt ? new Date(w.createdAt).toLocaleDateString() : '—'}</td>
                      <td><span className="badge badge-warning">{w.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
}
