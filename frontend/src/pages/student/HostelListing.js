import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { hostelAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Building2, Star, MapPin, Users } from 'lucide-react';

export default function HostelListing() {
  const { user } = useAuth();
  const [hostels, setHostels]   = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState({ type: 'ALL', avail: false, sort: 'name' });
  const [search, setSearch]     = useState('');

  useEffect(() => {
    hostelAPI.getAll().then(r => {
      const list = r.data.data || [];
      setHostels(list); setFiltered(list);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let list = [...hostels];
    if (filter.type !== 'ALL') list = list.filter(h => h.hostelType === filter.type);
    if (filter.avail) list = list.filter(h => h.availableRooms > 0);
    if (search) list = list.filter(h => h.name.toLowerCase().includes(search.toLowerCase()) || h.address.toLowerCase().includes(search.toLowerCase()));
    if (filter.sort === 'rating') list.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    else if (filter.sort === 'availability') list.sort((a, b) => b.availableRooms - a.availableRooms);
    else list.sort((a, b) => a.name.localeCompare(b.name));
    setFiltered(list);
  }, [hostels, filter, search]);

  const userGender = user?.gender;
  const suggestedType = userGender === 'FEMALE' ? 'GIRLS' : 'BOYS';

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="flex-between mb-6">
        <div><h1 className="page-title">Hostels</h1><p className="page-subtitle">{filtered.length} hostels found</p></div>
      </div>

      {/* Filters */}
      <div className="card mb-6" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input className="form-control" style={{ width: 220 }} placeholder="Search hostels…"
            value={search} onChange={e => setSearch(e.target.value)} />
          <div style={{ display: 'flex', gap: 6 }}>
            {['ALL','BOYS','GIRLS'].map(t => (
              <button key={t} onClick={() => setFilter(f => ({ ...f, type: t }))}
                className={`btn btn-sm ${filter.type === t ? 'btn-primary' : 'btn-secondary'}`}>{t}</button>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.875rem', cursor: 'pointer', fontWeight: 500 }}>
            <input type="checkbox" checked={filter.avail} onChange={e => setFilter(f => ({ ...f, avail: e.target.checked }))} />
            Available only
          </label>
          <select className="form-control" style={{ width: 150 }} value={filter.sort} onChange={e => setFilter(f => ({ ...f, sort: e.target.value }))}>
            <option value="name">Sort: Name</option>
            <option value="rating">Sort: Rating</option>
            <option value="availability">Sort: Availability</option>
          </select>
        </div>
      </div>

      {/* Suggestion banner */}
      <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: '.875rem', color: '#3730a3', display: 'flex', gap: 8, alignItems: 'center' }}>
        <span>💡</span>
        <span>Based on your profile, <strong>{suggestedType} hostels</strong> are recommended for you.</span>
      </div>

      <div className="hostel-grid">
        {filtered.map(h => (
          <div className="hostel-card" key={h.id}>
            <div className="hostel-card-header" style={{ background: h.hostelType === 'BOYS' ? 'linear-gradient(135deg,#3730a3,#4f46e5)' : 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <Building2 size={20} style={{ opacity: .7 }} />
                <span className="badge" style={{ background: 'rgba(255,255,255,.2)', color: 'white' }}>{h.hostelType}</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{h.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, fontSize: '.8rem', opacity: .85 }}>
                <MapPin size={12} />{h.address}
              </div>
            </div>
            <div className="hostel-card-body">
              {h.description && <p style={{ fontSize: '.83rem', color: '#64748b', marginBottom: 12, lineHeight: 1.5 }}>{h.description}</p>}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 0', fontSize: '.83rem' }}>
                <div><span className="text-muted">Available:</span> <strong style={{ color: h.availableRooms > 0 ? '#10b981' : '#ef4444' }}>{h.availableRooms} rooms</strong></div>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Star size={12} style={{ color: '#fbbf24' }} /> <strong>{h.averageRating || 0}</strong> <span className="text-muted">({h.ratingCount || 0})</span></div>
                <div><span className="text-muted">Warden:</span> {h.warden || '—'}</div>
                <div><Users size={12} style={{ display: 'inline', marginRight: 2 }} /><span className="text-muted">{h.totalRooms} total</span></div>
              </div>
              {h.facilities && (
                <div style={{ marginTop: 10, fontSize: '.75rem', color: '#94a3b8', background: '#f8fafc', borderRadius: 6, padding: '6px 10px' }}>
                  {h.facilities}
                </div>
              )}
            </div>
            <div className="hostel-card-footer">
              <span className={`badge ${h.availableRooms > 0 ? 'badge-success' : 'badge-danger'}`}>
                {h.availableRooms > 0 ? 'Rooms Available' : 'Full'}
              </span>
              <Link to={`/student/hostels/${h.id}`} className="btn btn-primary btn-sm">View Details</Link>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state card"><Building2 size={48} /><h3>No hostels found</h3><p>Try adjusting your filters</p></div>
      )}
    </div>
  );
}
