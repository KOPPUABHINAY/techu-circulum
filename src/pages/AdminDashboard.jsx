// src/pages/AdminDashboard.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Menu, Bell, RefreshCw } from 'lucide-react';
import AdminSidebar from '../components/layout/AdminSidebar';
import TrendRadarView from '../components/admin/TrendRadarView';
import EmergencyAlerts from '../components/admin/EmergencyAlerts';
import CurrentCurriculum from '../components/admin/CurrentCurriculum';
import StudentDetails from '../components/admin/StudentDetails';
import TechuPositives from '../components/admin/TechuPositives';
import TechuImprovements from '../components/admin/TechuImprovements';
import TechuVsCompetitors from '../components/admin/TechuVsCompetitors';
import AdminSettings from '../components/admin/AdminSettings';
import { useAuth } from '../hooks/useAuth';
import { formatDateTime } from '../utils/dateHelpers';
import { getActiveAlerts } from '../agents/emergencyAlertAgent';
import './AdminDashboard.css';

const PAGE_TITLES = {
  'trend-radar':      'Trend Radar',
  'emergency-alerts': 'Emergency Alerts',
  'curriculum':       'Current Curriculum',
  'students':         'Student Details',
  'positives':        'TechU Positives',
  'improvements':     'TechU Improvements',
  'competitors':      'TechU vs Competitors',
  'settings':         'Admin Settings',
};

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alertCount, setAlertCount]   = useState(0);
  const location = useLocation();
  const { session } = useAuth();
  const pollRef = useRef(null);

  const segment   = location.pathname.split('/').pop();
  const pageTitle = PAGE_TITLES[segment] || 'Admin Portal';
  const now       = formatDateTime(new Date());

  // Poll active alert count every 5 minutes
  const refreshAlertCount = useCallback(async () => {
    try {
      const active = await getActiveAlerts();
      setAlertCount(active.length);
    } catch (_) { /* silent */ }
  }, []);

  useEffect(() => {
    refreshAlertCount();
    pollRef.current = setInterval(refreshAlertCount, 5 * 60 * 1000);
    return () => clearInterval(pollRef.current);
  }, [refreshAlertCount]);

  return (
    <div className="admin-layout" id="admin-dashboard">
      <AdminSidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        alertCount={alertCount}
      />

      <div className="admin-main">
        {/* Top Header */}
        <header className="admin-topbar" id="admin-topbar">
          <div className="topbar-left">
            <button
              className="topbar-menu-btn"
              id="sidebar-mobile-toggle"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <h5 className="topbar-title">{pageTitle}</h5>
              <div className="topbar-breadcrumb">Admin Portal / {pageTitle}</div>
            </div>
          </div>
          <div className="topbar-right">
            <div className="topbar-time">
              <RefreshCw size={12} />
              <span>Last updated: {now}</span>
            </div>
            <button className="topbar-bell" aria-label="Notifications" id="topbar-notifications">
              <Bell size={20} />
              {alertCount > 0 && <span className="bell-badge">{alertCount}</span>}
            </button>
            <div className="topbar-avatar">
              {session?.email?.slice(0, 2).toUpperCase() || 'AD'}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content" role="main">
          <Routes>
            <Route index element={<Navigate to="trend-radar" replace />} />
            <Route path="trend-radar"      element={<TrendRadarView />} />
            <Route path="emergency-alerts" element={<EmergencyAlerts onAlertCountChange={setAlertCount} />} />
            <Route path="curriculum"       element={<CurrentCurriculum />} />
            <Route path="students"         element={<StudentDetails />} />
            <Route path="positives"        element={<TechuPositives />} />
            <Route path="improvements"     element={<TechuImprovements />} />
            <Route path="competitors"      element={<TechuVsCompetitors />} />
            <Route path="settings"         element={<AdminSettings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
