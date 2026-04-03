import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f4c35 0%, #1a7a50 50%, #0d3d2a 100%)' }}>
      {/* Navbar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 60px', background: 'rgba(0,0,0,0.2)' }}>
        <div style={{ color: '#fff', fontSize: '24px', fontWeight: '700', letterSpacing: '-0.5px' }}>
          🌱 HopeHub
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link to="/login" style={{ color: '#fff', textDecoration: 'none', padding: '10px 24px', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '8px' }}>Login</Link>
          <Link to="/register" style={{ color: '#0f4c35', background: '#4ade80', textDecoration: 'none', padding: '10px 24px', borderRadius: '8px', fontWeight: '600' }}>Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '100px 20px 60px', color: '#fff' }}>
        <div style={{ background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.4)', borderRadius: '20px', padding: '8px 20px', display: 'inline-block', marginBottom: '24px', fontSize: '14px', color: '#4ade80' }}>
          AI-Powered Food Redistribution Platform
        </div>
        <h1 style={{ fontSize: '64px', fontWeight: '800', lineHeight: '1.1', margin: '0 0 24px' }}>
          From Surplus <br/>
          <span style={{ color: '#4ade80' }}>to Someone</span>
        </h1>
        <p style={{ fontSize: '20px', opacity: '0.8', maxWidth: '500px', margin: '0 auto 40px' }}>
          Connect food donors with NGOs and volunteers using intelligent real-time matching and live GPS tracking.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <Link to="/register" style={{ background: '#4ade80', color: '#0f4c35', padding: '16px 36px', borderRadius: '12px', textDecoration: 'none', fontWeight: '700', fontSize: '18px' }}>
            Donate Food →
          </Link>
          <Link to="/register?role=ngo" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', padding: '16px 36px', borderRadius: '12px', textDecoration: 'none', fontWeight: '600', fontSize: '18px', border: '1px solid rgba(255,255,255,0.3)' }}>
            Join as NGO
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '60px', padding: '40px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        {[['10,000+', 'Meals Saved'], ['200+', 'NGO Partners'], ['50+', 'Cities'], ['Real-time', 'GPS Tracking']].map(([num, label]) => (
          <div key={label} style={{ textAlign: 'center', color: '#fff' }}>
            <div style={{ fontSize: '32px', fontWeight: '700', color: '#4ade80' }}>{num}</div>
            <div style={{ opacity: '0.7', fontSize: '14px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div style={{ padding: '60px', background: 'rgba(0,0,0,0.2)' }}>
        <h2 style={{ color: '#fff', textAlign: 'center', fontSize: '36px', marginBottom: '40px' }}>How HopeHub Works</h2>
        <div style={{ display: 'flex', gap: '24px', maxWidth: '900px', margin: '0 auto' }}>
          {[
            ['🍱', 'List Food', 'Donors add surplus food with quantity, type, and expiry time limit'],
            ['🤖', 'AI Matches', 'Our AI scores urgency and matches with nearest available NGO'],
            ['📍', 'Live Track', 'GPS tracking shows real-time delivery from pickup to doorstep'],
            ['✅', 'Impact', 'Both parties get confirmation and impact report']
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{icon}</div>
              <div style={{ color: '#4ade80', fontWeight: '600', marginBottom: '8px' }}>{title}</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}