import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminFetch, getAdminToken, setAdminToken } from '../utils/adminApi';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    const token = getAdminToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const json = await adminFetch('/api/auth/me');
      setUser(json.user);
    } catch {
      setAdminToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Sign-in failed.');
    }
    setAdminToken(json.token);
    setUser(json.user);
    return json.user;
  };

  const logout = () => {
    setAdminToken(null);
    setUser(null);
  };

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, logout, checkSession }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
