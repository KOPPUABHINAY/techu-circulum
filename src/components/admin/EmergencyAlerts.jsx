// src/components/admin/EmergencyAlerts.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AlertTriangle, CheckCircle, X, Clock, Zap, RefreshCw, Loader2, History } from 'lucide-react';
import { runEmergencyCheck, getActiveAlerts, getAlertHistory, updateAlertStatus } from '../../agents/emergencyAlertAgent';
import { generateCurriculum } from '../../lib/curriculumGenerator';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';

const COURSE_LABELS = { 'data-science': 'Data Science + Agentic AI', 'full-stack': 'Full Stack + Edge AI', 'ui-ux': 'UI/UX + Spatial Design', 'all': 'All Courses' };
const TOAST = { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' };
const urgencyBorderColor = (u) => u === 'critical' ? 'rgba(239,68,68,0.5)' : u === 'high' ? 'rgba(245,158,11,0.4)' : 'rgba(59,130,246,0.3)';
const urgencyBadgeClass  = (u) => u === 'critical' ? 'badge-danger' : u === 'high' ? 'badge-warning' : 'badge-primary';

function timeAgo(iso) {
  if (!iso) return '';
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const EmergencyAlerts = () => {
  const [alerts, setAlerts]           = useState([]);
  const [history, setHistory]         = useState([]);
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [checking, setChecking]       = useState(false);
  const [lastCheck, setLastCheck]     = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [confirmAlert, setConfirmAlert] = useState(null);   // alert to approve
  const [approving, setApproving]     = useState(null);
  const intervalRef = useRef(null);
  const CHECK_INTERVAL = 60 * 60 * 1000; // 1 hour

  // ── Load data ─────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    const [active, hist] = await Promise.all([getActiveAlerts(), getAlertHistory(30)]);
    setAlerts(active);
    setHistory(hist);
    setLoadingAlerts(false);
  }, []);

  useEffect(() => {
    loadData();
    // Auto-check every hour
    intervalRef.current = setInterval(() => handleCheck(true), CHECK_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [loadData]); // eslint-disable-line

  // ── Manual / auto check ───────────────────────────────────────────────────
  const handleCheck = async (silent = false) => {
    if (checking) return;
    setChecking(true);
    try {
      const result = await runEmergencyCheck((spikes) => {
        setAlerts(prev => [...spikes.map((s, i) => ({ ...s, id: `new-${Date.now()}-${i}` })), ...prev]);
      });
      setLastCheck(new Date());
      if (!silent && result.spikesDetected.length === 0) {
        toast.success('✅ No spikes detected. Market is stable.', { style: TOAST });
      }
      if (!silent && result.spikesDetected.length > 0) {
        toast.error(`⚡ ${result.spikesDetected.length} spike(s) detected!`, { style: TOAST });
      }
      await loadData(); // refresh from DB
    } catch (err) {
      if (!silent) toast.error(`Check failed: ${err.message}`, { style: TOAST });
    } finally {
      setChecking(false);
    }
  };

  // ── Approve ───────────────────────────────────────────────────────────────
  const handleApproveConfirm = async () => {
    if (!confirmAlert) return;
    setApproving(confirmAlert.id);
    setConfirmAlert(null);
    try {
      // Update DB status
      const courseId = confirmAlert.affectedCourse === 'all' ? 'data-science' : confirmAlert.affectedCourse;
      await updateAlertStatus(confirmAlert.id, 'approved');

      // Trigger curriculum rebuild
      await generateCurriculum(courseId, confirmAlert.skillName, new Date());

      setAlerts(prev => prev.filter(a => a.id !== confirmAlert.id));
      toast.success(`✅ Curriculum restructured for ${COURSE_LABELS[courseId]} — ${confirmAlert.skillName} added!`, { style: TOAST, duration: 6000 });
      await loadData();
    } catch (err) {
      toast.error(`Approve failed: ${err.message}`, { style: TOAST });
    } finally {
      setApproving(null);
    }
  };

  // ── Reject ────────────────────────────────────────────────────────────────
  const handleReject = async (alert) => {
    await updateAlertStatus(alert.id, 'rejected');
    setAlerts(prev => prev.filter(a => a.id !== alert.id));
    toast('Alert rejected and archived.', { icon: '🗑️', style: TOAST });
    await loadData();
  };

  // ── Urgency color ─────────────────────────────────────────────────────────
  const statusBadgeStyle = (s) => ({
    approved: { background: 'rgba(16,185,129,0.15)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.3)' },
    rejected: { background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.2)' },
  }[s] || {});

  const weekCount = history.filter(h => new Date(h.detectedAt) > new Date(Date.now() - 7 * 86400000)).length;

  return (
    <div className="admin-view">
      {/* ── Header ── */}
      <div className="admin-page-header">
        <h2 className="admin-page-title">🚨 Emergency Alerts — Sudden Market Spikes</h2>
        <p className="admin-page-subtitle">AI monitors skill demand every hour. Approve spikes to trigger curriculum update.</p>
      </div>

      {/* ── Status bar ── */}
      <div className="admin-status-bar">
        <span className={`status-dot ${checking ? 'status-dot-pulse' : ''}`} />
        <span>Monitoring every 1 hour</span>
        <span>|</span>
        <span>Last Check: {lastCheck ? timeAgo(lastCheck) : 'Not run yet'}</span>
        <span>|</span>
        <span style={{ color: alerts.length > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>
          {alerts.length} Active Alert{alerts.length !== 1 ? 's' : ''}
        </span>
        <span>|</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
          This week: {weekCount} alert{weekCount !== 1 ? 's' : ''}
        </span>
        <button
          className="btn btn-primary btn-sm"
          id="run-emergency-check-btn"
          onClick={() => handleCheck(false)}
          disabled={checking}
          style={{ marginLeft: 'auto' }}
        >
          {checking
            ? <><Loader2 size={14} className="spin-icon" /> Checking…</>
            : <><RefreshCw size={14} /> Check Now</>
          }
        </button>
      </div>

      {/* ── Active Alerts ── */}
      {loadingAlerts ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <Loader2 size={32} className="spin-icon" />
        </div>
      ) : alerts.length === 0 ? (
        <div className="empty-state" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '4rem 2rem', textAlign: 'center' }}>
          <CheckCircle size={56} color="var(--success)" style={{ marginBottom: '1rem' }} />
          <h5 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No active alerts</h5>
          <p style={{ color: 'var(--text-muted)', maxWidth: 400, margin: '0 auto' }}>
            Agent checks every hour. Alerts appear when sudden skill spikes are detected in tech news.
          </p>
          <button className="btn btn-secondary btn-sm" onClick={() => handleCheck(false)} disabled={checking} style={{ marginTop: '1.5rem' }}>
            <RefreshCw size={14} /> Run Manual Check
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {alerts.map(alert => (
            <div
              key={alert.id}
              className="alert-card"
              id={`alert-${alert.id}`}
              style={{ borderColor: urgencyBorderColor(alert.urgency) }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                {/* Icon */}
                <div style={{
                  width: 48, height: 48, borderRadius: 'var(--radius-md)',
                  background: alert.urgency === 'critical' ? 'rgba(239,68,68,0.15)' : alert.urgency === 'high' ? 'rgba(245,158,11,0.12)' : 'rgba(59,130,246,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <AlertTriangle size={24} color={alert.urgency === 'critical' ? 'var(--danger)' : alert.urgency === 'high' ? 'var(--warning)' : 'var(--info)'} />
                </div>

                <div style={{ flex: 1 }}>
                  {/* Title row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <h6 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', margin: 0 }}>
                      ⚡ SPIKE: {alert.skillName}
                    </h6>
                    <span className={`badge ${urgencyBadgeClass(alert.urgency)} badge-sm`}>
                      {(alert.urgency || 'medium').toUpperCase()}
                    </span>
                    <span style={{ background: 'rgba(172,55,133,0.15)', color: 'var(--primary)', border: '1px solid rgba(172,55,133,0.3)', borderRadius: 'var(--radius-full)', fontSize: 11, padding: '2px 8px', fontWeight: 600 }}>
                      {COURSE_LABELS[alert.affectedCourse]}
                    </span>
                  </div>

                  {/* Spike % */}
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    <strong style={{ color: alert.urgency === 'critical' ? 'var(--danger)' : 'var(--warning)', fontSize: 'var(--text-lg)' }}>
                      +{alert.spikePercentage}%
                    </strong>{' '}
                    demand spike detected
                  </p>

                  {/* Evidence */}
                  {alert.evidence?.length > 0 && (
                    <ul style={{ margin: '0.5rem 0', paddingLeft: '1.25rem', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: 1.7 }}>
                      {alert.evidence.slice(0, 3).map((e, i) => <li key={i}>{e}</li>)}
                    </ul>
                  )}

                  {/* Recommendation */}
                  {alert.recommendation && (
                    <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius-md)', padding: '0.75rem', marginTop: '0.5rem', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      <strong style={{ color: 'var(--text-primary)' }}>Recommendation:</strong> {alert.recommendation}
                    </div>
                  )}

                  {/* Timestamp */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: 'var(--text-xs)', color: 'var(--text-disabled)', marginTop: '0.75rem' }}>
                    <Clock size={12} /> Detected {timeAgo(alert.detectedAt)}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  className="btn btn-sm"
                  id={`approve-alert-${alert.id}`}
                  disabled={approving === alert.id}
                  onClick={() => setConfirmAlert(alert)}
                  style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.3)' }}
                >
                  {approving === alert.id ? <Loader2 size={14} className="spin-icon" /> : <CheckCircle size={14} />}
                  ✅ Approve — Restructure Curriculum
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  id={`reject-alert-${alert.id}`}
                  onClick={() => handleReject(alert)}
                >
                  <X size={14} /> ❌ Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Alert History ── */}
      <div style={{ marginTop: '2rem' }}>
        <button
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: 'var(--text-sm)', padding: '0.5rem 0', marginBottom: '1rem' }}
          onClick={() => setShowHistory(h => !h)}
        >
          <History size={16} /> Alert History (Last 30 days) {showHistory ? '▲' : '▼'}
        </button>

        {showHistory && (
          <div className="card card-md">
            {history.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No resolved alerts yet.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Skill</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Detected</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Urgency</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Course</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{h.skillName}</td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>{timeAgo(h.detectedAt)}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span className={`badge ${urgencyBadgeClass(h.urgency)} badge-sm`}>{h.urgency}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>{COURSE_LABELS[h.affectedCourse]}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span style={{ ...statusBadgeStyle(h.status), borderRadius: 'var(--radius-full)', padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>
                          {h.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* ── Approve Confirmation Modal ── */}
      <Modal isOpen={!!confirmAlert} onClose={() => setConfirmAlert(null)} title="Confirm Curriculum Restructure" size="sm">
        <div className="modal-body">
          {confirmAlert && (
            <>
              <div style={{ padding: '1rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
                <div style={{ fontWeight: 700, color: 'var(--danger)', marginBottom: '0.25rem' }}>⚡ {confirmAlert.skillName} Spike</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>+{confirmAlert.spikePercentage}% demand detected</div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: '1rem' }}>This will trigger the following actions:</p>
              <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 2 }}>
                <li><strong style={{ color: 'var(--primary-light)' }}>New students:</strong> Fully restructure <em>{COURSE_LABELS[confirmAlert.affectedCourse === 'all' ? 'data-science' : confirmAlert.affectedCourse]}</em> curriculum to include {confirmAlert.skillName}</li>
                <li><strong style={{ color: 'var(--gold)' }}>Existing students:</strong> Add {confirmAlert.skillName} as an Add-on module</li>
              </ul>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary btn-md" onClick={() => setConfirmAlert(null)}>Cancel</button>
          <button className="btn btn-primary btn-md" id="confirm-approve-btn" onClick={handleApproveConfirm}>
            <Zap size={14} /> Yes, Restructure Curriculum
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default EmergencyAlerts;
