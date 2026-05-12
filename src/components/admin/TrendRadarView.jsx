// src/components/admin/TrendRadarView.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RefreshCw, Radio, TrendingUp, Zap, Clock, ChevronDown, ChevronUp, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { runTrendRadar, getLatestTrendRun, getTrendHistory } from '../../agents/trendRadarAgent';
import { generateCurriculum } from '../../lib/curriculumGenerator';
import toast from 'react-hot-toast';

const COURSE_LABELS = { 'data-science': 'Data Science + Agentic AI', 'full-stack': 'Full Stack + Edge AI', 'ui-ux': 'UI/UX + Spatial Design' };
const COURSE_COLORS = { 'data-science': 'var(--primary)', 'full-stack': 'var(--accent)', 'ui-ux': 'var(--gold)' };
const TOAST = { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' };

const scoreColor = (s) => s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--gold)' : 'var(--text-muted)';
const urgencyBg  = (u) => u === 'critical' ? 'rgba(239,68,68,0.15)' : u === 'high' ? 'rgba(245,158,11,0.15)' : 'rgba(59,130,246,0.1)';
const urgencyCol = (u) => u === 'critical' ? 'var(--danger)' : u === 'high' ? 'var(--warning)' : 'var(--info)';

function formatRelativeTime(isoStr) {
  if (!isoStr) return 'Never';
  const diff = Date.now() - new Date(isoStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr${h > 1 ? 's' : ''} ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const TrendRadarView = () => {
  const [data, setData]           = useState(null);
  const [history, setHistory]     = useState([]);
  const [running, setRunning]     = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [sortKey, setSortKey]     = useState('rank');
  const [sortDir, setSortDir]     = useState('asc');
  const [expanded, setExpanded]   = useState({});
  const [approving, setApproving] = useState(null);
  const [nextRun, setNextRun]     = useState(6 * 60);       // minutes
  const timerRef = useRef(null);
  const countRef = useRef(null);
  const RUN_INTERVAL_MS = 6 * 60 * 60 * 1000;

  // ── Load latest from DB on mount ──────────────────────────────────────────
  const loadLatest = useCallback(async () => {
    const [latest, hist] = await Promise.all([getLatestTrendRun(), getTrendHistory(30)]);
    if (latest) setData(latest);
    if (hist.length) setHistory(hist);
  }, []);

  useEffect(() => {
    loadLatest();
    // Schedule auto-run every 6 hrs
    timerRef.current = setInterval(() => handleRun(true), RUN_INTERVAL_MS);
    // Countdown ticker
    countRef.current = setInterval(() => setNextRun(p => p <= 1 ? 360 : p - 1), 60000);
    return () => { clearInterval(timerRef.current); clearInterval(countRef.current); };
  }, [loadLatest]); // eslint-disable-line

  // ── Run agent ─────────────────────────────────────────────────────────────
  const handleRun = async (silent = false) => {
    if (running) return;
    setRunning(true);
    setNextRun(360);
    try {
      const result = await runTrendRadar((msg) => setStatusMsg(msg));
      setData(result);
      await loadLatest(); // refresh history
      if (!silent) toast.success(`✅ Trend Radar updated! ${result.articlesProcessed} articles analysed.`, { style: TOAST, duration: 5000 });
    } catch (err) {
      toast.error(`Radar run failed: ${err.message}`, { style: TOAST });
    } finally {
      setRunning(false);
      setStatusMsg('');
    }
  };

  // ── Approve match → trigger curriculum generation ─────────────────────────
  const handleApprove = async (match) => {
    setApproving(match.courseId);
    try {
      const result = await generateCurriculum(match.courseId, match.recommendedTrendingSkill, new Date());
      toast.success(
        result.savedToDb
          ? `✅ ${COURSE_LABELS[match.courseId]} curriculum updated with ${match.recommendedTrendingSkill}!`
          : `✅ Curriculum regenerated (DB save pending).`,
        { style: TOAST, duration: 6000 }
      );
    } catch (err) {
      toast.error(`Curriculum update failed: ${err.message}`, { style: TOAST });
    } finally {
      setApproving(null);
    }
  };

  // ── Sort skills table ─────────────────────────────────────────────────────
  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };
  const sortedSkills = [...(data?.topTrendingSkills || [])].sort((a, b) => {
    const av = a[sortKey]; const bv = b[sortKey];
    const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
    return sortDir === 'asc' ? cmp : -cmp;
  });

  // ── Radar chart data ──────────────────────────────────────────────────────
  const radarData = (data?.topTrendingSkills || []).slice(0, 8).map(s => ({
    skill: s.skillName.length > 14 ? s.skillName.slice(0, 13) + '…' : s.skillName,
    score: s.demandScore,
  }));

  // ── History line chart ────────────────────────────────────────────────────
  const TOP_SKILLS = (data?.topTrendingSkills || []).slice(0, 5).map(s => s.skillName);
  const lineData = history.map(row => {
    const point = { time: new Date(row.runAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) };
    TOP_SKILLS.forEach(name => {
      const found = row.skills.find(s => s.skillName === name);
      point[name] = found?.demandScore || null;
    });
    return point;
  });
  const LINE_COLORS = ['var(--primary)', 'var(--accent)', 'var(--gold)', 'var(--success)', 'var(--info)'];

  const Th = ({ label, k }) => (
    <th style={{ padding: '0.75rem 1rem', fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none' }}
        onClick={() => toggleSort(k)}>
      {label} {sortKey === k ? (sortDir === 'asc' ? '↑' : '↓') : '⇅'}
    </th>
  );

  return (
    <div className="admin-view">
      {/* ── Header ── */}
      <div className="admin-page-header">
        <h2 className="admin-page-title">🌐 Trend Radar — AI Market Intelligence</h2>
        <p className="admin-page-subtitle">Real-time skill demand analysis powered by AI + live news feeds</p>
      </div>

      {/* ── Status bar ── */}
      <div className="admin-status-bar">
        <span className={`status-dot ${running ? 'status-dot-pulse' : ''}`} />
        <span>Last Run: {data?.runAt ? formatRelativeTime(data.runAt) : 'Never'}</span>
        <span>|</span>
        <span>Next Run: {Math.floor(nextRun / 60)}h {nextRun % 60}m</span>
        <span>|</span>
        <span style={{ color: 'var(--success)' }}>● Status: {running ? 'Running…' : 'Active'}</span>
        <span>|</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
          {data?.articlesProcessed ? `${data.articlesProcessed} articles processed` : '3 API sources'}
        </span>
        <button
          className="btn btn-primary btn-sm"
          id="run-trend-radar-btn"
          onClick={() => handleRun(false)}
          disabled={running}
          style={{ marginLeft: 'auto' }}
        >
          {running
            ? <><Loader2 size={14} className="spin-icon" /> {statusMsg || 'Running…'}</>
            : <><RefreshCw size={14} /> Run Now</>
          }
        </button>
      </div>

      {/* ── KPI Cards ── */}
      <div className="admin-kpi-grid">
        {[
          { label: 'Top Trending Skill',  value: data?.topTrendingSkills?.[0]?.skillName || '—',    sub: data?.topTrendingSkills?.[0]?.growthRate || 'No data',    color: 'var(--primary)' },
          { label: 'Fastest Rising',      value: data?.topTrendingSkills?.[1]?.skillName || '—',    sub: data?.topTrendingSkills?.[1]?.growthRate || 'No data',    color: 'var(--accent)'  },
          { label: 'Courses Aligned',     value: `${data?.courseMatches?.length || 0}/3`,           sub: 'All courses analysed',                                   color: 'var(--success)' },
          { label: 'Avg Skill Gap Score', value: data?.topTrendingSkills?.length
              ? Math.round(data.topTrendingSkills.slice(0,5).reduce((s,x)=>s+x.demandScore,0)/Math.min(5,data.topTrendingSkills.length)) + '/100'
              : '—',                                                                                  sub: 'Top 5 avg demand',                                       color: 'var(--gold)'    },
        ].map((kpi, i) => (
          <div key={i} className="admin-kpi-card">
            <div className="kpi-label">{kpi.label}</div>
            <div className="kpi-value" style={{ color: kpi.color, fontSize: 'var(--text-2xl)', fontFamily: 'var(--font-display)', fontWeight: 800 }}>{kpi.value}</div>
            <div className="kpi-change">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Layer 2: Radar + Trending List ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card card-md">
          <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Radio size={18} color="var(--primary)" /> Top Future Skills Radar
          </h6>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Radar name="Demand Score" dataKey="score" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-primary)' }}
                  formatter={(v) => [`${v}/100`, 'Demand']} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              Click "Run Now" to generate radar data
            </div>
          )}
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>
            Last analysed: {data?.runAt ? new Date(data.runAt).toLocaleString('en-IN') : 'Never'}
          </p>
        </div>

        <div className="card card-md">
          <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="var(--success)" /> Top Trending Skills This Run
          </h6>
          {(data?.topTrendingSkills || []).slice(0, 8).map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(172,55,133,0.15)', color: 'var(--primary)', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {s.rank}
                </span>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{s.skillName}</span>
              </div>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--success)' }}>{s.growthRate}</span>
            </div>
          ))}
          {!data && <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', textAlign: 'center', marginTop: '2rem' }}>Run the agent to see live data</p>}
        </div>
      </div>

      {/* ── Layer 3A: Top 10 Skills Table ── */}
      <div className="card card-md" style={{ marginBottom: '1.5rem' }}>
        <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={18} color="var(--gold)" /> Top {sortedSkills.length} Future-Booming Skills
        </h6>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
            <thead style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border)' }}>
              <tr>
                <Th label="Rank" k="rank" />
                <Th label="Skill" k="skillName" />
                <Th label="Score" k="demandScore" />
                <Th label="Growth" k="growthRate" />
                <Th label="Mainstream" k="timeToMainstream" />
                <Th label="Category" k="category" />
              </tr>
            </thead>
            <tbody>
              {sortedSkills.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No data — click Run Now</td></tr>
              ) : sortedSkills.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontWeight: 700 }}>#{s.rank}</td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{s.skillName}</td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span style={{ background: `${scoreColor(s.demandScore)}22`, color: scoreColor(s.demandScore), border: `1px solid ${scoreColor(s.demandScore)}44`, borderRadius: 'var(--radius-full)', padding: '2px 10px', fontSize: 12, fontWeight: 700 }}>
                      {s.demandScore}/100
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--success)', fontWeight: 700 }}>{s.growthRate}</td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>{s.timeToMainstream}</td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent)', borderRadius: 'var(--radius-full)', padding: '2px 10px', fontSize: 11 }}>{s.category}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Layer 3B: Course Match Cards ── */}
      <div className="card card-md" style={{ marginBottom: '1.5rem' }}>
        <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
          🎯 TechU Course + Trending Skill Match
        </h6>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem' }}>
          {(data?.courseMatches || [{ courseId: 'data-science' }, { courseId: 'full-stack' }, { courseId: 'ui-ux' }]).map((m, i) => {
            const isExp = expanded[m.courseId];
            const color = COURSE_COLORS[m.courseId] || 'var(--primary)';
            return (
              <div key={i} className="card" style={{ borderColor: color + '44', padding: '1.25rem' }}>
                <div style={{ fontSize: 'var(--text-xs)', color, fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  {COURSE_LABELS[m.courseId]}
                </div>
                {m.currentTrendingSkill ? (
                  <>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Current: {m.currentTrendingSkill}</div>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: 'var(--text-sm)' }}>
                      → {m.recommendedTrendingSkill}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 800, color }}>{m.matchScore}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '4px' }}>Match Score / 100</div>
                        <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3 }}>
                          <div style={{ height: '100%', width: `${m.matchScore}%`, background: color, borderRadius: 3, transition: 'width 0.8s ease' }} />
                        </div>
                      </div>
                    </div>
                    <button
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 'var(--text-xs)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '0.75rem', padding: 0 }}
                      onClick={() => setExpanded(e => ({ ...e, [m.courseId]: !isExp }))}
                    >
                      {isExp ? <ChevronUp size={12} /> : <ChevronDown size={12} />} Why this match?
                    </button>
                    {isExp && (
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '0.75rem', lineHeight: 1.6 }}>{m.matchReason}</p>
                    )}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-sm"
                        id={`approve-match-${m.courseId}`}
                        disabled={approving === m.courseId}
                        onClick={() => handleApprove(m)}
                        style={{ flex: 1, background: 'rgba(16,185,129,0.15)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.3)', fontSize: 11 }}
                      >
                        {approving === m.courseId ? <Loader2 size={12} className="spin-icon" /> : <CheckCircle size={12} />} Approve
                      </button>
                      <button className="btn btn-sm" style={{ flex: 1, background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.2)', fontSize: 11 }}>
                        <XCircle size={12} /> Reject
                      </button>
                    </div>
                  </>
                ) : (
                  <p style={{ color: 'var(--text-disabled)', fontSize: 'var(--text-xs)', marginTop: '1rem' }}>Run agent to see match data</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Layer 3C: Market Insights ── */}
      {data?.marketInsights?.length > 0 && (
        <div className="card card-md" style={{ marginBottom: '1.5rem' }}>
          <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>💡 AI Market Intelligence</h6>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.marketInsights.map((ins, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1rem',
                borderLeft: `4px solid ${urgencyCol(ins.importance)}`,
                background: urgencyBg(ins.importance),
                borderRadius: '0 var(--radius-md) var(--radius-md) 0',
              }}>
                <div style={{ flex: 1, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{ins.insight}</div>
                <span style={{ background: urgencyBg(ins.importance), color: urgencyCol(ins.importance), border: `1px solid ${urgencyCol(ins.importance)}44`, borderRadius: 'var(--radius-full)', padding: '2px 8px', fontSize: 11, fontWeight: 700, flexShrink: 0, textTransform: 'uppercase' }}>
                  {ins.importance}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Layer 3D: History Chart ── */}
      {lineData.length > 1 && (
        <div className="card card-md" style={{ marginBottom: '1.5rem' }}>
          <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} color="var(--text-muted)" /> Trend History (Last {lineData.length} Runs)
          </h6>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lineData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} unit="%" />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
              <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-muted)' }} />
              {TOP_SKILLS.map((name, i) => (
                <Line key={name} type="monotone" dataKey={name} stroke={LINE_COLORS[i]} strokeWidth={2} dot={false} connectNulls />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default TrendRadarView;
