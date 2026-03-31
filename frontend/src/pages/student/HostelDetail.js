import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { hostelAPI, roomAPI, ratingAPI, allocationAPI } from '../../services/api';
import { Building2, Star, MapPin, BedDouble, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function HostelDetail() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [hostel, setHostel]   = useState(null);
  const [rooms, setRooms]     = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [form, setForm]       = useState({ preferredRoomType: '', academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}` });

  useEffect(() => {
    Promise.all([
      hostelAPI.getById(id),
      roomAPI.getAvailableByHostel(id),
      ratingAPI.getByHostel(id),
    ]).then(([h, r, rt]) => {
      setHostel(h.data.data);
      setRooms(r.data.data || []);
      setRatings(rt.data.data || []);
    }).finally(() => setLoading(false));
  }, [id]);

  const apply = async (e) => {
    e.preventDefault(); setApplying(true);
    try {
      await allocationAPI.apply({ preferredHostelId: Number(id), preferredRoomType: form.preferredRoomType || null, academicYear: form.academicYear });
      toast.success('Application submitted!');
      navigate('/student/my-allocation');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally { setApplying(false); }
  };

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="spinner" /></div>;
  if (!hostel) return <div className="empty-state"><h3>Hostel not found</h3></div>;

  const avgRating = ratings.length ? (ratings.reduce((s, r) => s + r.stars, 0) / ratings.length).toFixed(1) : 0;

  return (
    <div>
      {/* Header */}
      <div style={{ background: hostel.hostelType === 'BOYS' ? 'linear-gradient(135deg,#3730a3,#4f46e5)' : 'linear-gradient(135deg,#7c3aed,#a855f7)', borderRadius: 16, padding: '28px 32px', color: 'white', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,.2)', color: 'white', marginBottom: 10 }}>{hostel.hostelType}</span>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{hostel.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, opacity: .85 }}><MapPin size={14} />{hostel.address}</div>
            <div style={{ marginTop: 8, display: 'flex', gap: 16, fontSize: '.875rem', opacity: .9 }}>
              <span>👤 Warden: {hostel.warden || '—'}</span>
              <span>📞 {hostel.wardenContact || '—'}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{hostel.availableRooms}</div>
            <div style={{ opacity: .8, fontSize: '.875rem' }}>rooms available</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, justifyContent: 'flex-end' }}>
              <Star size={14} style={{ color: '#fbbf24' }} fill="#fbbf24" />
              <span style={{ fontWeight: 700 }}>{avgRating}</span>
              <span style={{ opacity: .7 }}>({ratings.length})</span>
            </div>
          </div>
        </div>
        {hostel.description && <p style={{ marginTop: 14, opacity: .85, maxWidth: 600 }}>{hostel.description}</p>}
        {hostel.facilities && (
          <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {hostel.facilities.split(',').map(f => (
              <span key={f} style={{ background: 'rgba(255,255,255,.2)', padding: '3px 12px', borderRadius: 20, fontSize: '.78rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Check size={11} />{f.trim()}
              </span>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
        <div>
          {/* Available Rooms */}
          <div className="card mb-6">
            <div className="card-header"><span className="card-title">Available Rooms ({rooms.length})</span></div>
            <div style={{ padding: '0 0 8px' }}>
              {rooms.length === 0 ? (
                <div className="empty-state"><BedDouble size={36} /><h3>No rooms available</h3></div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Room</th><th>Type</th><th>Capacity</th><th>Slots</th><th>Rent</th><th>Amenities</th></tr></thead>
                    <tbody>
                      {rooms.map(r => (
                        <tr key={r.id}>
                          <td><strong>{r.roomNumber}</strong><div className="text-xs text-muted">{r.floor}</div></td>
                          <td><span className="badge badge-info">{r.roomType}</span></td>
                          <td>{r.capacity}</td>
                          <td><span style={{ color: '#10b981', fontWeight: 700 }}>{r.availableSlots} free</span></td>
                          <td>{r.monthlyRent ? `₹${r.monthlyRent.toLocaleString()}` : '—'}</td>
                          <td style={{ fontSize: '.75rem', color: '#64748b', maxWidth: 180 }}>{r.amenities || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Reviews */}
          <div className="card">
            <div className="card-header"><span className="card-title">Reviews ({ratings.length})</span></div>
            <div style={{ padding: '8px 24px 20px' }}>
              {ratings.length === 0 ? (
                <div className="empty-state"><Star size={36} /><h3>No reviews yet</h3></div>
              ) : ratings.slice(0, 5).map(r => (
                <div key={r.id} style={{ padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', gap: 3, marginBottom: 4 }}>
                    {[1,2,3,4,5].map(n => <Star key={n} size={14} fill={n <= r.stars ? '#fbbf24' : 'none'} color={n <= r.stars ? '#fbbf24' : '#d1d5db'} />)}
                  </div>
                  <div style={{ fontSize: '.875rem' }}>{r.comment || <em style={{ color: '#94a3b8' }}>No comment</em>}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Apply Form */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 20 }}>
            <div className="card-header"><span className="card-title">Apply for Room</span></div>
            <form className="card-body" onSubmit={apply}>
              <div className="form-group">
                <label className="form-label">Preferred Room Type</label>
                <select className="form-control" value={form.preferredRoomType} onChange={e => setForm(f => ({ ...f, preferredRoomType: e.target.value }))}>
                  <option value="">Any available</option>
                  {['SINGLE','DOUBLE','TRIPLE','DORMITORY'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Academic Year *</label>
                <input className="form-control" value={form.academicYear} onChange={e => setForm(f => ({ ...f, academicYear: e.target.value }))} required />
              </div>
              <div style={{ background: '#f0fdf4', borderRadius: 8, padding: 12, fontSize: '.8rem', color: '#166534', marginBottom: 16 }}>
                ✓ Room assigned automatically based on availability and your profile priority.
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={applying || hostel.availableRooms === 0}>
                {applying ? 'Submitting…' : hostel.availableRooms === 0 ? 'Join Waitlist' : 'Apply Now'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
