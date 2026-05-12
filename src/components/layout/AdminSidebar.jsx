// src/components/layout/AdminSidebar.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Radio, AlertTriangle, BookOpen, Users, TrendingUp, TrendingDown, BarChart2, Settings, LogOut, Zap, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import './AdminSidebar.css';

const ICON_MAP = { Radio, AlertTriangle, BookOpen, Users, TrendingUp, TrendingDown, BarChart2, Settings };

const NAV_ITEMS = [
  { label: 'Trend Radar',        path: '/admin/trend-radar',      icon: 'Radio',         badgeKey: null },
  { label: 'Emergency Alerts',   path: '/admin/emergency-alerts', icon: 'AlertTriangle',  badgeKey: 'alerts' },
  { label: 'Current Curriculum', path: '/admin/curriculum',       icon: 'BookOpen',       badgeKey: null },
  { label: 'Student Details',    path: '/admin/students',         icon: 'Users',          badgeKey: null },
  null,
  { label: 'TechU Positives',    path: '/admin/positives',        icon: 'TrendingUp',     badgeKey: null },
  { label: 'TechU Improvements', path: '/admin/improvements',     icon: 'TrendingDown',   badgeKey: null },
  { label: 'TechU vs Competitors', path: '/admin/competitors',   icon: 'BarChart2',      badgeKey: null },
  null,
  { label: 'Admin Settings',     path: '/admin/settings',         icon: 'Settings',       badgeKey: null },
];

const AdminSidebar = ({ mobileOpen, onClose, alertCount = 0 }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, logout } = useAuth();

  const handleLogout = () => { logout(); navigate('/admin/login'); };
  const initials = session?.email ? session.email.slice(0, 2).toUpperCase() : 'AD';

  const getBadge = (key) => key === 'alerts' ? (alertCount > 0 ? alertCount : null) : null;

  return (
    <>
      <aside className={`admin-sidebar ${mobileOpen ? 'open' : ''}`} id="admin-sidebar" role="navigation" aria-label="Admin navigation">
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="logo-icon"><Zap size={16} /></div>
            <div>
              <div className="logo-text" style={{ fontSize: '18px' }}>TechU</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '-2px' }}>Admin Portal v1.0</div>
            </div>
          </div>
          <button className="sidebar-close-btn" onClick={onClose} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-email">{session?.email || 'admin@techu.in'}</div>
            <span className="badge badge-primary badge-sm">{session?.role === 'super_admin' ? 'Super Admin' : 'Admin'}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item, i) => {
            if (item === null) return <div key={`div-${i}`} className="sidebar-divider" />;
            const Icon  = ICON_MAP[item.icon];
            const badge = getBadge(item.badgeKey);
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                id={`admin-nav-${item.path.split('/').pop()}`}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                {Icon && <Icon size={18} className="nav-icon" />}
                <span className="nav-label">{item.label}</span>
                {badge != null && <span className="nav-badge">{badge}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-logout-btn" id="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      {mobileOpen && <div className="sidebar-overlay" onClick={onClose} />}
    </>
  );
};

export default AdminSidebar;
