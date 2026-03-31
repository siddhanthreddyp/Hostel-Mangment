import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Building2, Lock, User, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form);
      toast.success(`Welcome back, ${data.fullName}!`);
      navigate(data.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  const fillDemo = (u, p) => setForm({ username: u, password: p });

  return (
    <div className="auth-wrapper">
      <div className="auth-hero">
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏠</div>
          <h1>Smart Hostel<br />Management System</h1>
          <p>Automated room allocation, real-time availability tracking, and seamless hostel administration — all in one place.</p>
        </div>
        {[
          { icon: '⚡', title: 'Auto Allocation', desc: 'AI-powered smart room assignment' },
          { icon: '📊', title: 'Live Dashboard', desc: 'Real-time occupancy analytics' },
          { icon: '🤖', title: 'Chatbot Assistant', desc: 'Instant query resolution' },
        ].map(f => (
          <div className="auth-feature" key={f.title}>
            <span style={{ fontSize: 24 }}>{f.icon}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '.9rem' }}>{f.title}</div>
              <div style={{ fontSize: '.8rem', opacity: .75 }}>{f.desc}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="auth-form-side">
        <div className="auth-form-box">
          <div style={{ marginBottom: 28 }}>
            <h2>Sign in</h2>
            <p>Enter your credentials to access your account</p>
          </div>

          {/* Demo credentials */}
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10, padding: '12px 14px', marginBottom: 22 }}>
            <div style={{ fontSize: '.72rem', fontWeight: 700, color: '#0284c7', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.5px' }}>Demo Accounts</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { label: 'Admin', u: 'admin', p: 'admin123' },
                { label: 'Student (M)', u: 'john_doe', p: 'student123' },
                { label: 'Student (F)', u: 'jane_doe', p: 'student123' },
              ].map(d => (
                <button key={d.label} onClick={() => fillDemo(d.u, d.p)}
                  style={{ fontSize: '.75rem', padding: '4px 10px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input className="form-control" style={{ paddingLeft: 36 }}
                  name="username" placeholder="Enter username"
                  value={form.username} onChange={handle} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input className="form-control" style={{ paddingLeft: 36, paddingRight: 40 }}
                  name="password" type={showPw ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={form.password} onChange={handle} required />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading} style={{ marginTop: 4 }}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '.875rem', color: '#64748b' }}>
            Don't have an account? <Link to="/register" style={{ color: '#4f46e5', fontWeight: 600 }}>Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
