// src/pages/NotFound.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg-main)', textAlign: 'center', padding: '2rem'
    }}>
      <div style={{
        fontFamily: 'var(--font-display)', fontSize: '9rem', fontWeight: 800, lineHeight: 1,
        background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        backgroundClip: 'text', marginBottom: '1rem'
      }}>
        404
      </div>
      <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', maxWidth: '400px', marginBottom: '2rem' }}>
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn btn-primary btn-lg" id="back-home-btn" onClick={() => navigate('/')}>
          <Home size={18} /> Back to Home
        </button>
        <button className="btn btn-secondary btn-md" id="go-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    </div>
  );
};

export default NotFound;
