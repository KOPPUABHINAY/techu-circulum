// src/components/enroll/EnrollModal.jsx
import React, { useState } from 'react';
import { CheckCircle, AlertCircle, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '../common/Modal';
import { validateEnrollForm } from '../../utils/validators';
import { submitEnrollment } from '../../lib/enrollments';
import './EnrollModal.css';

const DEGREES = ['BE/BTech', 'BCA', 'BSc', 'MCA', 'MBA', 'Diploma', 'Other'];
const YEARS = ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026 (Pursuing)'];

const initialForm = {
  firstName: '', lastName: '', age: '', mobile: '', email: '',
  degree: '', college: '', passoutYear: '',
};

const EnrollModal = ({ isOpen, onClose, course }) => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateEnrollForm(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      // Scroll to first error
      setTimeout(() => {
        const firstErr = document.querySelector('.form-input.error, .form-select.error');
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    setLoading(true);
    setSubmitError('');

    // Save to Supabase
    const result = await submitEnrollment(form, course);

    if (!result.success) {
      // Fallback: save to localStorage if Supabase fails
      try {
        const stored = JSON.parse(localStorage.getItem('techu_enrollments') || '[]');
        stored.push({
          ...form, course: course?.combinedTitle, courseId: course?.id,
          enrolledAt: new Date().toISOString(), id: Date.now(), status: 'pending',
        });
        localStorage.setItem('techu_enrollments', JSON.stringify(stored));
        console.warn('[EnrollModal] Supabase failed, saved to localStorage:', result.error);
      } catch { /* ignore */ }
    }

    setLoading(false);
    setSuccess(true);

    setTimeout(() => {
      setSuccess(false);
      setForm(initialForm);
      onClose();
    }, 3000);
  };

  const handleClose = () => {
    if (!loading && !success) {
      setForm(initialForm);
      setErrors({});
      setSubmitError('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md" showHeader={false}>
      <AnimatePresence mode="wait">
        {success ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="enroll-success"
          >
            <div className="success-icon-wrap">
              <CheckCircle size={56} color="var(--success)" />
            </div>
            <h4 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
              Enrollment Submitted!
            </h4>
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', maxWidth: '300px' }}>
              We'll contact you within 24 hours to confirm your enrollment in{' '}
              <strong style={{ color: 'var(--primary-light)' }}>{course?.combinedTitle}</strong>.
            </p>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Modal Header */}
            <div
              className="enroll-modal-header"
              style={{ background: course?.gradient || 'var(--gradient-primary)' }}
            >
              <div>
                <div
                  className="badge badge-sm"
                  style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: 'none', marginBottom: '8px' }}
                >
                  Enroll Now
                </div>
                <h4 className="enroll-course-title">
                  {course?.combinedTitle || 'Course Enrollment'}
                </h4>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 'var(--text-sm)' }}>
                  6 Months · Hyderabad · Beginner to Advanced
                </p>
              </div>
              <button
                className="modal-close-btn"
                onClick={handleClose}
                aria-label="Close"
                style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white' }}
              >
                <X size={18} />
              </button>
            </div>

            {submitError && (
              <div
                style={{
                  margin: '1rem 1.5rem 0',
                  padding: '0.75rem 1rem',
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--danger)',
                  fontSize: 'var(--text-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
                role="alert"
              >
                <AlertCircle size={14} /> {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="enroll-form" noValidate>
              {/* Name Row */}
              <div className="enroll-name-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label" htmlFor="enroll-firstName">First Name *</label>
                  <input
                    id="enroll-firstName"
                    className={`form-input ${errors.firstName ? 'error' : ''}`}
                    type="text"
                    placeholder="Ravi"
                    value={form.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                  />
                  {errors.firstName && (
                    <div className="form-error"><AlertCircle size={12} />{errors.firstName}</div>
                  )}
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label" htmlFor="enroll-lastName">Last Name *</label>
                  <input
                    id="enroll-lastName"
                    className={`form-input ${errors.lastName ? 'error' : ''}`}
                    type="text"
                    placeholder="Kumar"
                    value={form.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                  />
                  {errors.lastName && (
                    <div className="form-error"><AlertCircle size={12} />{errors.lastName}</div>
                  )}
                </div>
              </div>

              {/* Age + Mobile */}
              <div className="enroll-name-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label" htmlFor="enroll-age">Age *</label>
                  <input
                    id="enroll-age"
                    className={`form-input ${errors.age ? 'error' : ''}`}
                    type="number"
                    placeholder="22"
                    min="17"
                    max="50"
                    value={form.age}
                    onChange={(e) => handleChange('age', e.target.value)}
                  />
                  {errors.age && (
                    <div className="form-error"><AlertCircle size={12} />{errors.age}</div>
                  )}
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label" htmlFor="enroll-mobile">Mobile Number *</label>
                  <input
                    id="enroll-mobile"
                    className={`form-input ${errors.mobile ? 'error' : ''}`}
                    type="tel"
                    placeholder="9000144281"
                    maxLength="10"
                    value={form.mobile}
                    onChange={(e) => handleChange('mobile', e.target.value.replace(/\D/g, ''))}
                  />
                  {errors.mobile && (
                    <div className="form-error"><AlertCircle size={12} />{errors.mobile}</div>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label" htmlFor="enroll-email">Email Address *</label>
                <input
                  id="enroll-email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  type="email"
                  placeholder="ravi@example.com"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && (
                  <div className="form-error"><AlertCircle size={12} />{errors.email}</div>
                )}
              </div>

              {/* Degree */}
              <div className="form-group">
                <label className="form-label" htmlFor="enroll-degree">Highest Degree *</label>
                <select
                  id="enroll-degree"
                  className={`form-select ${errors.degree ? 'error' : ''}`}
                  value={form.degree}
                  onChange={(e) => handleChange('degree', e.target.value)}
                >
                  <option value="">Select your degree</option>
                  {DEGREES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {errors.degree && (
                  <div className="form-error"><AlertCircle size={12} />{errors.degree}</div>
                )}
              </div>

              {/* College + Year */}
              <div className="enroll-name-row">
                <div className="form-group" style={{ flex: 1.5 }}>
                  <label className="form-label" htmlFor="enroll-college">College / University *</label>
                  <input
                    id="enroll-college"
                    className={`form-input ${errors.college ? 'error' : ''}`}
                    type="text"
                    placeholder="JNTU Hyderabad"
                    value={form.college}
                    onChange={(e) => handleChange('college', e.target.value)}
                  />
                  {errors.college && (
                    <div className="form-error"><AlertCircle size={12} />{errors.college}</div>
                  )}
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label" htmlFor="enroll-year">Passout Year *</label>
                  <select
                    id="enroll-year"
                    className={`form-select ${errors.passoutYear ? 'error' : ''}`}
                    value={form.passoutYear}
                    onChange={(e) => handleChange('passoutYear', e.target.value)}
                  >
                    <option value="">Select year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                  {errors.passoutYear && (
                    <div className="form-error"><AlertCircle size={12} />{errors.passoutYear}</div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                id="enroll-submit-btn"
                disabled={loading}
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                {loading ? (
                  <><Loader2 size={18} className="spin-icon" /> Submitting...</>
                ) : (
                  'Submit Enrollment'
                )}
              </button>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.75rem' }}>
                By enrolling, you agree to be contacted by TechU Innovation Labs.
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};

export default EnrollModal;
