// src/pages/CourseDetail.jsx
import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, ChevronDown, Phone, Clock, Users, TrendingUp, Award, Star } from 'lucide-react';
import { COURSES } from '../config';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import EnrollModal from '../components/enroll/EnrollModal';
import NotFound from './NotFound';
import './CourseDetail.css';

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const course = COURSES.find(c => c.id === courseId);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [openModule, setOpenModule] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  if (!course) return <NotFound />;

  const personas = [
    { icon: '🎓', title: 'Fresh Graduates', desc: `No experience? Perfect starting point. We build you from zero to ${course.trendingTitle} expert.` },
    { icon: '💼', title: 'Working Professionals', desc: `Upskill while you work. Weekend catch-up sessions available. Advance your career with future skills.` },
    { icon: '🔄', title: 'Career Switchers', desc: `Coming from a different field? Our structured curriculum makes it smooth to transition into ${course.title}.` },
  ];

  return (
    <>
      <Navbar />
      {/* Hero */}
      <div className="cd-hero" style={{ background: course.gradient }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="bc-sep">›</span>
            <Link to="/#courses">Courses</Link>
            <span className="bc-sep">›</span>
            <span>{course.combinedTitle}</span>
          </nav>
          <h1 className="cd-hero-title">{course.combinedTitle}</h1>
          <p className="cd-hero-subtitle">{course.tagline}</p>
          <div className="cd-hero-meta">
            <span className="badge" style={{ background: 'rgba(255,255,255,0.25)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
              <Clock size={12} /> {course.duration}
            </span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.25)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
              <Users size={12} /> {course.level}
            </span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.25)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
              <Star size={12} fill="white" /> {course.badge}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container">
        <div className="cd-layout">
          {/* Left content */}
          <main className="cd-main">

            {/* What You'll Learn */}
            <section className="cd-section">
              <h3 className="cd-section-title">What You'll Learn</h3>
              <div className="outcomes-grid">
                {course.outcomes.map((o, i) => (
                  <div key={i} className="outcome-item">
                    <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{o}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Course Modules */}
            <section className="cd-section">
              <h3 className="cd-section-title">Course Modules</h3>

              <div style={{ marginBottom: '1rem' }}>
                <div className="module-group-label">📚 Core Modules</div>
                {course.fixedModules.map((mod, i) => (
                  <div key={`fixed-${i}`} className={`accordion-item ${openModule === `f${i}` ? 'open' : ''}`}>
                    <div className="accordion-header" onClick={() => setOpenModule(openModule === `f${i}` ? null : `f${i}`)}>
                      <span className="accordion-title">{mod}</span>
                      <ChevronDown size={18} className="accordion-icon" />
                    </div>
                    {openModule === `f${i}` && (
                      <div className="accordion-body">
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                          Comprehensive coverage of {mod} — from fundamentals to advanced applications with real-world projects and hands-on practice.
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <div className="module-group-label trending">🔥 Trending Modules</div>
                {course.trendingModules.map((mod, i) => (
                  <div key={`trend-${i}`} className={`accordion-item ${openModule === `t${i}` ? 'open' : ''}`} style={{ borderColor: 'rgba(245,158,11,0.3)' }}>
                    <div className="accordion-header" onClick={() => setOpenModule(openModule === `t${i}` ? null : `t${i}`)}>
                      <span className="accordion-title">{mod}</span>
                      <ChevronDown size={18} className="accordion-icon" />
                    </div>
                    {openModule === `t${i}` && (
                      <div className="accordion-body">
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                          Cutting-edge {mod} content — predicted by TechU's AI Trend Radar as the most in-demand skill of 2025–2026.
                        </p>
                        <span className="badge badge-gold badge-sm" style={{ marginTop: '0.5rem' }}>Future Skill</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Who This Is For */}
            <section className="cd-section">
              <h3 className="cd-section-title">Who This Is For</h3>
              <div className="personas-grid">
                {personas.map((p, i) => (
                  <div key={i} className="persona-card">
                    <div className="persona-emoji">{p.icon}</div>
                    <h6 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>{p.title}</h6>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{p.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Tools */}
            <section className="cd-section">
              <h3 className="cd-section-title">Tools & Technologies</h3>
              <div className="tools-grid">
                {course.tools.map(tool => (
                  <div key={tool} className="tool-chip">
                    <span className="tool-dot" style={{ background: course.color }} />
                    {tool}
                  </div>
                ))}
              </div>
            </section>

            {/* Careers */}
            <section className="cd-section">
              <h3 className="cd-section-title">Career Opportunities</h3>
              <div className="careers-grid">
                {course.careers.map(career => (
                  <div key={career} className="career-card">
                    <TrendingUp size={18} color="var(--success)" />
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: '2px' }}>{career}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>₹{course.salaryMin} – ₹{course.salaryMax}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* FAQ */}
            <section className="cd-section">
              <h3 className="cd-section-title">Frequently Asked Questions</h3>
              {course.faqs.map((faq, i) => (
                <div key={i} className={`accordion-item ${openFaq === i ? 'open' : ''}`}>
                  <div className="accordion-header" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                    <span className="accordion-title">{faq.q}</span>
                    <ChevronDown size={18} className="accordion-icon" />
                  </div>
                  {openFaq === i && (
                    <div className="accordion-body">
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', lineHeight: 1.7 }}>{faq.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </section>
          </main>

          {/* Sidebar */}
          <aside className="cd-sidebar course-sidebar">
            <div className="cd-sidebar-card">
              <div className="cd-sidebar-banner" style={{ background: course.gradient }}>
                <div className="cd-sidebar-icon">
                  <Award size={28} color="white" />
                </div>
                <div className="cd-sidebar-salary gradient-text-gold">₹{course.salaryMin} – ₹{course.salaryMax}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'rgba(255,255,255,0.8)' }}>Expected Starting Salary</div>
              </div>
              <div className="cd-sidebar-body">
                <div className="cd-info-row"><span>⏱ Duration</span><strong>{course.duration}</strong></div>
                <div className="cd-info-row"><span>📊 Level</span><strong>{course.level}</strong></div>
                <div className="cd-info-row"><span>📅 Schedule</span><strong>Mon–Fri, 4 hrs/day</strong></div>
                <div className="cd-info-row"><span>🏆 Assessment</span><strong>Every Friday + Grand Test</strong></div>
                <div className="cd-info-row"><span>📍 Mode</span><strong>Offline — Hyderabad</strong></div>

                <button
                  className="btn btn-primary btn-lg"
                  id={`cd-enroll-${course.id}`}
                  onClick={() => setEnrollOpen(true)}
                  style={{ width: '100%', marginTop: 'var(--space-4)', marginBottom: 'var(--space-3)' }}
                >
                  Enroll Now — {course.duration}
                </button>
                <button
                  className="btn btn-secondary btn-md"
                  id={`cd-curriculum-${course.id}`}
                  onClick={() => navigate(`/curriculum/${course.id}`)}
                  style={{ width: '100%', marginBottom: 'var(--space-4)' }}
                >
                  View 24-Week Curriculum
                </button>
                <a href="tel:+919000144281" className="cd-call-link" id="cd-call-link">
                  <Phone size={14} /> +91 90001 44281
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
      <EnrollModal isOpen={enrollOpen} onClose={() => setEnrollOpen(false)} course={course} />
    </>
  );
};

export default CourseDetail;
