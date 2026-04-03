import { useState, useEffect } from 'react';
import { donationAPI, deliveryAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const SOCKET_URL = 'http://localhost:5000';

export default function NGODashboard() {
  const { user, logout } = useAuth();
  const [donations, setDonations] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [tab, setTab] = useState('available');
  const [trackingId, setTrackingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    const token = localStorage.getItem('token');
    console.log('Loading data, token exists:', !!token);

    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);

    donationAPI.getAll()
      .then(r => {
        console.log('Donations loaded:', r.data.length);
        setDonations(r.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Donation load error:', err.response?.data || err.message);
        setLoading(false);
      });

    deliveryAPI.mine()
      .then(r => {
        console.log('Deliveries loaded:', r.data.length);
        setMyDeliveries(r.data);
      })
      .catch(err => {
        console.error('Delivery load error:', err.response?.data || err.message);
      });
  };

  useEffect(() => {
    const socket = io(SOCKET_URL);
    console.log('Socket connected');

    loadData();

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleAccept = async (donationId) => {
    try {
      const res = await donationAPI.accept(donationId);
      toast.success('Donation accepted! Check My Deliveries tab.');
      setDonations(d => d.filter(x => x._id !== donationId));
      setMyDeliveries(d => [res.data.delivery, ...d]);
      setTab('my_deliveries');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to accept donation');
    }
  };

  const updateStatus = async (deliveryId, status) => {
    try {
      await deliveryAPI.updateStatus(deliveryId, { status });
      setMyDeliveries(d =>
        d.map(x => x._id === deliveryId ? { ...x, status } : x)
      );
      toast.success(`Status updated: ${status.replace('_', ' ')}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const startTracking = (deliveryId) => {
    setTrackingId(deliveryId);
    navigator.geolocation.watchPosition(
      pos => {
        deliveryAPI.updateLocation(deliveryId, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        }).catch(console.error);
      },
      err => console.error('Location error:', err),
      { enableHighAccuracy: true }
    );
    toast.success('Live tracking started!');
  };

  const urgencyColor = (score) => {
    if (score > 70) return '#dc2626';
    if (score > 40) return '#d97706';
    return '#16a34a';
  };

  const urgencyLabel = (score) => {
    if (score > 70) return '🔴 URGENT';
    if (score > 40) return '🟡 MODERATE';
    return '🟢 NORMAL';
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>

      {/* Header */}
      <header style={{
        background: '#fff',
        padding: '16px 32px',
        borderBottom: '1px solid #e5e7eb',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: '20px', fontWeight: '700', color: '#16a34a' }}>
          🌱 HopeHub — NGO Portal
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span style={{ color: '#374151', fontSize: '14px' }}>
            👋 {user?.name}
          </span>
          <button
            onClick={logout}
            style={{
              padding: '8px 16px',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              background: '#fff',
              cursor: 'pointer',
              fontSize: '14px'
            }}>
            Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: '900px', margin: '32px auto', padding: '0 20px' }}>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          <button
            onClick={() => setTab('available')}
            style={{
              padding: '10px 24px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              border: tab === 'available' ? 'none' : '1px solid #e5e7eb',
              background: tab === 'available' ? '#16a34a' : '#fff',
              color: tab === 'available' ? '#fff' : '#374151'
            }}>
            Available ({donations.length})
          </button>

          <button
            onClick={() => setTab('my_deliveries')}
            style={{
              padding: '10px 24px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              border: tab === 'my_deliveries' ? 'none' : '1px solid #e5e7eb',
              background: tab === 'my_deliveries' ? '#16a34a' : '#fff',
              color: tab === 'my_deliveries' ? '#fff' : '#374151'
            }}>
            My Deliveries ({myDeliveries.length})
          </button>

          <button
            onClick={loadData}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              border: '1px solid #16a34a',
              background: '#fff',
              color: '#16a34a'
            }}>
            🔄 Refresh
          </button>
        </div>

        {/* Available Donations Tab */}
        {tab === 'available' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

            {loading && (
              <div style={{
                textAlign: 'center',
                padding: '60px',
                color: '#6b7280',
                background: '#fff',
                borderRadius: '12px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏳</div>
                <p style={{ fontSize: '16px' }}>Loading donations...</p>
              </div>
            )}

            {!loading && donations.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '60px',
                color: '#9ca3af',
                background: '#fff',
                borderRadius: '12px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                <p style={{ fontSize: '16px', margin: '0 0 8px', fontWeight: '600' }}>
                  No donations available right now
                </p>
                <p style={{ fontSize: '14px', margin: '0 0 20px' }}>
                  Click Refresh to check for new donations
                </p>
                <button
                  onClick={loadData}
                  style={{
                    padding: '10px 24px',
                    background: '#16a34a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '14px'
                  }}>
                  🔄 Refresh Now
                </button>
              </div>
            )}

            {!loading && donations.map(d => (
              <div key={d._id} style={{
                background: '#fff',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>
                        {d.foodName}
                      </h3>
                      <span style={{
                        background: `${urgencyColor(d.urgencyScore)}15`,
                        color: urgencyColor(d.urgencyScore),
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '700'
                      }}>
                        {urgencyLabel(d.urgencyScore)}
                      </span>
                    </div>

                    <p style={{ margin: '0 0 4px', color: '#6b7280', fontSize: '14px' }}>
                      🍽️ {d.quantity} · {d.servings} servings · {d.foodType}
                    </p>
                    <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#374151' }}>
                      📍 {d.location?.address}
                    </p>
                    <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#dc2626', fontWeight: '600' }}>
                      ⏰ Expires: {new Date(d.expiresAt).toLocaleString()}
                    </p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>
                      👤 Donor: {d.donor?.name} · 📞 {d.donor?.phone}
                    </p>
                    {d.description && (
                      <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#9ca3af', fontStyle: 'italic' }}>
                        "{d.description}"
                      </p>
                    )}
                  </div>

                  <div style={{ marginLeft: '16px', textAlign: 'right' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
                      Urgency: {d.urgencyScore}/100
                    </div>
                    <button
                      onClick={() => handleAccept(d._id)}
                      style={{
                        background: '#16a34a',
                        color: '#fff',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px',
                        whiteSpace: 'nowrap'
                      }}>
                      ✅ Accept
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* My Deliveries Tab */}
        {tab === 'my_deliveries' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

            {myDeliveries.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '60px',
                color: '#9ca3af',
                background: '#fff',
                borderRadius: '12px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚚</div>
                <p style={{ fontSize: '16px', margin: '0 0 8px', fontWeight: '600' }}>
                  No deliveries yet
                </p>
                <p style={{ fontSize: '14px', margin: 0 }}>
                  Accept a donation from the Available tab first!
                </p>
              </div>
            )}

            {myDeliveries.map(d => (
              <div key={d._id} style={{
                background: '#fff',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '16px'
                }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: '700' }}>
                      {d.donation?.foodName}
                    </h3>
                    <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#6b7280' }}>
                      👤 From: {d.donor?.name} · 📞 {d.donor?.phone}
                    </p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>
                      📍 {d.donation?.location?.address}
                    </p>
                  </div>
                  <span style={{
                    padding: '6px 14px',
                    borderRadius: '12px',
                    fontSize: '13px',
                    fontWeight: '700',
                    background: '#dbeafe',
                    color: '#2563eb'
                  }}>
                    {d.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>

                  {d.status === 'assigned' && (
                    <>
                      <button
                        onClick={() => updateStatus(d._id, 'picked_up')}
                        style={{
                          padding: '8px 16px',
                          background: '#2563eb',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '13px'
                        }}>
                        📦 Mark Picked Up
                      </button>
                      <button
                        onClick={() => startTracking(d._id)}
                        style={{
                          padding: '8px 16px',
                          background: '#d97706',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '13px'
                        }}>
                        📍 Start Live Tracking
                      </button>
                    </>
                  )}

                  {d.status === 'picked_up' && (
                    <button
                      onClick={() => updateStatus(d._id, 'in_transit')}
                      style={{
                        padding: '8px 16px',
                        background: '#d97706',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '13px'
                      }}>
                      🚚 Mark In Transit
                    </button>
                  )}

                  {d.status === 'in_transit' && (
                    <button
                      onClick={() => updateStatus(d._id, 'delivered')}
                      style={{
                        padding: '8px 16px',
                        background: '#16a34a',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '13px'
                      }}>
                      ✅ Mark Delivered
                    </button>
                  )}

                  {d.status === 'delivered' && (
                    <span style={{
                      padding: '8px 16px',
                      background: '#f0fdf4',
                      color: '#16a34a',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600'
                    }}>
                      ✅ Successfully Delivered!
                    </span>
                  )}

                  {trackingId === d._id && (
                    <span style={{
                      padding: '8px 16px',
                      background: '#fef3c7',
                      color: '#92400e',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600'
                    }}>
                      🔴 Live Tracking Active
                    </span>
                  )}

                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}