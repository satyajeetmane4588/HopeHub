import { useState, useEffect } from 'react';
import { donationAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function DonorDashboard() {
  const { user, logout } = useAuth();
  const [donations, setDonations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    foodName: '',
    quantity: '',
    description: '',
    foodType: 'cooked',
    address: '',
    lat: '',
    lng: '',
    expiresAt: '',
    servings: ''
  });

  useEffect(() => {
    donationAPI.myDonations()
      .then(r => setDonations(r.data))
      .catch(console.error);
  }, []);

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(pos => {
      setForm(f => ({
        ...f, 
        lat: pos.coords.latitude, 
        lng: pos.coords.longitude
      }));
      toast.success('Location captured!');
    }, () => {
      toast.error('Could not get location. Please type your address manually.');
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await donationAPI.create(form);
      toast.success('Food listed successfully!');
      setShowForm(false);
      setForm({
        foodName: '', quantity: '', description: '',
        foodType: 'cooked', address: '', lat: '',
        lng: '', expiresAt: '', servings: ''
      });
      const r = await donationAPI.myDonations();
      setDonations(r.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to list food');
    } finally {
      setLoading(false);
    }
  };

  const statusColor = {
    listed: '#16a34a',
    accepted: '#2563eb',
    in_transit: '#d97706',
    delivered: '#7c3aed',
    expired: '#dc2626',
    cancelled: '#6b7280'
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>

      {/* Header */}
      <header style={{ background: '#fff', padding: '16px 32px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '20px', fontWeight: '700', color: '#16a34a' }}>
          🌱 HopeHub
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ color: '#374151', fontSize: '14px' }}>
            👋 Welcome, {user?.name}
          </span>
          <button onClick={logout} style={{ padding: '8px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer', fontSize: '14px' }}>
            Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: '900px', margin: '32px auto', padding: '0 20px' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            ['Total Listed', donations.length, '🍱'],
            ['Delivered', donations.filter(d => d.status === 'delivered').length, '✅'],
            ['Active', donations.filter(d => ['listed','accepted','in_transit'].includes(d.status)).length, '🔄']
          ].map(([label, val, icon]) => (
            <div key={label} style={{ background: '#fff', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>{icon}</div>
              <div style={{ fontSize: '36px', fontWeight: '700', color: '#111' }}>{val}</div>
              <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '700', margin: 0 }}>My Donations</h2>
          <button onClick={() => setShowForm(!showForm)}
            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', fontSize: '15px' }}>
            {showForm ? 'Cancel' : '+ List New Food'}
          </button>
        </div>

        {/* Donation Form */}
        {showForm && (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '32px', marginBottom: '24px', border: '1px solid #e5e7eb' }}>
            <h3 style={{ margin: '0 0 24px', fontSize: '18px', fontWeight: '700' }}>
              List Surplus Food
            </h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                    Food Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Wedding Biryani"
                    value={form.foodName}
                    onChange={e => setForm({...form, foodName: e.target.value})}
                    required
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                    Quantity *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 50 plates"
                    value={form.quantity}
                    onChange={e => setForm({...form, quantity: e.target.value})}
                    required
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                    Servings *
                  </label>
                  <input
                    type="number"
                    placeholder="50"
                    value={form.servings}
                    onChange={e => setForm({...form, servings: e.target.value})}
                    required
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                    Food Type *
                  </label>
                  <select
                    value={form.foodType}
                    onChange={e => setForm({...form, foodType: e.target.value})}
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }}>
                    <option value="cooked">Cooked</option>
                    <option value="raw">Raw</option>
                    <option value="packaged">Packaged</option>
                    <option value="bakery">Bakery</option>
                    <option value="fruits">Fruits</option>
                  </select>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                    Accept Before (Expiry Time) *
                  </label>
                  <input
                    type="datetime-local"
                    value={form.expiresAt}
                    onChange={e => setForm({...form, expiresAt: e.target.value})}
                    required
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                    Pickup Address *
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      value={form.address}
                      onChange={e => setForm({...form, address: e.target.value})}
                      placeholder="Full pickup address"
                      required
                      style={{ flex: 1, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                    <button
                      type="button"
                      onClick={getLocation}
                      style={{ padding: '10px 16px', border: '1px solid #16a34a', color: '#16a34a', borderRadius: '8px', background: '#fff', cursor: 'pointer', fontWeight: '600', whiteSpace: 'nowrap', fontSize: '13px' }}>
                      📍 Get Location
                    </button>
                  </div>
                  {form.lat && (
                    <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#16a34a' }}>
                      ✅ Location captured: {parseFloat(form.lat).toFixed(4)}, {parseFloat(form.lng).toFixed(4)}
                    </p>
                  )}
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                    Description (Optional)
                  </label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    rows={3}
                    placeholder="Any details about the food, allergies, packaging etc..."
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical' }}
                  />
                </div>

              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ width: '100%', padding: '14px', background: loading ? '#9ca3af' : '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px', marginTop: '20px' }}>
                {loading ? 'Listing Food...' : 'List Food Donation'}
              </button>
            </form>
          </div>
        )}

        {/* Donations List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {donations.map(d => (
            <div key={d._id} style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 6px', fontSize: '17px', fontWeight: '700' }}>
                    {d.foodName}
                  </h3>
                  <p style={{ margin: '0 0 4px', color: '#6b7280', fontSize: '14px' }}>
                    {d.quantity} · {d.servings} servings · {d.foodType}
                  </p>
                  <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#374151' }}>
                    📍 {d.location?.address}
                  </p>
                  <p style={{ margin: 0, fontSize: '13px', color: '#dc2626' }}>
                    ⏰ Expires: {new Date(d.expiresAt).toLocaleString()}
                  </p>
                </div>
                <div style={{ textAlign: 'right', marginLeft: '16px' }}>
                  <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', background: `${statusColor[d.status]}20`, color: statusColor[d.status] }}>
                    {d.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <div style={{ marginTop: '6px', fontSize: '12px', color: '#6b7280' }}>
                    Urgency: {d.urgencyScore}/100
                  </div>
                </div>
              </div>
              {d.assignedTo && (
                <div style={{ marginTop: '12px', padding: '10px 14px', background: '#f0fdf4', borderRadius: '8px', fontSize: '13px', color: '#16a34a', fontWeight: '600' }}>
                  ✅ Picked up by: {d.assignedTo.name} — {d.assignedTo.phone}
                </div>
              )}
            </div>
          ))}

          {donations.length === 0 && !showForm && (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9ca3af', background: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
              <div style={{ fontSize: '56px', marginBottom: '16px' }}>🍱</div>
              <p style={{ fontSize: '16px', marginBottom: '8px' }}>No donations yet</p>
              <p style={{ fontSize: '14px' }}>Click "List New Food" to make your first donation!</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}