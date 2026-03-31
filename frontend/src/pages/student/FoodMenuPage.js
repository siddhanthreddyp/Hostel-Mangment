import React, { useEffect, useState } from 'react';
import { hostelAPI, foodMenuAPI } from '../../services/api';
import { UtensilsCrossed } from 'lucide-react';

const DAY_COLORS = ['#4f46e5','#0891b2','#059669','#d97706','#dc2626','#7c3aed','#0f766e'];
const MEAL_EMOJIS = { breakfast: '🌅', lunch: '☀️', snacks: '🌆', dinner: '🌙' };

export default function FoodMenuPage() {
  const [hostels, setHostels]   = useState([]);
  const [selHostel, setSelHostel] = useState('');
  const [menu, setMenu]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [today]                 = useState(new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase());

  useEffect(() => {
    hostelAPI.getAll().then(r => {
      const list = r.data.data || [];
      setHostels(list);
      if (list.length) setSelHostel(list[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selHostel) return;
    setLoading(true);
    foodMenuAPI.getByHostel(selHostel)
      .then(r => setMenu(r.data.data || []))
      .finally(() => setLoading(false));
  }, [selHostel]);

  const todayMenu = menu.find(m => m.dayOfWeek === today);
  const DAYS_ORDER = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
  const sortedMenu = [...menu].sort((a, b) => DAYS_ORDER.indexOf(a.dayOfWeek) - DAYS_ORDER.indexOf(b.dayOfWeek));

  return (
    <div>
      <div className="flex-between mb-6">
        <div><h1 className="page-title">Food Menu</h1><p className="page-subtitle">Weekly hostel food schedule</p></div>
      </div>

      <div className="card mb-6" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="form-label" style={{ marginBottom: 0 }}>Select Hostel:</span>
          {hostels.map(h => (
            <button key={h.id} onClick={() => setSelHostel(h.id)}
              className={`btn btn-sm ${selHostel === h.id ? 'btn-primary' : 'btn-secondary'}`}>{h.name}</button>
          ))}
        </div>
      </div>

      {/* Today's menu highlight */}
      {todayMenu && (
        <div style={{ background: 'linear-gradient(135deg,#4f46e5,#6366f1)', borderRadius: 16, padding: '24px 28px', color: 'white', marginBottom: 24 }}>
          <div style={{ fontSize: '.8rem', fontWeight: 700, opacity: .8, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Today — {today}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
            {['breakfast','lunch','snacks','dinner'].filter(k => todayMenu[k]).map(k => (
              <div key={k} style={{ background: 'rgba(255,255,255,.15)', borderRadius: 10, padding: '12px 14px' }}>
                <div style={{ fontSize: '.7rem', fontWeight: 700, opacity: .75, marginBottom: 4, textTransform: 'uppercase' }}>{MEAL_EMOJIS[k]} {k}</div>
                <div style={{ fontWeight: 600, fontSize: '.9rem' }}>{todayMenu[k]}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex-center" style={{ height: 200 }}><div className="spinner" /></div>
      ) : sortedMenu.length === 0 ? (
        <div className="empty-state card"><UtensilsCrossed size={48} /><h3>No menu available</h3><p>The admin hasn't added menu data yet</p></div>
      ) : (
        <div className="menu-grid">
          {sortedMenu.map((m, i) => (
            <div className="menu-day-card" key={m.id} style={{ border: m.dayOfWeek === today ? '2px solid #4f46e5' : undefined }}>
              <div className="menu-day-header" style={{ background: DAY_COLORS[i % DAY_COLORS.length], display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{m.dayOfWeek}</span>
                {m.dayOfWeek === today && <span style={{ fontSize: '.7rem', background: 'rgba(255,255,255,.25)', padding: '2px 8px', borderRadius: 10 }}>Today</span>}
              </div>
              <div className="menu-day-body">
                {['breakfast','lunch','snacks','dinner'].map(meal => (
                  <div className="menu-meal" key={meal}>
                    <div className="menu-meal-label">{MEAL_EMOJIS[meal]} {meal}</div>
                    <div className="menu-meal-value">{m[meal] || <em style={{ color: '#cbd5e1' }}>Not set</em>}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
