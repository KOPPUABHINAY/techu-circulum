// src/pages/CurriculumView.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, ChevronDown, ChevronUp, Clock, Zap, RotateCcw, Play, Loader2, Sparkles } from 'lucide-react';
import { COURSES } from '../config';
import { getCurriculumWeeks, getWeekStatus, getDayStatus, isGrandTestWeek, getStartDate, setStartDate, resetCourse, getEndDate, getDaysLeft, getDayLabel, isFriday } from '../utils/curriculum';
import { generateCurriculum, getCurriculumFromDB } from '../lib/curriculumGenerator';
import { formatDate } from '../utils/dateHelpers';
import { useAuth } from '../hooks/useAuth';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Modal from '../components/common/Modal';
import NotFound from './NotFound';
import toast from 'react-hot-toast';
import './CurriculumView.css';

const STATUS_CONFIG = {
  completed: { color: 'var(--success)', bg: 'rgba(16,185,129,0.15)', label: 'Completed', dot: '#10B981' },
  ongoing: { color: 'var(--info)', bg: 'rgba(59,130,246,0.15)', label: 'Ongoing', dot: '#3B82F6' },
  upcoming: { color: 'var(--text-disabled)', bg: 'rgba(255,255,255,0.04)', label: 'Upcoming', dot: '#475569' },
  assessment: { color: 'var(--warning)', bg: 'rgba(245,158,11,0.15)', label: 'Assessment', dot: '#F59E0B' },
  grand_test: { color: 'var(--danger)', bg: 'rgba(239,68,68,0.15)', label: 'Grand Test', dot: '#EF4444' },
};

const DayRow = ({ weekNum, dayIdx, weekData, startDate }) => {
  const [open, setOpen] = useState(false);
  const dayLabel = getDayLabel(dayIdx);
  const isFri = isFriday(dayIdx);
  const isGT = isFri && isGrandTestWeek(weekNum);
  let status = getDayStatus(weekNum, dayIdx, startDate);
  if (isFri && isGT) status = 'grand_test';
  else if (isFri) status = 'assessment';
  const sc = STATUS_CONFIG[status];

  return (
    <div className={`day-row ${open ? 'open' : ''}`} id={`day-w${weekNum}-d${dayIdx}`}>
      <div className="day-row-header" onClick={() => setOpen(!open)} role="button" tabIndex={0} onKeyPress={e => e.key === 'Enter' && setOpen(!open)}>
        <div className="day-label-wrap">
          <span className="day-dot" style={{ background: sc.dot }} />
          <span className="day-name">{dayLabel}</span>
          <span className="day-number" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginLeft: '4px' }}>Day {(weekNum - 1) * 5 + dayIdx + 1}</span>
        </div>
        <div className="day-topic-col">
          {isGT ? (
            <span className="grand-test-label">🔴 GRAND TEST</span>
          ) : isFri ? (
            <span style={{ color: 'var(--warning)', fontSize: 'var(--text-sm)', fontWeight: 600 }}>📋 Weekly Assessment</span>
          ) : (
            <span className="day-topic">{weekData.morning?.split(',')[0] || weekData.topic}</span>
          )}
        </div>
        <div className="day-status-wrap">
          <span className="day-status-badge" style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.dot}44` }}>
            {sc.label}
          </span>
          {open ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
        </div>
      </div>
      {open && (
        <div className="day-detail">
          {isFri ? (
            isGT ? (
              <div style={{ padding: '1rem', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <p style={{ fontWeight: 700, color: 'var(--danger)', marginBottom: '0.5rem' }}>🔴 Grand Test — Week {weekNum} Cumulative Assessment</p>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Covers all topics from previous weeks. Duration: 3 hours. Results announced within 24 hours.</p>
              </div>
            ) : (
              <div style={{ padding: '1rem', background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <p style={{ fontWeight: 700, color: 'var(--warning)', marginBottom: '0.5rem' }}>📋 Assessment: {weekData.topic}</p>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Morning: Assessment (9 AM – 12 PM) | Afternoon: Review session (2 PM – 4 PM)</p>
              </div>
            )
          ) : (
            <div className="day-detail-grid">
              <div className="day-detail-item">
                <div className="detail-icon">🌅</div>
                <div>
                  <div className="detail-label">Morning Class (9:00 – 11:00 AM)</div>
                  <div className="detail-value">{weekData.morning}</div>
                </div>
              </div>
              <div className="day-detail-item">
                <div className="detail-icon">💻</div>
                <div>
                  <div className="detail-label">Afternoon Practice (2:00 – 4:00 PM)</div>
                  <div className="detail-value">{weekData.afternoon}</div>
                </div>
              </div>
              <div className="day-detail-item">
                <div className="detail-icon">📝</div>
                <div>
                  <div className="detail-label">Evening Quiz (6:00 – 6:30 PM)</div>
                  <div className="detail-value">{weekData.quiz}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const WeekCard = ({ week, startDate }) => {
  const [expanded, setExpanded] = useState(false);
  const status = getWeekStatus(week.week, startDate);
  const sc = STATUS_CONFIG[status];
  const isGT = isGrandTestWeek(week.week);

  return (
    <div className={`week-card ${status}`} id={`week-${week.week}`}>
      <div className="week-card-header" onClick={() => setExpanded(!expanded)} role="button" tabIndex={0} onKeyPress={e => e.key === 'Enter' && setExpanded(!expanded)}>
        <div className="week-header-left">
          <div className="week-number-badge" style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.dot}44` }}>
            WEEK {week.week}
          </div>
          <div>
            <div className="week-topic">{week.topic}</div>
            <div className="week-module" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{week.module}</div>
          </div>
        </div>
        <div className="week-header-right">
          {isGT && <span className="grand-test-chip">🔴 Grand Test</span>}
          <span className="day-status-badge" style={{ background: sc.bg, color: sc.color }}>
            {sc.label}
          </span>
          {expanded ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
        </div>
      </div>
      {expanded && (
        <div className="week-days">
          {[0, 1, 2, 3, 4].map(dayIdx => (
            <DayRow key={dayIdx} weekNum={week.week} dayIdx={dayIdx} weekData={week} startDate={startDate} />
          ))}
        </div>
      )}
    </div>
  );
};

const TOAST_STYLE = { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' };

const CurriculumView = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const course = COURSES.find(c => c.id === courseId);

  const [startDate, setStartDateState] = useState(() => getStartDate(courseId));
  const [dateModal, setDateModal]       = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [daysLeft, setDaysLeft]         = useState(null);
  const [generating, setGenerating]     = useState(false);
  const [generateMsg, setGenerateMsg]   = useState('');
  const [aiTrendingWeeks, setAiTrendingWeeks] = useState(null); // AI-generated weeks 19-24
  const [trendingSkill, setTrendingSkill]     = useState(null);
  const [dbVersion, setDbVersion]             = useState(null);

  // Load from Supabase on mount
  const loadFromDB = useCallback(async () => {
    if (!courseId) return;
    const dbData = await getCurriculumFromDB(courseId);
    if (dbData) {
      setAiTrendingWeeks(dbData.trendingWeeks || null);
      setTrendingSkill(dbData.trendingSkill || null);
      setDbVersion(dbData.version || null);
      if (dbData.startDate) {
        const d = new Date(dbData.startDate);
        setStartDateState(d);
        setStartDate(courseId, d);
      }
    }
  }, [courseId]);

  useEffect(() => { loadFromDB(); }, [loadFromDB]);

  useEffect(() => {
    if (!course) return;
    setStartDateState(getStartDate(courseId));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  useEffect(() => {
    if (!startDate) { setDaysLeft(null); return; }
    const endDate = getEndDate(startDate);
    const updateDays = () => setDaysLeft(getDaysLeft(endDate));
    updateDays();
    const iv = setInterval(updateDays, 60000);
    return () => clearInterval(iv);
  }, [startDate]);

  if (!course) return <NotFound />;

  const handleStartCourse = () => {
    if (!isAdmin) return;
    setSelectedDate(new Date().toISOString().split('T')[0]);
    setDateModal(true);
  };

  const handleConfirmStart = async () => {
    if (!selectedDate) return;
    const d = new Date(selectedDate);
    setDateModal(false);

    // Save start date locally immediately
    setStartDate(courseId, d);
    setStartDateState(d);

    // Generate AI curriculum
    const skill = course.trendingTitle || 'Agentic AI';
    setGenerating(true);
    setGenerateMsg(`Generating 24-week curriculum with AI (trending: ${skill})...`);

    try {
      const result = await generateCurriculum(courseId, skill, d);
      setAiTrendingWeeks(result.trendingWeeks);
      setTrendingSkill(skill);
      if (result.savedVersion) setDbVersion(result.savedVersion);
      toast.success(
        result.savedToDb
          ? `✅ Curriculum generated & saved! Course v${result.savedVersion} started.`
          : `✅ Curriculum generated! (Supabase save skipped — running offline)`,
        { style: TOAST_STYLE, duration: 5000 }
      );
    } catch (err) {
      console.error('[CurriculumView] Generate failed:', err);
      toast.error(`AI generation failed: ${err.message}`, { style: TOAST_STYLE, duration: 6000 });
    } finally {
      setGenerating(false);
      setGenerateMsg('');
    }
  };

  const handleReset = () => {
    if (!isAdmin) return;
    resetCourse(courseId);
    setStartDateState(null);
    setDaysLeft(null);
    setAiTrendingWeeks(null);
    setTrendingSkill(null);
    toast.success('Course reset.', { style: TOAST_STYLE });
  };

  // Merge static (weeks 1-18) + AI-generated or static (weeks 19-24)
  const weeks = getCurriculumWeeks(courseId);
  const staticWeeks18 = weeks.slice(0, 18);
  const trendingWeeks = aiTrendingWeeks
    ? aiTrendingWeeks.map((w, i) => ({
        ...weeks[18 + i],            // keep static as base
        ...w,                         // override with AI data
        week: w.weekNumber || (19 + i),
        aiGenerated: true,
      }))
    : weeks.slice(18, 24);

  const allWeeks = [...staticWeeks18, ...trendingWeeks];

  const MONTHS = [
    { label: 'Month 1', subtitle: 'Foundation & Core Skills',    weeks: allWeeks.slice(0, 4),  ai: false },
    { label: 'Month 2', subtitle: 'Core Mastery',                weeks: allWeeks.slice(4, 8),  ai: false },
    { label: 'Month 3', subtitle: 'Advanced Concepts',           weeks: allWeeks.slice(8, 12), ai: false },
    { label: 'Month 4', subtitle: 'Intensive Specialisation',    weeks: allWeeks.slice(12, 16),ai: false },
    { label: 'Month 5', subtitle: aiTrendingWeeks ? `🔥 AI-Generated: ${trendingSkill}` : 'Integration & Projects', weeks: allWeeks.slice(16, 20), ai: !!aiTrendingWeeks },
    { label: 'Month 6', subtitle: aiTrendingWeeks ? `🔥 AI-Generated: Capstone & Graduation` : 'Capstone & Graduation', weeks: allWeeks.slice(20, 24), ai: !!aiTrendingWeeks },
  ];

  const endDate = startDate ? getEndDate(startDate) : null;

  return (
    <>
      <Navbar />

      {/* Header */}
      <div className="cv-header">
        <div className="cv-header-bg" style={{ background: course.gradient }} />
        <div className="container" style={{ position: 'relative', zIndex: 1, paddingTop: 'calc(var(--navbar-height) + 2rem)', paddingBottom: '2rem' }}>
          <button onClick={() => navigate(-1)} className="cv-back-btn">← Back</button>
          <div className="cv-header-tag">{course.trendingTitle} Track</div>
          <h1 className="cv-header-title">{course.combinedTitle}</h1>
          <p className="cv-header-subtitle">Complete 24-Week Curriculum</p>
          {aiTrendingWeeks && (
            <span className="badge badge-gold badge-sm" style={{ marginTop: '0.5rem' }}>
              <Sparkles size={12} /> AI-Generated v{dbVersion} — {trendingSkill}
            </span>
          )}
        </div>
      </div>

      <div className="container">
        {/* Meta cards */}
        <div className="cv-meta-grid" id="curriculum-meta">
          <div className="cv-meta-card">
            <div className="cv-meta-label"><Clock size={14} /> Duration</div>
            <div className="cv-meta-value">6 Months / 24 Weeks</div>
          </div>
          <div className="cv-meta-card">
            <div className="cv-meta-label"><Calendar size={14} /> Start Date</div>
            <div className="cv-meta-value">{startDate ? formatDate(startDate) : <span style={{ color: 'var(--text-disabled)' }}>Not Started</span>}</div>
          </div>
          <div className="cv-meta-card">
            <div className="cv-meta-label"><Calendar size={14} /> End Date</div>
            <div className="cv-meta-value">{endDate ? formatDate(endDate) : <span style={{ color: 'var(--text-disabled)' }}>Not Started</span>}</div>
          </div>
          <div className="cv-meta-card" style={{ borderColor: daysLeft !== null ? 'rgba(245,158,11,0.3)' : 'var(--border)' }}>
            <div className="cv-meta-label"><Zap size={14} /> Days Left</div>
            <div className="cv-meta-value" style={{ color: daysLeft !== null ? 'var(--gold)' : 'var(--text-disabled)', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem' }}>
              {daysLeft !== null ? `${daysLeft} days` : 'Not Started'}
            </div>
          </div>
        </div>

        {/* AI Generating Overlay */}
        {generating && (
          <div id="curriculum-generating" style={{
            padding: '2rem', margin: '1rem 0',
            background: 'linear-gradient(135deg, rgba(172,55,133,0.1), rgba(99,102,241,0.1))',
            border: '1px solid rgba(172,55,133,0.3)',
            borderRadius: 'var(--radius-xl)',
            display: 'flex', alignItems: 'center', gap: '1rem',
          }}>
            <Loader2 size={24} className="spin-icon" color="var(--primary)" />
            <div>
              <div style={{ fontWeight: 600, color: 'var(--primary-light)', marginBottom: '0.25rem' }}>
                {generateMsg}
              </div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                This takes about 15-30 seconds. Please wait...
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="cv-controls">
          <div className="cv-legend">
            <div className="legend-item"><span className="legend-dot" style={{ background: '#10B981' }} />Completed</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#3B82F6' }} />Ongoing</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#475569' }} />Upcoming</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#F59E0B' }} />Assessment (Fri)</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#EF4444' }} />Grand Test</div>
          </div>
          <div className="cv-control-btns">
            {isAdmin ? (
              <>
                <button
                  className="btn btn-primary btn-sm"
                  id="start-course-btn"
                  onClick={handleStartCourse}
                  disabled={generating}
                >
                  {generating
                    ? <><Loader2 size={14} className="spin-icon" /> Generating...</>
                    : <><Play size={14} /> Start Course</>
                  }
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  id="reset-course-btn"
                  onClick={handleReset}
                  disabled={generating}
                >
                  <RotateCcw size={14} /> Reset
                </button>
              </>
            ) : (
              <div className="tooltip-wrapper">
                <button className="btn btn-secondary btn-sm" disabled title="Only admin can start the course" id="start-course-disabled">
                  <Play size={14} /> Start Course
                </button>
                <div className="tooltip-content">Only admin can start the course</div>
              </div>
            )}
          </div>
        </div>

        {/* 24-Week Grid */}
        <div className="cv-weeks-container">
          {MONTHS.map((month, mi) => (
            <div key={mi} className="cv-month-block">
              <div className="cv-month-header">
                <div className="cv-month-label">{month.label}</div>
                <div className="cv-month-subtitle"
                  style={month.ai ? { color: 'var(--gold)' } : {}}
                >
                  — {month.subtitle}
                  {month.ai && (
                    <span className="badge badge-gold badge-sm" style={{ marginLeft: '0.5rem' }}>
                      <Sparkles size={10} /> AI
                    </span>
                  )}
                </div>
              </div>
              <div className="cv-month-weeks">
                {month.weeks.map(week => (
                  <WeekCard key={week.week} week={week} startDate={startDate} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />

      {/* Date Picker Modal */}
      <Modal isOpen={dateModal} onClose={() => setDateModal(false)} title="Set Course Start Date" size="sm">
        <div className="modal-body">
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginBottom: '1rem' }}>
            Select the start date for <strong style={{ color: 'var(--primary-light)' }}>{course.combinedTitle}</strong>. This will activate the course calendar and track progress.
          </p>
          <div className="form-group">
            <label className="form-label" htmlFor="course-start-date">Start Date</label>
            <input
              id="course-start-date"
              type="date"
              className="form-input"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary btn-md" onClick={() => setDateModal(false)}>Cancel</button>
          <button className="btn btn-primary btn-md" id="confirm-start-date-btn" onClick={handleConfirmStart}>Confirm & Start</button>
        </div>
      </Modal>
    </>
  );
};

export default CurriculumView;
