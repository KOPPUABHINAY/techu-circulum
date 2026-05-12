// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronDown, Zap, Brain, Code, Palette, Radar, Clock, TrendingUp, Award,
  Star, ArrowRight, BookOpen, Briefcase, Target
} from 'lucide-react';
import { COURSES, COMPANY_INFO } from '../config';
import { TESTIMONIALS } from '../utils/constants';
import EnrollModal from '../components/enroll/EnrollModal';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './Home.css';

const ICON_MAP = { Brain, Code, Palette };

const Home = () => {
  const navigate = useNavigate();
  const [enrollModal, setEnrollModal] = useState({ open: false, course: null });
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Reveal on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Testimonial auto-rotate
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial(i => (i + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const openEnroll = (course) => setEnrollModal({ open: true, course });
  const closeEnroll = () => setEnrollModal({ open: false, course: null });

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <Navbar />

      {/* ═══════════ HERO ═══════════ */}
      <section className="hero-section" id="home" aria-label="Hero section">
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="hero-orb hero-orb-3" aria-hidden="true" />

        <div className="hero-content">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="hero-badge" id="hero-badge">
              <Zap size={14} style={{ color: 'var(--gold)' }} />
              🚀 India's First Future-Skill EdTech Platform
            </div>

            <h1 className="hero-title">
              Learn the Skills That Will<br />
              <span className="gradient-text">Rule Tomorrow's Jobs</span>
            </h1>

            <p className="hero-subtitle">
              Most EdTechs teach what's trending. We teach what's <strong>NEXT</strong>. Our AI-powered
              Trend Radar predicts future skills so you're job-ready before the market catches up.
            </p>

            <div className="hero-ctas">
              <button
                className="btn btn-primary btn-lg"
                id="hero-explore-btn"
                onClick={() => scrollToSection('courses')}
              >
                <BookOpen size={18} /> Explore Courses
              </button>
              <button
                className="btn btn-outlined btn-lg"
                id="hero-career-btn"
                onClick={() => navigate('/career-check')}
              >
                <Target size={18} /> Upload Resume → Get Career Advice
              </button>
            </div>
          </motion.div>

          <motion.div
            className="hero-stats"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {[
              { number: '500+', label: 'Students Enrolled' },
              { number: '95%', label: 'Placement Rate' },
              { number: '3', label: 'Future-Ready Courses' },
              { number: '6 Months', label: 'To Job-Ready' },
            ].map((stat, i) => (
              <div className="hero-stat" key={i}>
                <div className="hero-stat-number gradient-text">{stat.number}</div>
                <div className="hero-stat-label">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        <button
          className="scroll-indicator"
          id="hero-scroll-down"
          onClick={() => scrollToSection('why-techu')}
          aria-label="Scroll down"
        >
          <ChevronDown size={24} className="scroll-chevron" />
        </button>
      </section>

      {/* ═══════════ WHY TECHU ═══════════ */}
      <section className="section" id="why-techu" style={{ background: 'var(--bg-alt)' }}>
        <div className="container">
          <div className="section-header reveal">
            <div className="section-tag">Why TechU</div>
            <h2 className="section-title">Why TechU is <span className="gradient-text">Different</span></h2>
            <p className="section-subtitle">Every EdTech teaches what's trending. We teach what's <strong>NEXT</strong>.</p>
          </div>

          <div className="why-grid">
            {[
              { icon: Radar, title: 'AI-Powered Trend Radar', text: "Our AI scans 50+ EdTech companies, 100+ research papers, and top company news every 6 hours to predict the NEXT big skill before it goes mainstream.", color: 'var(--primary)', delay: 0 },
              { icon: Clock, title: '6 Months, Job-Ready', text: 'Structured 24-week program. Morning classes, afternoon practice, daily quizzes, weekly assessments. No fluff — pure skill-building every single day.', color: 'var(--accent)', delay: 0.1 },
              { icon: TrendingUp, title: 'Future Skills, Not Old Skills', text: 'By the time you finish, your skills will be exactly what companies are searching for. We ensure you\'re ahead of the market, not catching up to it.', color: 'var(--gold)', delay: 0.2 },
              { icon: Award, title: '95% Placement Support', text: 'Resume building, mock interviews, LinkedIn optimization, and direct connections to 50+ hiring partners across India. We don\'t stop until you\'re placed.', color: 'var(--success)', delay: 0.3 },
            ].map((card, i) => (
              <motion.div
                key={i}
                className="why-card reveal"
                whileHover={{ y: -6, boxShadow: '0 16px 40px rgba(0,0,0,0.4)' }}
                style={{ transitionDelay: `${card.delay}s` }}
              >
                <div className="why-card-icon" style={{ background: `${card.color}22`, border: `1px solid ${card.color}44` }}>
                  <card.icon size={24} style={{ color: card.color }} />
                </div>
                <h5 className="why-card-title">{card.title}</h5>
                <p className="why-card-text">{card.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ COURSES ═══════════ */}
      <section className="section" id="courses">
        <div className="container">
          <div className="section-header reveal">
            <div className="section-tag">Our Courses</div>
            <h2 className="section-title">3 <span className="gradient-text">Future-Ready</span> Courses</h2>
            <p className="section-subtitle">Fixed core skills + AI-predicted trending skills = Unbeatable combination</p>
          </div>

          <div className="courses-grid">
            {COURSES.map((course, i) => {
              const Icon = ICON_MAP[course.icon];
              return (
                <motion.div
                  key={course.id}
                  className="course-card reveal"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                >
                  <div className="course-card-banner" style={{ background: course.gradient }}>
                    <div className="course-icon-wrap">
                      {Icon && <Icon size={36} color="white" />}
                    </div>
                    <span className="course-badge-top">{course.badge}</span>
                  </div>

                  <div className="course-card-body">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <span className="badge badge-sm" style={{ background: `${course.color}22`, color: course.color, border: `1px solid ${course.color}44` }}>
                        {course.duration}
                      </span>
                      <span className="badge badge-sm badge-gold">🔥 Trending</span>
                    </div>

                    <h4 className="course-title">{course.combinedTitle}</h4>
                    <p className="course-description">{course.description}</p>

                    <div className="course-tools-row">
                      {course.tools.slice(0, 4).map(tool => (
                        <span key={tool} className="tag">{tool}</span>
                      ))}
                    </div>

                    <div className="course-trending-badge">
                      <Zap size={14} style={{ color: 'var(--gold)' }} />
                      <span>Trending: <strong>{course.trendingTitle}</strong></span>
                    </div>

                    <div className="course-salary-row">
                      <span className="salary-label">Expected Salary</span>
                      <span className="salary-range gradient-text">₹{course.salaryMin} – ₹{course.salaryMax}</span>
                    </div>

                    <div className="course-card-actions">
                      <button
                        className="btn btn-primary btn-md"
                        id={`enroll-${course.id}-btn`}
                        onClick={() => openEnroll(course)}
                        style={{ flex: 1 }}
                      >
                        Enroll Now
                      </button>
                      <button
                        className="btn btn-secondary btn-md"
                        id={`curriculum-${course.id}-btn`}
                        onClick={() => navigate(`/curriculum/${course.id}`)}
                        style={{ flex: 1 }}
                      >
                        View Curriculum
                      </button>
                    </div>

                    <button
                      className="course-detail-link"
                      id={`detail-${course.id}-link`}
                      onClick={() => navigate(`/course/${course.id}`)}
                    >
                      View Full Details <ArrowRight size={14} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section className="section" id="about" style={{ background: 'var(--bg-main)' }}>
        <div className="container">
          <div className="section-header reveal">
            <div className="section-tag">The Process</div>
            <h2 className="section-title">How <span className="gradient-text">TechU Works</span></h2>
            <p className="section-subtitle">A structured path from zero to job-ready in 6 months</p>
          </div>

          <div className="steps-row">
            {[
              { emoji: '📋', step: '01', title: 'Enroll', desc: 'Fill the form, get confirmed within 24 hours with your course schedule and login details.' },
              { emoji: '📚', step: '02', title: 'Learn', desc: 'Daily 4-hour live sessions Mon–Thu. Real mentor, real content, real practice.' },
              { emoji: '📝', step: '03', title: 'Assess', desc: 'Weekly Friday assessments + Grand Test every 3 weeks. Continuous evaluation ensures mastery.' },
              { emoji: '🏆', step: '04', title: 'Certify', desc: 'Receive an industry-recognized TechU certificate, verifiable by employers.' },
              { emoji: '💼', step: '05', title: 'Place', desc: 'Our placement team connects you with 50+ hiring partners across India.' },
            ].map((step, i) => (
              <React.Fragment key={i}>
                <motion.div
                  className="step-card reveal"
                  whileHover={{ y: -6 }}
                  style={{ transitionDelay: `${i * 0.1}s` }}
                >
                  <div className="step-number">{step.step}</div>
                  <div className="step-emoji">{step.emoji}</div>
                  <h6 className="step-title">{step.title}</h6>
                  <p className="step-desc">{step.desc}</p>
                </motion.div>
                {i < 4 && <div className="step-connector" aria-hidden="true"><ArrowRight size={20} color="var(--border-hover)" /></div>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ STATS ═══════════ */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-section-grid">
            {[
              { number: '500+', label: 'Students Enrolled' },
              { number: '95%', label: 'Placement Success Rate' },
              { number: '50+', label: 'Hiring Partners' },
              { number: '3', label: 'Future-Ready Courses' },
            ].map((stat, i) => (
              <div className="stats-section-item" key={i}>
                <div className="stats-big-number">{stat.number}</div>
                <div className="stats-section-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ TESTIMONIALS ═══════════ */}
      <section className="section" style={{ background: 'var(--bg-alt)' }}>
        <div className="container">
          <div className="section-header reveal">
            <div className="section-tag">Success Stories</div>
            <h2 className="section-title">Student <span className="gradient-text">Success Stories</span></h2>
            <p className="section-subtitle">Real students. Real placements. Real results.</p>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.id}
                className={`testimonial-card reveal ${i === activeTestimonial ? 'featured' : ''}`}
                whileHover={{ y: -4 }}
                style={{ transitionDelay: `${i * 0.1}s` }}
              >
                <div className="testimonial-stars">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={14} fill="var(--gold)" color="var(--gold)" />
                  ))}
                </div>
                <p className="testimonial-quote">"{t.quote}"</p>
                <div className="testimonial-author">
                  <div className="author-avatar" style={{ background: `${t.color}44`, border: `2px solid ${t.color}` }}>
                    <span style={{ color: t.color, fontFamily: 'var(--font-display)', fontWeight: 700 }}>{t.initials}</span>
                  </div>
                  <div>
                    <div className="author-name">{t.name}</div>
                    <div className="author-meta">{t.course}</div>
                    <div className="author-company">
                      <Briefcase size={12} />
                      {t.company} · {t.salary}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="testimonial-dots">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                className={`dot ${i === activeTestimonial ? 'active' : ''}`}
                onClick={() => setActiveTestimonial(i)}
                aria-label={`View testimonial ${i + 1}`}
                id={`testimonial-dot-${i}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ CTA ═══════════ */}
      <section className="cta-section">
        <div className="cta-orb cta-orb-1" aria-hidden="true" />
        <div className="cta-orb cta-orb-2" aria-hidden="true" />
        <div className="container">
          <div className="cta-content reveal">
            <div className="section-tag" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
              Limited Seats Available
            </div>
            <h2 style={{ fontSize: 'var(--text-5xl)', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
              Ready to Be <span style={{ color: 'var(--gold-light)' }}>Future-Ready?</span>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 'var(--text-lg)', maxWidth: '520px', margin: '0 auto 2rem' }}>
              Join 500+ students who chose tomorrow's skills over yesterday's trends. Next batch starts soon.
            </p>
            <div className="hero-ctas">
              <button
                className="btn btn-lg"
                id="cta-enroll-btn"
                onClick={() => openEnroll(COURSES[0])}
                style={{ background: 'white', color: 'var(--primary)', fontWeight: 700, borderRadius: '12px', padding: '1rem 2rem' }}
              >
                <Zap size={18} /> Enroll Today
              </button>
              <button
                className="btn btn-outlined-white btn-lg"
                id="cta-advisor-btn"
                onClick={() => window.open(`tel:${COMPANY_INFO.phone}`, '_self')}
              >
                Talk to Advisor
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      <EnrollModal
        isOpen={enrollModal.open}
        onClose={closeEnroll}
        course={enrollModal.course}
      />
    </>
  );
};

export default Home;
