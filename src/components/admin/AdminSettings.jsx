// src/components/admin/AdminSettings.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import supabase from '../../lib/supabase';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';
import { Shield, ShieldAlert, UserPlus, Lock, Trash2, CheckCircle } from 'lucide-react';

const AdminSettings = () => {
  const { session } = useAuth();
  const isSuperAdmin = session?.role === 'super_admin';

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ email: '', name: '', role: 'admin' });
  const [tempPassword, setTempPassword] = useState('');

  const fetchAdmins = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('admin_users').select('*').order('created_at', { ascending: true });
    if (!error && data) setAdmins(data);
    setLoading(false);
  };

  useEffect(() => {
    if (isSuperAdmin) fetchAdmins();
  }, [isSuperAdmin]);

  if (!isSuperAdmin) {
    return (
      <div className="admin-view" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <ShieldAlert size={64} color="var(--danger)" style={{ marginBottom: '1rem' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)' }}>Only Super Admins can access Credential Management.</p>
      </div>
    );
  }

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    const generatedPassword = Math.random().toString(36).slice(-8) + 'A1!'; // Simple temp password
    
    // In a real app, you would hash the password before inserting.
    // For this simulation, we insert it directly or rely on a backend trigger.
    const { error } = await supabase.from('admin_users').insert([{
      email: newAdmin.email,
      password_hash: generatedPassword, // NOTE: Use secure hashing in production!
      name: newAdmin.name,
      role: newAdmin.role,
      is_active: true
    }]);

    if (error) {
      toast.error('Failed to add admin: ' + error.message);
    } else {
      setTempPassword(generatedPassword);
      toast.success('Admin account created!');
      fetchAdmins();
    }
  };

  const handleRevoke = async (id, email) => {
    if (email === session.email) {
      toast.error('You cannot revoke your own access.');
      return;
    }
    const { error } = await supabase.from('admin_users').update({ is_active: false }).eq('id', id);
    if (error) {
      toast.error('Failed to revoke access: ' + error.message);
    } else {
      toast.success('Access revoked.');
      fetchAdmins();
    }
  };

  const renderTable = (roleFilter, title) => {
    const filtered = admins.filter(a => a.role === roleFilter);
    return (
      <div className="card card-md" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h6 style={{ fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} color={roleFilter === 'super_admin' ? 'var(--primary)' : 'var(--accent)'} /> {title}
          </h6>
          <button className="btn btn-secondary btn-sm" onClick={() => { setNewAdmin({ email: '', name: '', role: roleFilter }); setTempPassword(''); setModalOpen(true); }}>
            <UserPlus size={14} /> Add {roleFilter === 'super_admin' ? 'Super Admin' : 'Admin'}
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
            <thead style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border)' }}>
              <tr>
                <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)' }}>Name</th>
                <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)' }}>Email</th>
                <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'right', color: 'var(--text-muted)' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(admin => (
                <tr key={admin.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', opacity: admin.is_active ? 1 : 0.5 }}>
                  <td style={{ padding: '1rem', color: 'var(--text-primary)' }}>{admin.name || '—'}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{admin.email}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    {admin.is_active ? 
                      <span className="badge badge-success badge-sm"><CheckCircle size={10} /> Active</span> : 
                      <span className="badge badge-danger badge-sm">Revoked</span>}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    {admin.is_active && admin.email !== session.email && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleRevoke(admin.id, admin.email)}>
                        <Trash2 size={14} /> Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No accounts found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-view">
      <div className="admin-page-header">
        <h2 className="admin-page-title">⚙️ Credential Management</h2>
        <p className="admin-page-subtitle">Manage super admins and admin access.</p>
      </div>

      {loading ? <div className="spinner" style={{ margin: '3rem auto' }} /> : (
        <>
          {renderTable('super_admin', 'Super Admin Accounts')}
          {renderTable('admin', 'Admin Accounts')}
        </>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Add ${newAdmin.role === 'super_admin' ? 'Super Admin' : 'Admin'}`}>
        {!tempPassword ? (
          <form onSubmit={handleAddAdmin} className="modal-body">
            <div className="form-group">
              <label className="form-label">Name</label>
              <input type="text" className="form-input" required value={newAdmin.name} onChange={e => setNewAdmin({...newAdmin, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-input" required value={newAdmin.email} onChange={e => setNewAdmin({...newAdmin, email: e.target.value})} />
            </div>
            <div className="modal-footer" style={{ marginTop: '2rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Account</button>
            </div>
          </form>
        ) : (
          <div className="modal-body" style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <CheckCircle size={48} color="var(--success)" style={{ margin: '0 auto 1rem' }} />
            <h6 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>Account Created Successfully!</h6>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: 'var(--text-sm)' }}>
              Please copy this temporary password and send it securely to the new user. It will not be shown again.
            </p>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', border: '1px solid var(--border)' }}>
              <Lock size={16} color="var(--primary-light)" />
              <strong style={{ fontSize: 'var(--text-lg)', letterSpacing: '2px', color: 'var(--primary-light)' }}>{tempPassword}</strong>
            </div>
            <button className="btn btn-primary" style={{ marginTop: '2rem' }} onClick={() => setModalOpen(false)}>Done</button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminSettings;
