// src/lib/auth.js
// Admin authentication against Supabase admin_users table.
// Passwords are stored as plaintext for Phase 2 (no Supabase Auth).
// Phase 3 will migrate to bcrypt hashing.

import supabase from './supabase';

const SESSION_KEY = 'techu_admin_session';

/**
 * Authenticate an admin by checking admin_users table.
 * @param {string} email
 * @param {string} password
 * @returns {{ success: boolean, admin?: object, error?: string }}
 */
export async function loginAdmin(email, password) {
  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('id, email, role, name, is_active, last_login')
      .eq('email', email.trim().toLowerCase())
      .eq('password_hash', password)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      return { success: false, error: 'Invalid email or password.' };
    }

    // Build session object
    const session = {
      id: data.id,
      email: data.email,
      role: data.role,
      name: data.name,
      loginTime: new Date().toISOString(),
    };

    // Persist session
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    // Update last_login in background (non-blocking)
    updateLastLogin(data.id).catch(() => {});

    return { success: true, admin: session };
  } catch (err) {
    console.error('[auth.loginAdmin]', err);
    return { success: false, error: 'Connection error. Please try again.' };
  }
}

/**
 * Update the last_login timestamp for an admin.
 */
export async function updateLastLogin(adminId) {
  const { error } = await supabase
    .from('admin_users')
    .update({ last_login: new Date().toISOString() })
    .eq('id', adminId);
  if (error) console.warn('[auth.updateLastLogin]', error.message);
}

/** Clear session from localStorage */
export function logoutAdmin() {
  localStorage.removeItem(SESSION_KEY);
}

/** Read current session from localStorage */
export function getCurrentAdmin() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Boolean: is an admin session present? */
export function isAuthenticated() {
  return !!getCurrentAdmin();
}

/** Boolean: is the current admin a super_admin? */
export function isSuperAdmin() {
  const admin = getCurrentAdmin();
  return admin?.role === 'super_admin';
}

/**
 * Get all admin users from DB (super_admin only).
 * @returns {Array}
 */
export async function getAdminUsers() {
  const { data, error } = await supabase
    .from('admin_users')
    .select('id, email, role, name, is_active, last_login, created_at')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

/**
 * Create a new admin user.
 */
export async function createAdminUser({ email, password, role = 'admin', name }) {
  const { data, error } = await supabase
    .from('admin_users')
    .insert([{ email: email.trim().toLowerCase(), password_hash: password, role, name }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

/**
 * Revoke (deactivate) an admin user.
 */
export async function revokeAdminUser(adminId) {
  const { error } = await supabase
    .from('admin_users')
    .update({ is_active: false })
    .eq('id', adminId);
  if (error) throw error;
}
