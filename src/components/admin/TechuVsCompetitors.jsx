// src/components/admin/TechuVsCompetitors.jsx
import React, { useState, useEffect } from 'react';
import { RefreshCw, BarChart2, Zap, AlertTriangle, CheckCircle } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, ZAxis } from 'recharts';
import { runCompetitorAnalysis, getLatestCompetitorAnalysis } from '../../agents/analyticsAgent';
import toast from 'react-hot-toast';

const TechuVsCompetitors = () => {
  const [data, setData] = useState(null);
  const [running, setRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = async () => {
    const latest = await getLatestCompetitorAnalysis();
    if (latest) setData(latest);
  };

  useEffect(() => { loadData(); }, []);

  const handleRun = async () => {
    setRunning(true);
    try {
      await runCompetitorAnalysis(msg => setStatusMsg(msg));
      await loadData();
      toast.success('Competitor analysis updated!');
    } catch (err) {
      toast.error('Failed to run analysis: ' + err.message);
    } finally {
      setRunning(false);
      setStatusMsg('');
    }
  };

  const radarData = data?.comparison_matrix || [
    { dimension: "Future Skills", techu: 95, upgrad: 75, scaler: 85, byjus: 60, coursera: 80 },
    { dimension: "Freshness", techu: 98, upgrad: 70, scaler: 80, byjus: 55, coursera: 85 },
    { dimension: "Placement", techu: 88, upgrad: 85, scaler: 92, byjus: 65, coursera: 70 },
    { dimension: "Value", techu: 90, upgrad: 70, scaler: 75, byjus: 60, coursera: 95 },
    { dimension: "Support", techu: 85, upgrad: 80, scaler: 90, byjus: 50, coursera: 60 }
  ];

  const scatterData = [
    { name: 'TechU', x: 2, y: 95, z: 200, fill: 'var(--primary)' },
    { name: 'upGrad', x: 4, y: 75, z: 100, fill: '#3B82F6' },
    { name: 'Scaler', x: 5, y: 85, z: 100, fill: '#8B5CF6' },
    { name: 'BYJU\'s', x: 3, y: 60, z: 100, fill: '#F97316' },
    { name: 'Coursera', x: 1, y: 80, z: 100, fill: '#10B981' }
  ];

  const advantages = data?.techu_advantages || ["Hyper-agile AI curriculum", "Agentic and Edge AI focus", "Cost-effective 6-month model"];
  const disadvantages = data?.techu_disadvantages || ["Newer brand, lower recognition", "Limited course variety (only 3)"];

  return (
    <div className="admin-view">
      <div className="admin-page-header">
        <h2 className="admin-page-title">⚔️ TechU vs Top EdTech Companies</h2>
        <p className="admin-page-subtitle">AI-powered competitive landscape analysis</p>
      </div>

      <div className="admin-status-bar">
        <span className={`status-dot ${running ? 'status-dot-pulse' : ''}`} />
        <span>Last Updated: {data?.run_at ? new Date(data.run_at).toLocaleString() : 'Never'}</span>
        <span>|</span>
        <span>Next Update: 7 days</span>
        <button className="btn btn-primary btn-sm" onClick={handleRun} disabled={running} style={{ marginLeft: 'auto' }}>
          {running ? <><span className="spin-icon">⏳</span> {statusMsg || 'Running...'}</> : <><RefreshCw size={14} /> Run Analysis Now</>}
        </button>
      </div>

      {/* Comparison Radar & Market Position */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card card-md">
          <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart2 size={18} color="var(--primary)" /> Comparison Radar
          </h6>
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="dimension" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Radar name="TechU" dataKey="techu" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.4} strokeWidth={3} />
              <Radar name="upGrad" dataKey="upgrad" stroke="#3B82F6" fill="transparent" strokeWidth={1} strokeDasharray="3 3" />
              <Radar name="Scaler" dataKey="scaler" stroke="#8B5CF6" fill="transparent" strokeWidth={1} strokeDasharray="3 3" />
              <Radar name="BYJU's" dataKey="byjus" stroke="#F97316" fill="transparent" strokeWidth={1} strokeDasharray="3 3" />
              <Radar name="Coursera" dataKey="coursera" stroke="#10B981" fill="transparent" strokeWidth={1} strokeDasharray="3 3" />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="card card-md">
          <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} color="var(--gold)" /> Market Position
          </h6>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '1rem' }}>
            X: Price (1=Low, 5=Premium) | Y: Future Skills Focus (0-100)
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" dataKey="x" name="Price" tick={{ fill: 'var(--text-muted)' }} domain={[0, 6]} />
              <YAxis type="number" dataKey="y" name="Future Skills" tick={{ fill: 'var(--text-muted)' }} domain={[40, 100]} />
              <ZAxis type="number" dataKey="z" range={[100, 300]} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ background: 'var(--bg-card)' }} />
              {scatterData.map((entry, index) => (
                <Scatter key={index} name={entry.name} data={[entry]} fill={entry.fill} />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Advantage Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ borderTop: '4px solid var(--success)', padding: '1.5rem' }}>
          <h6 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', marginBottom: '1rem' }}>
            <CheckCircle size={18} /> Where TechU Leads
          </h6>
          <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.8 }}>
            {advantages.map((adv, i) => <li key={i}>{adv}</li>)}
          </ul>
        </div>
        <div className="card" style={{ borderTop: '4px solid var(--danger)', padding: '1.5rem' }}>
          <h6 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--danger)', marginBottom: '1rem' }}>
            <AlertTriangle size={18} /> Areas for Improvement
          </h6>
          <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.8 }}>
            {disadvantages.map((dis, i) => <li key={i}>{dis}</li>)}
          </ul>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="card card-md">
        <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>Full Comparison Matrix</h6>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
            <thead style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border)' }}>
              <tr>
                <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)' }}>Company</th>
                <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)' }}>Courses</th>
                <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Future Skills</th>
                <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Placement</th>
                <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Price Range</th>
                <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)' }}>TechU's Edge</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ background: 'linear-gradient(90deg, rgba(172,55,133,0.1), rgba(99,102,241,0.1))', borderBottom: '1px solid var(--primary)' }}>
                <td style={{ padding: '1rem', fontWeight: 800, color: 'var(--primary-light)' }}>TechU</td>
                <td style={{ padding: '1rem', color: 'var(--text-primary)' }}>3 (Hyper-focused)</td>
                <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--success)', fontWeight: 700 }}>95/100</td>
                <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--success)', fontWeight: 700 }}>88%</td>
                <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--gold)', fontWeight: 700 }}>High Value</td>
                <td style={{ padding: '1rem', color: 'var(--text-primary)' }}>Agile AI curriculum generation</td>
              </tr>
              {data?.competitors?.map((comp, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{comp.name}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{comp.courses}</td>
                  <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    {radarData.find(r => r.dimension === "Future Skills")?.[comp.name.toLowerCase().replace(/[^a-z]/g, '')] || 'N/A'}/100
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    {radarData.find(r => r.dimension === "Placement")?.[comp.name.toLowerCase().replace(/[^a-z]/g, '')] || 'N/A'}%
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>{comp.priceRange}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                    {comp.weaknesses?.[0] || 'Slower updates'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TechuVsCompetitors;
