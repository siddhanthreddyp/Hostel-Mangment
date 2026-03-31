import React, { useEffect, useState } from 'react';
import { allocationAPI, waitlistAPI, hostelAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Home, Building2, Clock, CheckCircle, ArrowRight, UtensilsCrossed, Star } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [allocation, setAllocation] = useState(null);
  const [waitlist, setWaitlist]     = useState(null);
  const [hostels, setHostels]       = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    Promise.allSettled([
      allocationAPI.getMy(),
      waitlistAPI.getMy(),
      hostelAPI.getAll(),
    ]).then(([a, w, h]) => {
      if (a.status === 'fulfilled') setAllocation(a.value.data.data);
      if (w.status === 'fulfilled') setWaitlist(w.value.data.data);
      if (h.status === 'fulfilled') setHostels((h.value.data.data || []).slice(0, 3));
    }).finally(() => setLoading(false));
  }, []);

  const STATUS_COLOR = { PENDING: '#f59e0b', APPROVED: '#10b981', REJECTED: '#ef4444', CANCELLED: '#94a3b8' };
  const STATUS_BG    = { PENDING: '#fffbeb', APPROVED: '#f0fdf4', REJECTED: '#fef2f2', CANCELLED: '#f8fafc' };

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="spinner" /></div>;

  return (
    <div>
      {/* Welcome */}
      <div style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)', borderRadius: 16, padding: '28px 32px', color: 'white', marginBottom: 28 }}>
        <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>Welcome back, {user?.fullName?.split(' ')[0]}! 👋</div>
        <div style={{ opacity: .85, marginTop: 4 }}>{user?.department && `${user.department} • `}Year {user?.yearOfStudy || '—'} • CGPA {user?.cgpa || '—'}</div>
        <div style={{ marginTop: 18, display: 'flex', gap: 10 }}>
          <Link to="/student/hostels" className="btn" style={{ background: 'rgba(255,255,255,.2)', color: 'white', border: '1px solid rgba(255,255,255,.3)' }}>
            Browse Hostels <ArrowRight size={14} />
          </Link>
          {!allocation && !waitlist && (
            <Link to="/student/hostels" className="btn" style={{ background: 'white', color: '#4f46e5' }}>
              Apply for Room
            </Link>
          )}
        </div>
      </div>

      {/* Allocation Status Card */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 24 }}>
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: allocation ? STATUS_BG[allocation.status] : '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Home size={22} color={allocation ? STATUS_COLOR[allocation.status] : '#10b981'} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '.8rem', color: '#64748b', fontWeight: 600, marginBottom: 4 }}>ROOM STATUS</div>
                {allocation ? (
                  <>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{allocation.roomNumber} — {allocation.hostelName}</div>
                    <div style={{ fontSize: '.85rem', color: '#64748b', marginTop: 2 }}>{allocation.roomType}</div>
                    <span className={`badge mt-4 ${allocation.status === 'APPROVED' ? 'badge-success' : allocation.status === 'PENDING' ? 'badge-warning' : 'badge-danger'}`} style={{ marginTop: 8, display: 'inline-flex' }}>
                      {allocation.status}
                    </span>
                  </>
                ) : (
                  <>
                    <div style={{ fontWeight: 700, color: '#94a3b8' }}>No allocation yet</div>
                    <Link to="/student/hostels" style={{ fontSize: '.82rem', color: '#4f46e5', fontWeight: 600, display: 'inline-block', marginTop: 6 }}>Apply now →</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: waitlist ? '#fffbeb' : '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock size={22} color={waitlist ? '#f59e0b' : '#94a3b8'} />
              </div>
              <div>
                <div style={{ fontSize: '.8rem', color: '#64748b', fontWeight: 600, marginBottom: 4 }}>WAITLIST</div>
                {waitlist ? (
                  <>
                    <div style={{ fontWeight: 800, fontSize: '1.5rem', color: '#f59e0b' }}>#{waitlist.position}</div>
                    <div style={{ fontSize: '.82rem', color: '#64748b' }}>in queue</div>
                  </>
                ) : (
                  <div style={{ fontWeight: 600, color: '#94a3b8' }}>Not on waitlist</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { to: '/student/hostels',     icon: Building2,       label: 'Browse Hostels',  color: '#4f46e5', bg: '#eef2ff' },
          { to: '/student/food-menu',   icon: UtensilsCrossed, label: 'Today\'s Menu',   color: '#0891b2', bg: '#ecfeff' },
          { to: '/student/ratings',     icon: Star,            label: 'Rate Hostel',     color: '#f59e0b', bg: '#fffbeb' },
        ].map(l => (
          <Link to={l.to} key={l.to} style={{ background: l.bg, borderRadius: 12, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', border: `1px solid ${l.bg}`, transition: 'transform .2s' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
            <l.icon size={22} color={l.color} />
            <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '.9rem' }}>{l.label}</span>
          </Link>
        ))}
      </div>

      {/* Available Hostels Preview */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Available Hostels</span>
          <Link to="/student/hostels" style={{ fontSize: '.82rem', color: '#4f46e5', fontWeight: 600 }}>View all →</Link>
        </div>
        <div style={{ padding: '0 24px 20px' }}>
          {hostels.length === 0 ? (
            <div className="empty-state"><Building2 size={36} /><h3>No hostels available</h3></div>
          ) : hostels.map(h => (
            <div key={h.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{h.name}</div>
                <div className="text-xs text-muted">{h.hostelType} • {h.availableRooms} rooms available</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#fbbf24', fontSize: '.875rem' }}>★ {h.averageRating || 0}</span>
                <Link to={`/student/hostels/${h.id}`} className="btn btn-outline btn-sm">View</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
