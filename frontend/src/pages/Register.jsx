import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'donor',
    phone: '',
    organizationName: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Account created! Welcome to HopeHub.');
      
      const role = res.data.user.role;
      if (role === 'donor') navigate('/donor');
      else if (role === 'ngo' || role === 'volunteer') navigate('/ngo');
      else if (role === 'admin') navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '48px', width: '440px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        
        <Link to="/" style={{ color: '#16a34a', fontWeight: '700', fontSize: '20px', textDecoration: 'none' }}>
          🌱 HopeHub
        </Link>
        
        <h2 style={{ margin: '24px 0 8px', fontSize: '28px', fontWeight: '700' }}>Create Account</h2>
        <p style={{ color: '#6b7280', marginBottom: '24px', margin: '0 0 24px' }}>Join HopeHub and make a difference</p>

        {/* Role selector */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          {['donor', 'ngo', 'volunteer'].map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setForm({...form, role: r})}
              style={{
                flex: 1, padding: '10px',
                border: `2px solid ${form.role === r ? '#16a34a' : '#e5e7eb'}`,
                borderRadius: '8px',
                background: form.role === r ? '#f0fdf4' : '#fff',
                color: form.role === r ? '#16a34a' : '#6b7280',
                cursor: 'pointer', fontWeight: '600',
                fontSize: '13px'
              }}>
              {r === 'ngo' ? 'NGO' : r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px', color: '#374151' }}>Full Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              required
              placeholder="Your full name"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px', color: '#374151' }}>Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              required
              placeholder="your@email.com"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px', color: '#374151' }}>Password *</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              required
              placeholder="Min 6 characters"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px', color: '#374151' }}>Phone *</label>
            <input
              type="tel"
              value={form.phone}
              onChange={e => setForm({...form, phone: e.target.value})}
              required
              placeholder="Your phone number"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box' }}
            />
          </div>

          {form.role === 'ngo' && (
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px', color: '#374151' }}>Organization Name *</label>
              <input
                type="text"
                value={form.organizationName}
                onChange={e => setForm({...form, organizationName: e.target.value})}
                placeholder="Your NGO name"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box' }}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '14px',
              background: loading ? '#9ca3af' : '#16a34a',
              color: '#fff', border: 'none',
              borderRadius: '8px', fontSize: '16px',
              fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '8px'
            }}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', color: '#6b7280', fontSize: '14px' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#16a34a', fontWeight: '600' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}