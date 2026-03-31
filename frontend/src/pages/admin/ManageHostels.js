import React, { useEffect, useState } from 'react';
import { hostelAPI } from '../../services/api';
import { Plus, Edit2, Trash2, Building2, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { name: '', address: '', description: '', hostelType: 'BOYS', totalRooms: '', facilities: '', warden: '', wardenContact: '' };

export default function ManageHostels() {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => hostelAPI.getAll().then(r => setHostels(r.data.data || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = h => { setEditing(h.id); setForm({ name: h.name, address: h.address, description: h.description || '', hostelType: h.hostelType, totalRooms: h.totalRooms || '', facilities: h.facilities || '', warden: h.warden || '', wardenContact: h.wardenContact || '' }); setModal(true); };

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const save = async e => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, totalRooms: Number(form.totalRooms) || 0 };
      if (editing) { await hostelAPI.update(editing, payload); toast.success('Hostel updated'); }
      else         { await hostelAPI.create(payload); toast.success('Hostel created'); }
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const remove = async id => {
    if (!window.confirm('Delete this hostel?')) return;
    try { await hostelAPI.delete(id); toast.success('Hostel deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="flex-between mb-6">
        <div><h1 className="page-title">Manage Hostels</h1><p className="page-subtitle">{hostels.length} hostels total</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Hostel</button>
      </div>

      <div className="hostel-grid">
        {hostels.map(h => (
          <div className="hostel-card" key={h.id}>
            <div className="hostel-card-header">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Building2 size={22} style={{ opacity: .8 }} />
                <span className={`badge ${h.hostelType === 'BOYS' ? 'badge-info' : 'badge-purple'}`}>{h.hostelType}</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: 10 }}>{h.name}</div>
              <div style={{ fontSize: '.8rem', opacity: .8, marginTop: 2 }}>{h.address}</div>
            </div>
            <div className="hostel-card-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 0', fontSize: '.82rem' }}>
                <div><span className="text-muted">Total Rooms:</span> <strong>{h.totalRooms || '—'}</strong></div>
                <div><span className="text-muted">Available:</span> <strong style={{ color: 'var(--success)' }}>{h.availableRooms}</strong></div>
                <div><span className="text-muted">Warden:</span> <strong>{h.warden || '—'}</strong></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Star size={12} style={{ color: '#fbbf24' }} />
                  <strong>{h.averageRating || 0}</strong>
                  <span className="text-muted">({h.ratingCount || 0})</span>
                </div>
              </div>
              {h.facilities && <div style={{ marginTop: 10, fontSize: '.78rem', color: '#64748b', borderTop: '1px solid #f1f5f9', paddingTop: 10 }}>{h.facilities}</div>}
            </div>
            <div className="hostel-card-footer">
              <span className={`badge ${h.active ? 'badge-success' : 'badge-muted'}`}>{h.active ? 'Active' : 'Inactive'}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(h)}><Edit2 size={13} /></button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(h.id)}><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hostels.length === 0 && (
        <div className="empty-state card"><Building2 size={48} /><h3>No hostels yet</h3><p>Click "Add Hostel" to get started</p></div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="card-title">{editing ? 'Edit Hostel' : 'Add New Hostel'}</h3>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Hostel Name *</label>
                    <input className="form-control" name="name" value={form.name} onChange={handle} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Type *</label>
                    <select className="form-control" name="hostelType" value={form.hostelType} onChange={handle}>
                      <option value="BOYS">Boys</option>
                      <option value="GIRLS">Girls</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Address *</label>
                  <input className="form-control" name="address" value={form.address} onChange={handle} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" name="description" rows={2} value={form.description} onChange={handle} />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Total Rooms</label>
                    <input className="form-control" name="totalRooms" type="number" value={form.totalRooms} onChange={handle} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Warden Name</label>
                    <input className="form-control" name="warden" value={form.warden} onChange={handle} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Warden Contact</label>
                    <input className="form-control" name="wardenContact" value={form.wardenContact} onChange={handle} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Facilities</label>
                    <input className="form-control" name="facilities" value={form.facilities} onChange={handle} placeholder="WiFi, Gym, …" />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
