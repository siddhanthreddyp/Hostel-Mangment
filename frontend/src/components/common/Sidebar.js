import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Building2, BedDouble, ClipboardList,
  UtensilsCrossed, Users, LogOut, Star, Home, BookOpen, Clock
} from 'lucide-react';

const adminNav = [
  { section: 'Overview', items: [
    { to: '/admin/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  ]},
  { section: 'Management', items: [
    { to: '/admin/hostels',     icon: Building2,       label: 'Hostels' },
    { to: '/admin/rooms',       icon: BedDouble,       label: 'Rooms' },
    { to: '/admin/allocations', icon: ClipboardList,   label: 'Allocations' },
    { to: '/admin/waitlist',    icon: Clock,           label: 'Waitlist' },
    { to: '/admin/food-menu',   icon: UtensilsCrossed, label: 'Food Menu' },
  ]},
];

const studentNav = [
  { section: 'My Hostel', items: [
    { to: '/student/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/student/my-allocation',icon: Home,            label: 'My Room' },
  ]},
  { section: 'Explore', items: [
    { to: '/student/hostels',  icon: Building2,       label: 'Hostels' },
    { to: '/student/food-menu',icon: UtensilsCrossed, label: 'Food Menu' },
    { to: '/student/ratings',  icon: Star,            label: 'Ratings' },
  ]},
];

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const nav = isAdmin() ? adminNav : studentNav;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>🏠 <span>Hostel</span>MS</h2>
        <div style={{ fontSize: '.75rem', color: '#64748b', marginTop: 6 }}>
          {user?.fullName}
          <span style={{ marginLeft: 6, fontSize: '.65rem', background: '#1e293b',
            color: '#94a3b8', padding: '2px 7px', borderRadius: 20, textTransform: 'uppercase' }}>
            {user?.role}
          </span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {nav.map(group => (
          <div className="sidebar-section" key={group.section}>
            <div className="sidebar-section-label">{group.section}</div>
            {group.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <item.icon size={16} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div style={{ padding: '16px 12px', borderTop: '1px solid #1e293b' }}>
        <button className="nav-item" onClick={handleLogout} style={{ color: '#f87171' }}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
}
