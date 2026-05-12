// src/components/admin/CurrentCurriculum.jsx
import React, { useState, useEffect } from 'react';
import { BookOpen, RefreshCw, Calendar, Clock, Archive, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import supabase from '../../lib/supabase';
import { generateCurriculum } from '../../lib/curriculumGenerator';
import toast from 'react-hot-toast';

const COURSES = [
  { id: 'data-science', label: 'Data Science + Agentic AI' },
  { id: 'full-stack', label: 'Full Stack + Edge AI' },
  { id: 'ui-ux', label: 'UI/UX + Spatial Design' }
];

const CurrentCurriculum = () => {
  const [activeTab, setActiveTab] = useState('data-science');
  const [curricula, setCurricula] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  const fetchCurricula = async () => {
    setLoading(true);
    const { data } = await supabase.from('course_curricula').select('*').eq('course_id', activeTab).order('version', { ascending: false });
    if (data) setCurricula(data);
    setLoading(false);
  };

  useEffect(() => { fetchCurricula(); }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await generateCurriculum(activeTab, 'Latest Market AI Trend', new Date());
      toast.success('New curriculum generated successfully!');
      fetchCurricula();
    } catch (err) {
      toast.error('Failed to generate: ' + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const current = curricula[0];
  const history = curricula.slice(1);

  // Mock dates for progress
  const startDate = current ? new Date(current.created_at) : new Date();
  const endDate = new Date(startDate.getTime() + 180 * 24 * 60 * 60 * 1000); // 6 months
  const now = new Date();
  const elapsedDays = Math.max(0, Math.floor((now - startDate) / (1000 * 60 * 60 * 24)));
  const progressPercent = Math.min(100, Math.round((elapsedDays / 180) * 100));

  return (
    <div className="admin-view">
      <div className="admin-page-header">
        <h2 className="admin-page-title">📚 Current Curriculum Management</h2>
        <p className="admin-page-subtitle">Track versions, monitor cohorts, and force manual regenerations.</p>
      </div>

      {/* Course Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
        {COURSES.map(c => (
          <button
            key={c.id}
            onClick={() => setActiveTab(c.id)}
            style={{
              padding: '0.75rem 1.5rem',
              background: activeTab === c.id ? 'var(--primary)' : 'transparent',
              color: activeTab === c.id ? '#fff' : 'var(--text-muted)',
              border: 'none',
              borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner" style={{ margin: '3rem auto' }} /> : (
        <>
          {/* Current Curriculum Section */}
          <div className="card card-md" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div>
                <h6 style={{ fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem' }}>
                  <BookOpen size={20} color="var(--primary)" /> Active Curriculum (v{current?.version || 1})
                </h6>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> Start: {startDate.toLocaleDateString()}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} /> End: {endDate.toLocaleDateString()}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/curriculum/${activeTab}`)}>
                  <ExternalLink size={14} /> View Full
                </button>
                <button className="btn btn-primary btn-sm" onClick={handleGenerate} disabled={generating}>
                  {generating ? <span className="spin-icon">⏳</span> : <RefreshCw size={14} />} Gen New
                </button>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Current Trending Skill Integrated</span>
              <h5 style={{ color: 'var(--text-primary)', marginTop: '0.25rem' }}>{current?.generated_skill || 'Standard Track'}</h5>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                <span>Course Progress ({progressPercent}%)</span>
                <span>{elapsedDays} days elapsed / {180 - elapsedDays} days remaining</span>
              </div>
              <div style={{ height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progressPercent}%`, background: 'var(--success)' }} />
              </div>
            </div>
          </div>

          {/* Student Cohort Section */}
          <div className="card card-md" style={{ marginBottom: '2rem' }}>
            <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>👥 Active Cohorts (Version Split)</h6>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1, padding: '1.5rem', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ color: 'var(--success)', fontWeight: 700, fontSize: 'var(--text-sm)', marginBottom: '0.5rem' }}>Cohort {current?.version || 1} (Latest)</div>
                <div style={{ color: 'var(--text-primary)', fontSize: 'var(--text-2xl)', fontFamily: 'var(--font-display)', fontWeight: 800 }}>86 <span style={{fontSize:'var(--text-sm)', color:'var(--text-muted)', fontWeight:400}}>students</span></div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', marginTop: '0.5rem' }}>Using {current?.generated_skill || 'Standard'}</div>
              </div>
              {history.length > 0 && (
                <div style={{ flex: 1, padding: '1.5rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: 'var(--text-sm)', marginBottom: '0.5rem' }}>Cohort {history[0]?.version} (Legacy)</div>
                  <div style={{ color: 'var(--text-primary)', fontSize: 'var(--text-2xl)', fontFamily: 'var(--font-display)', fontWeight: 800 }}>34 <span style={{fontSize:'var(--text-sm)', color:'var(--text-muted)', fontWeight:400}}>students</span></div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', marginTop: '0.5rem' }}>Using {history[0]?.generated_skill || 'Standard'}</div>
                </div>
              )}
            </div>
          </div>

          {/* Past Curriculum History */}
          <div className="card card-md">
            <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Archive size={18} color="var(--text-muted)" /> Version Archive
            </h6>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
              <thead style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border)' }}>
                <tr>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)' }}>Version</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)' }}>Trending Skill</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)' }}>Generated Date</th>
                  <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Trigger</th>
                  <th style={{ padding: '1rem', textAlign: 'right', color: 'var(--text-muted)' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '1rem', color: 'var(--text-primary)', fontWeight: 700 }}>v{h.version}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{h.generated_skill || 'Standard'}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{new Date(h.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <span className="badge badge-info badge-sm">System Update</span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => window.alert(`Archive View:\nVersion: v${h.version}\nTrending Skill: ${h.generated_skill}\n\nNote: In production, this would render a read-only instance of the full curriculum.`)}><Archive size={12} /> View</button>
                    </td>
                  </tr>

                ))}
                {history.length === 0 && <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No previous versions found.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default CurrentCurriculum;
