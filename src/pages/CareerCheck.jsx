// src/pages/CareerCheck.jsx
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, FileText, X, AlertCircle, Zap, Target, TrendingUp, ArrowRight,
  CheckCircle, Loader2, User, BrainCircuit,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { COURSES } from '../config';
import { extractTextFromFile, parseResumeWithAI, analyzeCareerFit } from '../lib/resumeParser';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import EnrollModal from '../components/enroll/EnrollModal';
import toast from 'react-hot-toast';
import './CareerCheck.css';

// ─── Fallback data (if AI fails) ─────────────────────────────────────────────
const FALLBACK_ANALYSIS = {
  topRecommendation: 'data-science',
  personalMessage: 'Based on your profile, TechU\'s courses are a great fit! Upload a resume to get personalized AI recommendations.',
  courses: [
    {
      courseId: 'data-science', matchPercentage: 82,
      whyThisFits: 'Strong analytical skills align well with Data Science. The Agentic AI track will give you a competitive edge in the job market.',
      futureRoles: ['Data Scientist', 'ML Engineer', 'AI Agent Developer'],
      matchedSkills: ['Python', 'SQL', 'Analytics'],
      skillGaps: ['Machine Learning', 'Deep Learning', 'Agentic AI'],
      skillGapChart: [
        { skill: 'Python', yours: 65, required: 90 },
        { skill: 'Statistics', yours: 40, required: 85 },
        { skill: 'ML/AI', yours: 15, required: 90 },
        { skill: 'SQL', yours: 55, required: 80 },
        { skill: 'Agentic AI', yours: 5, required: 85 },
      ],
      salaryExpectation: '₹6 LPA – ₹24 LPA',
    },
    {
      courseId: 'full-stack', matchPercentage: 69,
      whyThisFits: 'Web fundamentals present in your profile. Full Stack with Edge AI will make you a T-shaped developer.',
      futureRoles: ['Full Stack Developer', 'Frontend Engineer', 'Edge AI Developer'],
      matchedSkills: ['HTML/CSS', 'JavaScript'],
      skillGaps: ['React', 'Node.js', 'Edge AI'],
      skillGapChart: [
        { skill: 'HTML/CSS', yours: 60, required: 95 },
        { skill: 'JavaScript', yours: 45, required: 90 },
        { skill: 'React', yours: 10, required: 90 },
        { skill: 'Node.js', yours: 5, required: 85 },
        { skill: 'Edge AI', yours: 0, required: 80 },
      ],
      salaryExpectation: '₹5 LPA – ₹22 LPA',
    },
    {
      courseId: 'ui-ux', matchPercentage: 54,
      whyThisFits: 'Creative thinking is valuable for UI/UX. Spatial Design expertise is the rarest and fastest-growing design specialty.',
      futureRoles: ['UI/UX Designer', 'Product Designer', 'Spatial Designer'],
      matchedSkills: ['Figma basics', 'Visual design'],
      skillGaps: ['User Research', 'Prototyping', 'Spatial Design'],
      skillGapChart: [
        { skill: 'Figma', yours: 25, required: 95 },
        { skill: 'Research', yours: 15, required: 85 },
        { skill: 'Prototyping', yours: 10, required: 90 },
        { skill: 'Adobe XD', yours: 5, required: 80 },
        { skill: 'Spatial UI', yours: 0, required: 85 },
      ],
      salaryExpectation: '₹4 LPA – ₹20 LPA',
    },
  ],
};

// ─── Analysis step definitions ────────────────────────────────────────────────
const STEPS = [
  { id: 'reading',   label: 'Reading your resume...',        icon: <FileText size={18} /> },
  { id: 'parsing',   label: 'Extracting skills & projects...', icon: <BrainCircuit size={18} /> },
  { id: 'matching',  label: 'Matching to TechU courses...', icon: <Target size={18} /> },
];

const TOAST_STYLE = {
  background: 'var(--bg-card)',
  color: 'var(--text-primary)',
  border: '1px solid var(--border)',
};

const CareerCheck = () => {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [file, setFile]           = useState(null);
  const [status, setStatus]       = useState('idle'); // idle|analyzing|results|error
  const [activeStep, setActiveStep] = useState(0);
  const [dragOver, setDragOver]   = useState(false);
  const [errorMsg, setErrorMsg]   = useState('');
  const [analysis, setAnalysis]   = useState(null);
  const [resumeData, setResumeData] = useState(null);
  const [activeChart, setActiveChart] = useState(null);
  const [enrollModal, setEnrollModal] = useState({ open: false, course: null });

  // ── File Handling ────────────────────────────────────────────────────────────
  const handleFile = (f) => {
    if (!f) return;
    const allowed = /\.(pdf|doc|docx|txt)$/i;
    if (!allowed.test(f.name)) {
      setErrorMsg('Unsupported format. Please upload PDF, Word (.docx) or .txt');
      setStatus('error');
      return;
    }
    setFile(f);
    setStatus('idle');
    setErrorMsg('');
    setAnalysis(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  // ── AI Analysis Flow ─────────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!file || status === 'analyzing') return;
    setStatus('analyzing');
    setErrorMsg('');
    setActiveStep(0);

    try {
      // Step 1: Extract text
      let resumeText;
      try {
        resumeText = await extractTextFromFile(file);
      } catch (err) {
        throw new Error(err.message || "Couldn't read the file. Please try PDF or .txt format.");
      }

      if (resumeText.trim().length < 50) {
        throw new Error("Resume appears to be empty or image-based. Please use a text-based PDF or .docx.");
      }

      // Step 2: Parse resume structure
      setActiveStep(1);
      let parsed;
      try {
        parsed = await parseResumeWithAI(resumeText);
        setResumeData(parsed);
      } catch (err) {
        console.warn('[CareerCheck] Parse failed, using text fallback:', err.message);
        parsed = { name: 'Candidate', skills: [], projects: [], experience: [], education: [] };
      }

      // Step 3: Career fit analysis
      setActiveStep(2);
      let fit;
      try {
        fit = await analyzeCareerFit(parsed);
        // Validate: ensure we have 3 courses and different percentages
        if (!fit.courses || fit.courses.length < 3) throw new Error('Incomplete AI response');
      } catch (err) {
        console.warn('[CareerCheck] AI fit failed, using fallback:', err.message);
        fit = FALLBACK_ANALYSIS;
        toast.error('AI analysis had an issue — showing estimated results.', { style: TOAST_STYLE });
      }

      // Sort by match percentage descending
      fit.courses.sort((a, b) => b.matchPercentage - a.matchPercentage);
      setAnalysis(fit);
      setActiveChart(fit.courses[0]?.courseId || 'data-science');
      setStatus('results');

    } catch (err) {
      setErrorMsg(err.message || 'Analysis failed. Please try again.');
      setStatus('error');
    }
  };

  const getCourse = (id) => COURSES.find(c => c.id === id);
  const currentChartData = analysis?.courses?.find(c => c.courseId === activeChart)?.skillGapChart || [];

  return (
    <>
      <Navbar />
      <div style={{ paddingTop: 'var(--navbar-height)' }}>

        {/* ── Hero ──────────────────────────────────────────────────────────── */}
        <section className="cc-hero">
          <div className="cc-hero-orb cc-orb-1" aria-hidden="true" />
          <div className="cc-hero-orb cc-orb-2" aria-hidden="true" />
          <div className="container" style={{ position: 'relative', zIndex: 1 }}>
            <div className="cc-hero-content">
              <div className="section-tag">AI Career Analysis</div>
              <h1 className="cc-hero-title">
                Upload Your Resume.<br />
                <span className="gradient-text">Discover Your Path.</span>
              </h1>
              <p className="cc-hero-subtitle">
                Our AI reads your resume, maps your skills, and recommends the best TechU course — personalised for you.
              </p>
              <div className="cc-steps-row">
                {[
                  { icon: <Upload size={20} />, label: 'Upload Resume' },
                  { icon: <Zap size={20} />, label: 'AI Analyzes' },
                  { icon: <Target size={20} />, label: 'Get Insights' },
                ].map((step, i) => (
                  <React.Fragment key={i}>
                    <div className="cc-step">
                      <div className="cc-step-icon">{step.icon}</div>
                      <span>{step.label}</span>
                    </div>
                    {i < 2 && <div className="cc-step-arrow"><ArrowRight size={16} color="var(--border-hover)" /></div>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="container">

          {/* ── Upload Zone ────────────────────────────────────────────────── */}
          <section className="cc-upload-section">
            <div
              className={`cc-drop-zone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''} ${status === 'error' ? 'has-error' : ''}`}
              id="resume-drop-zone"
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => status !== 'analyzing' && !file && fileRef.current?.click()}
              role="button"
              tabIndex={0}
              aria-label="Drop resume here or click to upload"
            >
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                style={{ display: 'none' }}
                id="resume-file-input"
                onChange={(e) => handleFile(e.target.files[0])}
              />

              {status === 'error' ? (
                <div className="cc-drop-inner">
                  <div className="cc-drop-icon error"><AlertCircle size={40} color="var(--danger)" /></div>
                  <p style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: '0.5rem' }}>{errorMsg}</p>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={(e) => { e.stopPropagation(); setStatus('idle'); setFile(null); setErrorMsg(''); }}
                  >
                    Try Again
                  </button>
                </div>
              ) : file ? (
                <div className="cc-file-info">
                  <div className="cc-file-icon"><FileText size={32} color="var(--primary)" /></div>
                  <div>
                    <div className="cc-file-name">{file.name}</div>
                    <div className="cc-file-size">{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  {status !== 'analyzing' && (
                    <button
                      className="cc-remove-file"
                      id="remove-resume-btn"
                      onClick={(e) => { e.stopPropagation(); setFile(null); setStatus('idle'); setAnalysis(null); }}
                      aria-label="Remove file"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="cc-drop-inner">
                  <div className="cc-drop-icon"><Upload size={40} color="var(--primary)" /></div>
                  <h5 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    Drag &amp; Drop your resume here
                  </h5>
                  <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                    or <span style={{ color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}>Browse Files</span>
                  </p>
                  <p style={{ color: 'var(--text-disabled)', fontSize: 'var(--text-xs)', marginTop: '0.5rem' }}>
                    Supports: PDF, Word (.docx), TXT — max 5MB
                  </p>
                </div>
              )}
            </div>

            {/* Analyze Button */}
            {file && status !== 'results' && (
              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <button
                  className="btn btn-primary btn-lg"
                  id="analyze-resume-btn"
                  onClick={handleAnalyze}
                  disabled={status === 'analyzing'}
                >
                  {status === 'analyzing'
                    ? <><Loader2 size={18} className="spin-icon" /> Analyzing...</>
                    : <><Zap size={18} /> Analyze My Resume</>
                  }
                </button>
              </div>
            )}

            {/* Step Progress */}
            {status === 'analyzing' && (
              <div className="cc-progress-steps" id="analysis-progress">
                {STEPS.map((step, i) => (
                  <div
                    key={step.id}
                    className={`cc-progress-step ${i < activeStep ? 'done' : i === activeStep ? 'active' : 'waiting'}`}
                  >
                    <div className="cc-progress-icon">
                      {i < activeStep
                        ? <CheckCircle size={18} color="var(--success)" />
                        : i === activeStep
                          ? <Loader2 size={18} className="spin-icon" color="var(--primary)" />
                          : step.icon
                      }
                    </div>
                    <span>{step.label}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ── Results ────────────────────────────────────────────────────── */}
          {status === 'results' && analysis && (
            <>
              {/* Candidate Info Card */}
              {resumeData?.name && (
                <div className="cc-candidate-card" id="candidate-profile">
                  <div className="cc-candidate-avatar">
                    <User size={24} color="white" />
                  </div>
                  <div>
                    <h5 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>
                      {resumeData.name}
                    </h5>
                    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                      {resumeData.summary || `${(resumeData.skills || []).slice(0, 4).join(', ')}`}
                    </p>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    id="reanalyze-btn"
                    onClick={() => { setStatus('idle'); setAnalysis(null); setFile(null); }}
                    style={{ marginLeft: 'auto' }}
                  >
                    <X size={14} /> Clear
                  </button>
                </div>
              )}

              {/* Course Recommendation Cards */}
              <section className="cc-results-section">
                <div className="section-header">
                  <div className="section-tag">Analysis Complete</div>
                  <h2 className="section-title">
                    Your Course <span className="gradient-text">Recommendations</span>
                  </h2>
                  <p className="section-subtitle">AI-matched based on your actual skills and projects</p>
                </div>

                <div className="career-recommendations">
                  {analysis.courses.map((result, i) => {
                    const course = getCourse(result.courseId);
                    if (!course) return null;
                    const isTop = result.courseId === analysis.topRecommendation;
                    return (
                      <div key={result.courseId} className={`course-rec-card ${isTop ? 'top-match' : ''}`}>
                        {isTop && <div className="top-match-label">⭐ Best Match</div>}
                        <div className="rec-header" style={{ background: course.gradient }}>
                          <div className="rec-match-badge">{result.matchPercentage}% Match</div>
                          <h5 style={{ color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, marginTop: '0.5rem' }}>
                            {course.combinedTitle}
                          </h5>
                          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 'var(--text-sm)', marginTop: '0.25rem' }}>
                            Expected: {result.salaryExpectation}
                          </p>
                        </div>
                        <div className="rec-body">
                          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            {result.whyThisFits}
                          </p>

                          {result.matchedSkills?.length > 0 && (
                            <div className="rec-skills-section">
                              <div className="rec-skills-label" style={{ color: 'var(--success)' }}>✓ Your Matching Skills</div>
                              <div className="rec-skills-row">
                                {result.matchedSkills.map(s => (
                                  <span key={s} className="rec-skill-tag match">{s}</span>
                                ))}
                              </div>
                            </div>
                          )}

                          {result.skillGaps?.length > 0 && (
                            <div className="rec-skills-section">
                              <div className="rec-skills-label" style={{ color: 'var(--warning)' }}>→ Skills to Learn</div>
                              <div className="rec-skills-row">
                                {result.skillGaps.slice(0, 5).map(s => (
                                  <span key={s} className="rec-skill-tag learn">{s}</span>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="rec-careers">
                            <div className="rec-skills-label">Future Roles You Could Land</div>
                            {(result.futureRoles || course.careers.slice(0, 3)).map(career => (
                              <div key={career} className="rec-career-item">
                                <TrendingUp size={12} color="var(--success)" />
                                <span>{career}</span>
                              </div>
                            ))}
                          </div>

                          <button
                            className="btn btn-primary btn-md"
                            id={`cc-enroll-${result.courseId}`}
                            onClick={() => setEnrollModal({ open: true, course })}
                            style={{ width: '100%', marginTop: 'var(--space-4)' }}
                          >
                            Enroll Now — {course.duration}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Skill Gap Chart */}
              <section className="cc-chart-section">
                <div className="section-header">
                  <div className="section-tag">Skill Gap Analysis</div>
                  <h2 className="section-title">Your <span className="gradient-text">Skill Gap</span> Breakdown</h2>
                </div>

                <div className="chart-tabs">
                  {analysis.courses.map(c => {
                    const course = getCourse(c.courseId);
                    if (!course) return null;
                    return (
                      <button
                        key={c.courseId}
                        className={`chart-tab ${activeChart === c.courseId ? 'active' : ''}`}
                        id={`chart-tab-${c.courseId}`}
                        onClick={() => setActiveChart(c.courseId)}
                        style={activeChart === c.courseId ? { background: course.gradient, color: 'white', border: 'none' } : {}}
                      >
                        {course.title} — {c.matchPercentage}%
                      </button>
                    );
                  })}
                </div>

                <div className="chart-wrapper">
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={currentChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="skill" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} domain={[0, 100]} unit="%" />
                      <Tooltip
                        contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)' }}
                        formatter={(value, name) => [`${value}%`, name]}
                      />
                      <Legend wrapperStyle={{ color: 'var(--text-muted)', fontSize: 12 }} />
                      <Bar dataKey="yours" name="Your Level" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="required" name="Required Level" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Personal Suggestion */}
              <section className="cc-suggestion-section">
                <div className="personal-card">
                  <div className="personal-card-icon">
                    <Zap size={24} color="var(--gold)" />
                  </div>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                      Our Personal Recommendation
                    </h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginBottom: '1rem', lineHeight: 1.7 }}>
                      {analysis.personalMessage}
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-gold btn-md"
                        id="cc-suggestion-enroll-btn"
                        onClick={() => {
                          const topCourse = getCourse(analysis.topRecommendation);
                          if (topCourse) setEnrollModal({ open: true, course: topCourse });
                        }}
                      >
                        Start My Journey <ArrowRight size={16} />
                      </button>
                      <button
                        className="btn btn-outlined btn-md"
                        onClick={() => navigate(`/curriculum/${analysis.topRecommendation}`)}
                      >
                        View Curriculum
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </div>

      <Footer />
      <EnrollModal
        isOpen={enrollModal.open}
        onClose={() => setEnrollModal({ open: false, course: null })}
        course={enrollModal.course}
      />
    </>
  );
};

export default CareerCheck;
