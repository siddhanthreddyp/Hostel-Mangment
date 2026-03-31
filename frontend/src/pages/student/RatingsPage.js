import React, { useEffect, useState } from 'react';
import { hostelAPI, ratingAPI } from '../../services/api';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {[1,2,3,4,5].map(n => (
        <Star key={n} size={28} fill={(hover || value) >= n ? '#fbbf24' : 'none'}
          color={(hover || value) >= n ? '#fbbf24' : '#d1d5db'}
          style={{ cursor: 'pointer', transition: 'transform .15s' }}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)} />
      ))}
    </div>
  );
}

export default function RatingsPage() {
  const [hostels, setHostels]   = useState([]);
  const [selHostel, setSelHostel] = useState(null);
  const [ratings, setRatings]   = useState([]);
  const [summary, setSummary]   = useState(null);
  const [form, setForm]         = useState({ stars: 0, comment: '', category: 'OVERALL' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { hostelAPI.getAll().then(r => setHostels(r.data.data || [])); }, []);

  useEffect(() => {
    if (!selHostel) return;
    ratingAPI.getByHostel(selHostel).then(r => setRatings(r.data.data || []));
    ratingAPI.getSummary(selHostel).then(r => setSummary(r.data.data));
  }, [selHostel]);

  const submit = async e => {
    e.preventDefault();
    if (!selHostel) { toast.error('Select a hostel'); return; }
    if (!form.stars) { toast.error('Please select a star rating'); return; }
    setSubmitting(true);
    try {
      await ratingAPI.add(selHostel, form);
      toast.success('Review submitted!');
      ratingAPI.getByHostel(selHostel).then(r => setRatings(r.data.data || []));
      ratingAPI.getSummary(selHostel).then(r => setSummary(r.data.data));
      setForm({ stars: 0, comment: '', category: 'OVERALL' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      <div className="mb-6"><h1 className="page-title">Ratings & Reviews</h1><p className="page-subtitle">Share your hostel experience</p></div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20 }}>
        {/* Reviews list */}
        <div>
          {/* Hostel picker */}
          <div className="card mb-6" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span className="form-label" style={{ marginBottom: 0 }}>Select Hostel:</span>
              {hostels.map(h => (
                <button key={h.id} onClick={() => setSelHostel(h.id)}
                  className={`btn btn-sm ${selHostel === h.id ? 'btn-primary' : 'btn-secondary'}`}>{h.name}</button>
              ))}
            </div>
          </div>

          {/* Rating summary */}
          {summary && selHostel && (
            <div style={{ background: 'linear-gradient(135deg,#fffbeb,#fef3c7)', border: '1px solid #fde68a', borderRadius: 12, padding: '20px 24px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: '#f59e0b', lineHeight: 1 }}>{summary.averageRating || 0}</div>
                <div style={{ display: 'flex', gap: 2, justifyContent: 'center', margin: '4px 0' }}>
                  {[1,2,3,4,5].map(n => <Star key={n} size={14} fill={n <= Math.round(summary.averageRating) ? '#fbbf24' : 'none'} color={n <= Math.round(summary.averageRating) ? '#fbbf24' : '#d1d5db'} />)}
                </div>
                <div style={{ fontSize: '.8rem', color: '#92400e' }}>{summary.totalRatings} reviews</div>
              </div>
              <div style={{ fontSize: '.875rem', color: '#78350f' }}>
                Based on {summary.totalRatings} student reviews. Ratings cover cleanliness, food quality, staff helpfulness, and overall experience.
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="card">
            <div className="card-header"><span className="card-title">All Reviews</span></div>
            <div style={{ padding: '0 24px 16px' }}>
              {!selHostel ? (
                <div className="empty-state"><Star size={36} /><h3>Select a hostel</h3><p>Choose a hostel above to view reviews</p></div>
              ) : ratings.length === 0 ? (
                <div className="empty-state"><Star size={36} /><h3>No reviews yet</h3><p>Be the first to review this hostel!</p></div>
              ) : ratings.map(r => (
                <div key={r.id} style={{ padding: '16px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: 3 }}>
                      {[1,2,3,4,5].map(n => <Star key={n} size={14} fill={n <= r.stars ? '#fbbf24' : 'none'} color={n <= r.stars ? '#fbbf24' : '#d1d5db'} />)}
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      {r.category && <span className="badge badge-info" style={{ fontSize: '.65rem' }}>{r.category}</span>}
                      <span className="text-xs text-muted">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                  {r.comment && <div style={{ marginTop: 8, fontSize: '.875rem', color: '#374151' }}>{r.comment}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Submit review */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 20 }}>
            <div className="card-header"><span className="card-title">Write a Review</span></div>
            <form className="card-body" onSubmit={submit}>
              <div className="form-group">
                <label className="form-label">Select Hostel *</label>
                <select className="form-control" value={selHostel || ''} onChange={e => setSelHostel(e.target.value)}>
                  <option value="">Choose hostel…</option>
                  {hostels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Your Rating *</label>
                <StarRating value={form.stars} onChange={v => setForm(f => ({ ...f, stars: v }))} />
                <div style={{ fontSize: '.75rem', color: '#94a3b8', marginTop: 4 }}>
                  {['','Poor','Fair','Good','Very Good','Excellent'][form.stars]}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {['OVERALL','FOOD','CLEANLINESS','STAFF','FACILITIES','SAFETY'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Your Review</label>
                <textarea className="form-control" rows={4} value={form.comment}
                  onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                  placeholder="Share your experience…" maxLength={1000} />
                <div style={{ fontSize: '.72rem', color: '#94a3b8', marginTop: 3 }}>{form.comment.length}/1000</div>
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={submitting || !form.stars}>
                {submitting ? 'Submitting…' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
