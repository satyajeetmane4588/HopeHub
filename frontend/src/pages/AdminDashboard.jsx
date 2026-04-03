import { useState, useEffect } from 'react';
import { adminAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);

  useEffect(() => {
    adminAPI.stats().then(r => setStats(r.data)).catch(console.error);
    adminAPI.users().then(r => setUsers(r.data)).catch(console.error);
  }, []);

  const verify = async (id) => {
    await adminAPI.verifyUser(id);
    setUsers(u => u.map(x => x._id === id ? {...x, isVerified: true} : x));
    toast.success('NGO verified!');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>
      <header style={{ background: '#0f4c35', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: '#fff', fontSize: '20px', fontWeight: '700' }}>🌱 HopeHub Admin</div>
        <button onClick={logout} style={{ padding: '8px 16px', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', background: 'transparent', color: '#fff', cursor: 'pointer' }}>Logout</button>
      </header>

      <div style={{ maxWidth: '1000px', margin: '32px auto', padding: '0 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            ['Total Donations', stats.totalDonations, '🍱', '#2563eb'],
            ['Delivered', stats.delivered, '✅', '#16a34a'],
            ['Users', stats.users, '👥', '#7c3aed'],
            ['Waste Saved (kg)', stats.wasteReduced?.toFixed(1), '🌍', '#d97706']
          ].map(([label, val, icon, color]) => (
            <div key={label} style={{ background: '#fff', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb' }}>
              <div style={{ fontSize: '24px' }}>{icon}</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color, margin: '8px 0 4px' }}>{val || 0}</div>
              <div style={{ fontSize: '13px', color: '#6b7280' }}>{label}</div>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>All Users</h2>
        <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e5e7eb' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                {['Name','Email','Role','Status','Action'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', color: '#6b7280', fontWeight: '600', borderBottom: '1px solid #e5e7eb' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: '600' }}>{u.name}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px', color: '#6b7280' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '2px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', background: '#f0fdf4', color: '#16a34a' }}>{u.role}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '2px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', background: u.isVerified ? '#f0fdf4' : '#fff7ed', color: u.isVerified ? '#16a34a' : '#d97706' }}>
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {!u.isVerified && u.role === 'ngo' && (
                      <button onClick={() => verify(u._id)}
                        style={{ padding: '6px 12px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                        Verify NGO
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}