import React, { useEffect, useState } from 'react';
import { hostelAPI, foodMenuAPI } from '../../services/api';
import { Save, UtensilsCrossed } from 'lucide-react';
import toast from 'react-hot-toast';

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const EMPTY_MEALS = { breakfast: '', lunch: '', snacks: '', dinner: '', weekNumber: 'W1', month: 'Current' };

export default function ManageFoodMenu() {
  const [hostels, setHostels]   = useState([]);
  const [selHostel, setSelHostel] = useState('');
  const [menu, setMenu]         = useState({});
  const [saving, setSaving]     = useState('');

  useEffect(() => {
    hostelAPI.getAll().then(r => {
      const list = r.data.data || [];
      setHostels(list);
      if (list.length) setSelHostel(list[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selHostel) return;
    foodMenuAPI.getByHostel(selHostel).then(r => {
      const map = {};
      (r.data.data || []).forEach(m => { map[m.dayOfWeek] = m; });
      setMenu(map);
    });
  }, [selHostel]);

  const handleChange = (day, field, value) => {
    setMenu(m => ({ ...m, [day]: { ...(m[day] || EMPTY_MEALS), [field]: value, dayOfWeek: day } }));
  };

  const saveDay = async (day) => {
    setSaving(day);
    try {
      const entry = menu[day] || { ...EMPTY_MEALS, dayOfWeek: day };
      await foodMenuAPI.save(selHostel, { ...entry, dayOfWeek: day });
      toast.success(`${day} menu saved`);
    } catch { toast.error('Save failed'); }
    finally { setSaving(''); }
  };

  return (
    <div>
      <div className="flex-between mb-6">
        <div><h1 className="page-title">Food Menu</h1><p className="page-subtitle">Manage weekly menu per hostel</p></div>
      </div>

      <div className="card mb-6" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="form-label" style={{ marginBottom: 0 }}>Hostel:</span>
          {hostels.map(h => (
            <button key={h.id} onClick={() => setSelHostel(h.id)}
              className={`btn btn-sm ${selHostel === h.id ? 'btn-primary' : 'btn-secondary'}`}>{h.name}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
        {DAYS.map(day => {
          const m = menu[day] || {};
          return (
            <div className="card" key={day}>
              <div className="card-header" style={{ background: '#4f46e5', borderRadius: '12px 12px 0 0' }}>
                <span style={{ color: 'white', fontWeight: 800 }}>{day}</span>
                <button className="btn btn-sm" onClick={() => saveDay(day)} disabled={saving === day}
                  style={{ background: 'rgba(255,255,255,.2)', color: 'white', border: 'none' }}>
                  <Save size={13} /> {saving === day ? 'Saving…' : 'Save'}
                </button>
              </div>
              <div className="card-body">
                {['breakfast','lunch','snacks','dinner'].map(meal => (
                  <div className="form-group" key={meal} style={{ marginBottom: 10 }}>
                    <label className="form-label" style={{ textTransform: 'capitalize' }}>{meal}</label>
                    <input className="form-control" value={m[meal] || ''}
                      onChange={e => handleChange(day, meal, e.target.value)}
                      placeholder={`Enter ${meal} items…`} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
