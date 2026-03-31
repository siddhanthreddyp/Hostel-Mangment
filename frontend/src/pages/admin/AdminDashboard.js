import React, { useEffect, useState } from 'react';
import { dashboardAPI, allocationAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Building2, BedDouble, Users, ClipboardList, Clock, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardAPI.getAdminStats(),
      allocationAPI.getAll({ status: 'PENDING', size: 5 }),
    ]).then(([s, a]) => {
      setStats(s.data.data);
      setPending(a.data.data.content || []);
    }).catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const handleApprove = async (id) => {
    try {
      await allocationAPI.approve(id, 'Approved by admin');
      toast.success('Allocation approved');
      setPending(p => p.filter(x => x.id !== id));
      setStats(s => s ? { ...s, pendingApplications: s.pendingApplications - 1, approvedAllocations: s.approvedAllocations + 1 } : s);
    } catch { toast.error('Failed to approve'); }
  };

  const handleReject = async (id) => {
    try {
      await allocationAPI.reject(id, 'Rejected by admin');
      toast.success('Allocation rejected');
      setPending(p => p.filter(x => x.id !== id));
      setStats(s => s ? { ...s, pendingApplications: s.pendingApplications - 1 } : s);
    } catch { toast.error('Failed to reject'); }
  };

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="spinner" /></div>;

  const occupancyData = stats ? [
    { name: 'Occupied', value: Number(stats.totalOccupied) || 0 },
    { name: 'Available', value: Number(stats.totalCapacity - stats.totalOccupied) || 0 },
  ] : [];

  const statCards = [
    { label: 'Total Hostels',    value: stats?.totalHostels    || 0, icon: Building2,     cls: 'indigo' },
    { label: 'Total Rooms',      value: stats?.totalRooms      || 0, icon: BedDouble,     cls: 'cyan'   },
    { label: 'Total Students',   value: stats?.totalStudents   || 0, icon: Users,         cls: 'green'  },
    { label: 'Pending Apps',     value: stats?.pendingApplications || 0, icon: ClipboardList, cls: 'amber' },
    { label: 'Approved',         value: stats?.approvedAllocations || 0, icon: CheckCircle, cls: 'green' },
    { label: 'On Waitlist',      value: stats?.waitlistCount   || 0, icon: Clock,         cls: 'purple' },
  ];

  return (
    <div>
      <div className="flex-between mb-6">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.fullName} 👋</p>
        </div>
        <div style={{ fontSize: '.8rem', color: '#64748b', background: '#f1f5f9', padding: '6px 14px', borderRadius: 20 }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.cls}`}><s.icon size={22} /></div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, marginBottom: 20 }}>
        {/* Occupancy Bar Chart */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Occupancy Overview</span>
            <span className="badge badge-info">{stats?.occupancyRate || 0}% Occupied</span>
          </div>
          <div className="card-body">
            <div style={{ marginBottom: 12 }}>
              <div className="flex-between text-sm text-muted mb-4" style={{ marginBottom: 8 }}>
                <span>Overall Occupancy</span>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>{stats?.totalOccupied || 0} / {stats?.totalCapacity || 0}</span>
              </div>
              <div className="progress">
                <div className="progress-bar" style={{ width: `${stats?.occupancyRate || 0}%`, background: 'var(--primary)' }} />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[
                { name: 'Capacity', value: stats?.totalCapacity || 0, fill: '#e0e7ff' },
                { name: 'Occupied', value: stats?.totalOccupied || 0, fill: '#4f46e5' },
                { name: 'Pending', value: stats?.pendingApplications || 0, fill: '#f59e0b' },
                { name: 'Waitlist', value: stats?.waitlistCount || 0, fill: '#8b5cf6' },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {[{ fill: '#e0e7ff' },{ fill: '#4f46e5' },{ fill: '#f59e0b' },{ fill: '#8b5cf6' }].map((c, i) => (
                    <Cell key={i} fill={c.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div className="card-header"><span className="card-title">Room Status</span></div>
          <div className="card-body flex-center" style={{ flexDirection: 'column' }}>
            <PieChart width={200} height={180}>
              <Pie data={occupancyData} cx={100} cy={90} innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                <Cell fill="#4f46e5" />
                <Cell fill="#e0e7ff" />
              </Pie>
              <Tooltip />
            </PieChart>
            <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
              {occupancyData.map((d, i) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.8rem' }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: i === 0 ? '#4f46e5' : '#e0e7ff' }} />
                  <span>{d.name}: <strong>{d.value}</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pending Applications */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Pending Applications</span>
          <span className="badge badge-warning">{pending.length} pending</span>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {pending.length === 0 ? (
            <div className="empty-state"><CheckCircle size={40} /><h3>All caught up!</h3><p>No pending applications</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Student</th><th>Hostel</th><th>Room</th><th>Applied</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {pending.map(a => (
                    <tr key={a.id}>
                      <td><div style={{ fontWeight: 600 }}>{a.studentName}</div><div className="text-xs text-muted">{a.studentEmail}</div></td>
                      <td>{a.hostelName}</td>
                      <td><span className="badge badge-info">{a.roomNumber}</span></td>
                      <td className="text-sm text-muted">{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleApprove(a.id)}><CheckCircle size={13} /> Approve</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReject(a.id)}><XCircle size={13} /> Reject</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
