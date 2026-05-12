// src/components/common/Loader.jsx
import React from 'react';

export const Spinner = ({ size = 'md' }) => (
  <div className={`spinner ${size === 'sm' ? 'spinner-sm' : ''}`} role="status" aria-label="Loading" />
);

export const PageLoader = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
    <div className="spinner" />
    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Loading...</p>
  </div>
);

export const SkeletonLine = ({ width = '100%', height = '16px', className = '' }) => (
  <div className={`skeleton ${className}`} style={{ width, height, marginBottom: '0.5rem' }} />
);

export const SkeletonCard = () => (
  <div className="card card-md" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    <SkeletonLine height="24px" width="60%" />
    <SkeletonLine />
    <SkeletonLine width="80%" />
    <SkeletonLine height="40px" />
  </div>
);

export default Spinner;
