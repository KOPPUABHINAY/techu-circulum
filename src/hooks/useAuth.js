// src/hooks/useAuth.js
// Reads/writes from localStorage only (session managed by src/lib/auth.js)
import { useState, useEffect, useCallback } from 'react';
import { getCurrentAdmin, logoutAdmin } from '../lib/auth';

const SESSION_KEY = 'techu_admin_session';

export function useAuth() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getCurrentAdmin();
    setSession(stored);
    setLoading(false);

    // Listen for storage changes (multi-tab logout)
    const handleStorage = (e) => {
      if (e.key === SESSION_KEY) {
        setSession(e.newValue ? JSON.parse(e.newValue) : null);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = useCallback((sessionData) => {
    setSession(sessionData);
  }, []);

  const logout = useCallback(() => {
    logoutAdmin();
    setSession(null);
  }, []);

  const isAdmin = !!session;
  const isSuperAdmin = session?.role === 'super_admin';

  return { session, isAdmin, isSuperAdmin, login, logout, loading };
}

export default useAuth;
