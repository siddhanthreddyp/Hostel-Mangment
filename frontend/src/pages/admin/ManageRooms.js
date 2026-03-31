import React, { useEffect, useState } from 'react';
import { hostelAPI, roomAPI } from '../../services/api';
import { Plus, Edit2, Trash2, BedDouble } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { roomNumber: '', roomType: 'SINGLE', capacity: '', monthlyRent: '', amenities: '', floor: '', status: 'AVAILABLE' };
const STATUS_BADGE = { AVAILABLE: 'badge-success', FULL: 'badge-danger', MAINTENANCE: 'badge-warning', RESERVED: 'badge-info' };

export default function ManageRooms() {
  const [hostels, setHostels]   = useState([]);
  const [selHostel, setSelHostel] = useState('');
  const [rooms, setRooms]       = useState([]);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [loading, setLoading]   = useState(false);

  useEffect(() => { hostelAPI.getAll().then(r => { const list = r.data.data || []; setHostels(list); if (list.length) setSelHostel(list[0].id); }); }, []);
  useEffect(() => { if (selHostel) { setLoading(true); roomAPI.getByHostel(selHostel).then(r => setRooms(r.data.data || [])).finally(() => setLoading(false)); } }, [selHostel]);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = r => { setEditing(r.id); setForm({ roomNumber: r.roomNumber, roomType: r.roomType, capacity: r.capacity, monthlyRent: r.monthlyRent || '', amenities: r.amenities || '', floor: r.floor || '', status: r.status }); setModal(true); };

  const save = async e => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, capacity: Number(form.capacity), monthlyRent: form.monthlyRent ? Number(form.monthlyRent) : null };
      if (editing) { await roomAPI.update(editing, payload); toast.success('Room updated'); }
      else         { await roomAPI.create(selHostel, payload); toast.success('Room created'); }
      setModal(false);
      roomAPI.getByHostel(selHostel).then(r => setRooms(r.data.data || []));
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const remove = async id => {
    if (!window.confirm('Remove this room?')) return;
    try { await roomAPI.delete(id); toast.success('Room removed'); setRooms(r => r.filter(x => x.id !== id)); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex-between mb-6">
        <div><h1 className="page-title">Manage Rooms</h1><p className="page-subtitle">{rooms.length} rooms in selected hostel</p></div>
        <button className="btn btn-primary" onClick={openAdd} disabled={!selHostel}><Plus size={16} /> Add Room</button>
      </div>

      {/* Hostel selector */}
      <div className="card mb-6" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="form-label" style={{ marginBottom: 0 }}>Select Hostel:</span>
          {hostels.map(h => (
            <button key={h.id} onClick={() => setSelHostel(h.id)}
              className={`btn btn-sm ${selHostel === h.id ? 'btn-primary' : 'btn-secondary'}`}>
              {h.name} <span style={{ opacity: .7 }}>({h.hostelType})</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="flex-center" style={{ height: 200 }}><div className="spinner" /></div> : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Room No.</th><th>Type</th><th>Capacity</th><th>Occupancy</th>
                <th>Rent/Month</th><th>Floor</th><th>Status</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {rooms.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>No rooms found for this hostel</td></tr>
                ) : rooms.map(r => (
                  <tr key={r.id}>
                    <td><strong>{r.roomNumber}</strong></td>
                    <td><span className="badge badge-info">{r.roomType}</span></td>
                    <td>{r.capacity}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress" style={{ width: 60 }}>
                          <div className="progress-bar" style={{ width: `${(r.currentOccupancy / r.capacity) * 100}%`, background: r.currentOccupancy >= r.capacity ? 'var(--danger)' : 'var(--success)' }} />
                        </div>
                        <span className="text-sm">{r.currentOccupancy}/{r.capacity}</span>
                      </div>
                    </td>
                    <td>{r.monthlyRent ? `₹${r.monthlyRent.toLocaleString()}` : '—'}</td>
                    <td>{r.floor || '—'}</td>
                    <td><span className={`badge ${STATUS_BADGE[r.status] || 'badge-muted'}`}>{r.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(r.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="card-title">{editing ? 'Edit Room' : 'Add New Room'}</h3>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Room Number *</label>
                    <input className="form-control" name="roomNumber" value={form.roomNumber} onChange={handle} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Room Type *</label>
                    <select className="form-control" name="roomType" value={form.roomType} onChange={handle}>
                      {['SINGLE','DOUBLE','TRIPLE','DORMITORY'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Capacity *</label>
                    <input className="form-control" name="capacity" type="number" min="1" value={form.capacity} onChange={handle} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Monthly Rent (₹)</label>
                    <input className="form-control" name="monthlyRent" type="number" value={form.monthlyRent} onChange={handle} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Floor</label>
                    <input className="form-control" name="floor" value={form.floor} onChange={handle} placeholder="e.g. Floor 1" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" name="status" value={form.status} onChange={handle}>
                      {['AVAILABLE','FULL','MAINTENANCE','RESERVED'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Amenities</label>
                  <input className="form-control" name="amenities" value={form.amenities} onChange={handle} placeholder="e.g. AC, Attached Bathroom" />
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
