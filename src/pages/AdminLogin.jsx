// src/pages/AdminLogin.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Zap, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { loginAdmin } from '../lib/auth';
import { useAuth } from '../hooks/useAuth';
import { validateLoginForm } from '../utils/validators';
import './AdminLogin.css';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { isAdmin, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    if (isAdmin) navigate('/admin/trend-radar', { replace: true });
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const iv = setInterval(() => {
      setLockoutSeconds((s) => {
        if (s <= 1) { clearInterval(iv); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [lockoutSeconds]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
    setAuthError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lockoutSeconds > 0 || loading) return;

    const errs = validateLoginForm(form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    setAuthError('');

    const result = await loginAdmin(form.email, form.password);

    if (result.success) {
      login(result.admin);
      navigate('/admin/trend-radar', { replace: true });
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 3) {
        setLockoutSeconds(30);
        setAttempts(0);
        setAuthError('Too many failed attempts. Please wait 30 seconds.');
      } else {
        setAuthError(result.error || `Invalid credentials. ${3 - newAttempts} attempt(s) remaining.`);
      }
    }

    setLoading(false);
  };

  return (
    <div className="admin-login-page">
      <div className="al-bg-orb al-orb-1" aria-hidden="true" />
      <div className="al-bg-orb al-orb-2" aria-hidden="true" />

      <div className="al-card">
        {/* Header */}
        <div className="al-logo-section">
          <div className="al-logo-wrap">
            <div className="logo-icon" style={{ width: '48px', height: '48px' }}>
              <Zap size={24} />
            </div>
          </div>
          <h2 className="al-brand">TechU</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
            <ShieldCheck size={16} color="var(--primary)" />
            <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Admin Portal</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="al-form" noValidate>
          <h4 style={{ fontFamily: 'var(--font-display)', textAlign: 'center', marginBottom: 'var(--space-6)' }}>
            Sign in to Admin
          </h4>

          {authError && (
            <div className="al-error-banner" role="alert" id="admin-auth-error">
              <AlertCircle size={16} />
              <span>{authError}</span>
            </div>
          )}

          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="admin-email">Email Address</label>
            <div className="al-input-wrap">
              <Mail size={16} className="al-input-icon" />
              <input
                id="admin-email"
                type="email"
                className={`form-input al-input ${errors.email ? 'error' : ''}`}
                placeholder="admin@techu.in"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                autoComplete="email"
                disabled={loading || lockoutSeconds > 0}
              />
            </div>
            {errors.email && (
              <div className="form-error"><AlertCircle size={12} />{errors.email}</div>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="admin-password">Password</label>
            <div className="al-input-wrap">
              <Lock size={16} className="al-input-icon" />
              <input
                id="admin-password"
                type={showPw ? 'text' : 'password'}
                className={`form-input al-input al-input-pw ${errors.password ? 'error' : ''}`}
                placeholder="Your password"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                autoComplete="current-password"
                disabled={loading || lockoutSeconds > 0}
              />
              <button
                type="button"
                className="al-pw-toggle"
                id="toggle-password"
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <div className="form-error"><AlertCircle size={12} />{errors.password}</div>
            )}
          </div>

          <div className="al-row">
            <label className="al-remember">
              <input type="checkbox" id="remember-me" />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              className="al-forgot"
              id="forgot-password-link"
              onClick={() => alert('Please contact TechU Super Admin at info@techu.in')}
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            id="admin-login-btn"
            disabled={loading || lockoutSeconds > 0}
            style={{ width: '100%' }}
          >
            {loading ? (
              <><Loader2 size={18} className="spin-icon" /> Verifying...</>
            ) : lockoutSeconds > 0 ? (
              `Try again in ${lockoutSeconds}s`
            ) : (
              <><ShieldCheck size={18} /> Sign In to Admin</>
            )}
          </button>
        </form>

        <div className="al-footer-note">
          <p>Authorized personnel only. All access is logged.</p>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
            ← Back to TechU Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
