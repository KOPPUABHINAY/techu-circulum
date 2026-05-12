// src/components/common/ProgressBar.jsx
import React from 'react';

const ProgressBar = ({ value = 0, max = 100, size = 'md', color, showLabel = false, label }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{label}</span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-primary)', fontWeight: 600 }}>{Math.round(pct)}%</span>
        </div>
      )}
      <div className={`progress-bar-container ${size === 'sm' ? 'progress-bar-sm' : size === 'lg' ? 'progress-bar-lg' : ''}`}>
        <div
          className="progress-bar-fill"
          style={{ width: `${pct}%`, background: color || 'var(--gradient-primary)' }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
