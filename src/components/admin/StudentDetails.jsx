// src/components/admin/StudentDetails.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Search, Download, Trash2, RefreshCw, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';
import {
  getEnrollments,
  updateEnrollmentStatus,
  deleteEnrollment,
  exportEnrollmentsCSV,
  cleanExpiredEnrollments,
} from '../../lib/enrollments';
import { COURSES } from '../../config';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   icon: <Clock size={12} />,       class: 'badge-warning' },
  confirmed: { label: 'Confirmed', icon: <CheckCircle size={12} />,  class: 'badge-success' },
  rejected:  { label: 'Rejected',  icon: <XCircle size={12} />,     class: 'badge-danger'  },
};

const TOAST_STYLE = { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' };

const StudentDetails = () => {
  const [students, setStudents]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [actionIds, setActionIds]   = useState(new Set()); // ids being acted on

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getEnrollments({ search, courseId: courseFilter, status: statusFilter });
      setStudents(data);
    } catch (err) {
      console.error('[StudentDetails] fetch error:', err);
      toast.error('Failed to load students. Check Supabase connection.', { style: TOAST_STYLE });
      // Fallback: load from localStorage
      try {
        const local = JSON.parse(localStorage.getItem('techu_enrollments') || '[]');
        setStudents(local.map((e, i) => ({
          id: e.id || `local-${i}`,
          first_name: e.firstName || e.first_name || '',
          last_name: e.lastName || e.last_name || '',
          email: e.email || '',
          mobile: e.mobile || '',
          course_id: e.courseId || e.course_id || '',
          course_title: e.course || e.course_title || '',
          college_name: e.college || e.college_name || '',
          age: e.age || '',
          degree: e.degree || '',
          passout_year: e.passoutYear || e.passout_year || '',
          status: e.status || 'pending',
          created_at: e.enrolledAt || e.created_at || new Date().toISOString(),
        })));
      } catch { setStudents([]); }
    } finally {
      setLoading(false);
    }
  }, [search, courseFilter, statusFilter]);

  useEffect(() => {
    const debounce = setTimeout(fetchStudents, 300);
    return () => clearTimeout(debounce);
  }, [fetchStudents]);

  const startAction = (id) => setActionIds((prev) => new Set([...prev, id]));
  const endAction   = (id) => setActionIds((prev) => { const n = new Set(prev); n.delete(id); return n; });

  const handleStatusChange = async (id, newStatus) => {
    startAction(id);
    try {
      await updateEnrollmentStatus(id, newStatus);
      setStudents((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
      );
      toast.success(`Status updated to "${newStatus}"`, { style: TOAST_STYLE });
    } catch (err) {
      toast.error('Failed to update status.', { style: TOAST_STYLE });
    } finally {
      endAction(id);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this enrollment?')) return;
    startAction(id);
    try {
      await deleteEnrollment(id);
      setStudents((prev) => prev.filter((s) => s.id !== id));
      toast.success('Enrollment deleted.', { style: TOAST_STYLE });
    } catch {
      toast.error('Failed to delete enrollment.', { style: TOAST_STYLE });
    } finally {
      endAction(id);
    }
  };

  const handleExport = () => {
    if (students.length === 0) { toast.error('No data to export.', { style: TOAST_STYLE }); return; }
    exportEnrollmentsCSV(students);
    toast.success(`Exported ${students.length} record(s) to CSV.`, { style: TOAST_STYLE });
  };

  const handleCleanExpired = async () => {
    try {
      const count = await cleanExpiredEnrollments();
      toast.success(`Cleaned ${count} expired enrollment(s).`, { style: TOAST_STYLE });
      fetchStudents();
    } catch {
      toast.error('Cleanup failed.', { style: TOAST_STYLE });
    }
  };

  return (
    <div className="admin-view">
      {/* Header */}
      <div className="admin-page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="admin-page-title">👥 Student Enrollments</h2>
            <p className="admin-page-subtitle">
              {loading ? 'Loading...' : `${students.length} enrollment${students.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary btn-sm"
              id="clean-expired-btn"
              onClick={handleCleanExpired}
              title="Remove enrollments past expiry date"
            >
              <RefreshCw size={14} /> Clean Expired
            </button>
            <button className="btn btn-secondary btn-md" id="export-csv-btn" onClick={handleExport}>
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-input-wrapper" style={{ flex: 1, minWidth: '200px' }}>
          <Search size={16} className="search-icon" />
          <input
            id="student-search"
            className="search-input"
            placeholder="Search by name, email or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          id="course-filter-select"
          className="form-select"
          style={{ maxWidth: '260px', background: 'var(--bg-card)' }}
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
        >
          <option value="">All Courses</option>
          {COURSES.map((c) => (
            <option key={c.id} value={c.id}>{c.combinedTitle}</option>
          ))}
        </select>
        <select
          id="status-filter-select"
          className="form-select"
          style={{ maxWidth: '160px', background: 'var(--bg-card)' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="rejected">Rejected</option>
        </select>
        <button
          className="btn btn-ghost btn-sm"
          id="refresh-students-btn"
          onClick={fetchStudents}
          disabled={loading}
          title="Refresh"
        >
          <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
        </button>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto 1rem' }} />
            <p style={{ color: 'var(--text-muted)' }}>Loading enrollments from Supabase...</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" id="students-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Course</th>
                  <th>College</th>
                  <th>Age</th>
                  <th>Degree</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Enrolled At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                        <AlertTriangle size={32} color="var(--border-hover)" />
                        No enrollments found
                        {(search || courseFilter || statusFilter) && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => { setSearch(''); setCourseFilter(''); setStatusFilter(''); }}
                          >
                            Clear filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map((student) => {
                    const isActing = actionIds.has(student.id);
                    const statusCfg = STATUS_CONFIG[student.status] || STATUS_CONFIG.pending;
                    return (
                      <tr key={student.id} style={{ opacity: isActing ? 0.5 : 1 }}>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                          {student.first_name} {student.last_name}
                        </td>
                        <td>
                          <div style={{ fontSize: 'var(--text-sm)' }}>{student.email}</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                            {student.mobile}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-primary badge-sm" style={{ whiteSpace: 'nowrap' }}>
                            {student.course_title?.split('+')[0]?.trim() || student.course_id}
                          </span>
                        </td>
                        <td style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {student.college_name}
                        </td>
                        <td>{student.age}</td>
                        <td>{student.degree}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{student.passout_year}</td>
                        <td>
                          <select
                            className={`badge ${statusCfg.class}`}
                            value={student.status}
                            onChange={(e) => handleStatusChange(student.id, e.target.value)}
                            disabled={isActing}
                            id={`status-${student.id}`}
                            style={{
                              cursor: 'pointer',
                              border: 'none',
                              background: 'transparent',
                              fontWeight: 700,
                              fontSize: '10px',
                              letterSpacing: '0.05em',
                              textTransform: 'uppercase',
                              color: 'inherit',
                            }}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                        <td style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                          {new Date(student.created_at).toLocaleString('en-IN', {
                            day: '2-digit', month: 'short', year: '2-digit',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </td>
                        <td>
                          <button
                            className="btn btn-ghost btn-sm"
                            id={`delete-student-${student.id}`}
                            aria-label="Delete student"
                            title="Delete permanently"
                            onClick={() => handleDelete(student.id)}
                            disabled={isActing}
                            style={{ color: 'var(--danger)' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      {!loading && students.length > 0 && (
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          {['pending', 'confirmed', 'rejected'].map((s) => {
            const count = students.filter((e) => e.status === s).length;
            const cfg = STATUS_CONFIG[s];
            return (
              <span key={s} className={`badge ${cfg.class}`} style={{ gap: '0.35rem' }}>
                {cfg.icon} {count} {cfg.label}
              </span>
            );
          })}
          <span style={{ marginLeft: 'auto', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', alignSelf: 'center' }}>
            Total: {students.length} enrollment(s)
          </span>
        </div>
      )}
    </div>
  );
};

export default StudentDetails;
