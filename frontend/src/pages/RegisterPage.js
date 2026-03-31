import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirmPassword: '',
    fullName: '', gender: '', phone: '', department: '',
    yearOfStudy: '', cgpa: '', role: 'STUDENT',
  });

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const payload = { ...form };
      delete payload.confirmPassword;
      if (payload.yearOfStudy) payload.yearOfStudy = parseInt(payload.yearOfStudy);
      if (payload.cgpa) payload.cgpa = parseFloat(payload.cgpa);
      const data = await register(payload);
      toast.success('Registration successful!');
      navigate(data.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-hero">
        <div>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎓</div>
          <h1>Join the Hostel Community</h1>
          <p>Register to apply for room allocation, track your application status, and access all hostel services online.</p>
        </div>
        <div style={{ marginTop: 32, background: 'rgba(255,255,255,.1)', borderRadius: 12, padding: '20px 24px' }}>
          <div style={{ fontWeight: 700, marginBottom: 12 }}>After registration you can:</div>
          {['Apply for room allocation', 'View real-time hostel availability', 'Track waitlist position', 'Access food menu & facilities', 'Rate & review your hostel'].map(item => (
            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '.875rem', opacity: .9 }}>
              <span>✓</span> {item}
            </div>
          ))}
        </div>
      </div>

      <div className="auth-form-side" style={{ overflowY: 'auto' }}>
        <div className="auth-form-box" style={{ maxWidth: 480 }}>
          <h2>Create Account</h2>
          <p style={{ marginBottom: 24 }}>Fill in your details to register</p>

          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-control" name="fullName" placeholder="Your full name"
                  value={form.fullName} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Username *</label>
                <input className="form-control" name="username" placeholder="Choose username"
                  value={form.username} onChange={handle} required minLength={3} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-control" name="email" type="email" placeholder="your@email.com"
                value={form.email} onChange={handle} required />
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-control" name="password" type="password" placeholder="Min 6 chars"
                  value={form.password} onChange={handle} required minLength={6} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input className="form-control" name="confirmPassword" type="password" placeholder="Repeat password"
                  value={form.confirmPassword} onChange={handle} required />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Gender *</label>
                <select className="form-control" name="gender" value={form.gender} onChange={handle} required>
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-control" name="phone" placeholder="Mobile number"
                  value={form.phone} onChange={handle} />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Department</label>
                <input className="form-control" name="department" placeholder="e.g. Computer Science"
                  value={form.department} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Year of Study</label>
                <select className="form-control" name="yearOfStudy" value={form.yearOfStudy} onChange={handle}>
                  <option value="">Select year</option>
                  {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">CGPA</label>
                <input className="form-control" name="cgpa" type="number" step="0.1" min="0" max="10"
                  placeholder="e.g. 8.5" value={form.cgpa} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-control" name="role" value={form.role} onChange={handle}>
                  <option value="STUDENT">Student</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            </div>

            <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading} style={{ marginTop: 6 }}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 18, fontSize: '.875rem', color: '#64748b' }}>
            Already have an account? <Link to="/login" style={{ color: '#4f46e5', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
