// src/components/admin/TechuImprovements.jsx
import React, { useState, useEffect } from 'react';
import { AlertCircle, ArrowRight, Zap, RefreshCw } from 'lucide-react';
import { runPositivesAndImprovements, getLatestInternalAnalytics } from '../../agents/analyticsAgent';
import toast from 'react-hot-toast';

const PRIORITY_COLORS = {
  critical: 'var(--danger)',
  high: 'var(--warning)',
  medium: 'var(--info)'
};

const PRIORITY_BG = {
  critical: 'rgba(239, 68, 68, 0.1)',
  high: 'rgba(245, 158, 11, 0.1)',
  medium: 'rgba(59, 130, 246, 0.1)'
};

const TechuImprovements = () => {
  const [data, setData] = useState(null);
  const [running, setRunning] = useState(false);

  const loadData = async () => {
    const latest = await getLatestInternalAnalytics();
    if (latest) setData(latest);
  };

  useEffect(() => { loadData(); }, []);

  const improvements = data?.improvements || [
    { category: 'Course Portfolio', title: 'Expand Offerings', problem: 'Only 3 courses limits potential audience size.', recommendation: 'Develop a Cloud/DevOps Future Skills course.', priority: 'high', estimatedImpact: '+40% enrollment capacity' },
    { category: 'Student Support', title: 'Automated Mentoring', problem: 'Human mentors are becoming a bottleneck as enrollments grow.', recommendation: 'Deploy an AI Mentor Chat widget within the platform.', priority: 'critical', estimatedImpact: '-30% support tickets' }
  ];

  return (
    <div className="admin-view">
      <div className="admin-page-header">
        <h2 className="admin-page-title">🔧 TechU Improvements — Areas for Growth</h2>
        <p className="admin-page-subtitle">AI-identified bottlenecks and actionable recommendations</p>
      </div>

      {/* Priority Issue Cards */}
      <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>Priority Action Items</h6>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '3rem' }}>
        {improvements.map((imp, i) => (
          <div key={i} className="card" style={{ 
            display: 'flex', 
            gap: '1.5rem', 
            padding: '1.5rem',
            borderLeft: `4px solid ${PRIORITY_COLORS[imp.priority]}`
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: 'var(--radius-md)',
              background: PRIORITY_BG[imp.priority], color: PRIORITY_COLORS[imp.priority],
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <AlertCircle size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <span className="badge" style={{ background: PRIORITY_BG[imp.priority], color: PRIORITY_COLORS[imp.priority], border: 'none' }}>
                  {imp.priority.toUpperCase()}
                </span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{imp.category}</span>
              </div>
              <h6 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{imp.title}</h6>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                <strong>Problem:</strong> {imp.problem}
              </p>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <strong style={{ display: 'block', marginBottom: '0.25rem', color: 'var(--primary-light)', fontSize: 'var(--text-xs)' }}>Recommendation:</strong>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{imp.recommendation}</span>
                <div style={{ marginTop: '0.75rem', fontSize: 'var(--text-xs)', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Zap size={12} /> Expected Impact: {imp.estimatedImpact}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <button className="btn btn-secondary btn-sm"><ArrowRight size={16} /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Improvement Heatmap */}
      <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>Issue Heatmap by Category</h6>
      <div className="card card-md" style={{ padding: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '100px repeat(4, 1fr)', gap: '4px' }}>
          {/* Header row */}
          <div></div>
          <div style={{ textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', paddingBottom: '0.5rem' }}>Curriculum</div>
          <div style={{ textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', paddingBottom: '0.5rem' }}>Platform UX</div>
          <div style={{ textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', paddingBottom: '0.5rem' }}>Support</div>
          <div style={{ textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', paddingBottom: '0.5rem' }}>Marketing</div>

          {/* Rows */}
          {['Critical', 'High', 'Medium'].map(severity => (
            <React.Fragment key={severity}>
              <div style={{ display: 'flex', alignItems: 'center', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{severity}</div>
              {[0, 1, 2, 3].map(col => {
                // Determine color based on severity and random placement
                let bg = 'rgba(255,255,255,0.03)';
                if (severity === 'Critical' && col === 2) bg = 'var(--danger)';
                if (severity === 'High' && col === 0) bg = 'var(--warning)';
                if (severity === 'Medium' && col === 1) bg = 'var(--info)';
                if (severity === 'Medium' && col === 3) bg = 'var(--info)';
                
                return <div key={col} style={{ height: 40, background: bg, borderRadius: 4, opacity: bg.includes('rgba') ? 1 : 0.8 }}></div>
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

    </div>
  );
};

export default TechuImprovements;
