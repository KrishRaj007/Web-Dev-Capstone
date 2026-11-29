import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import client from '../api/client';

const AuthContext = createContext(null);

function getStoredValue(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function getStoredUser() {
  try {
    return JSON.parse(getStoredValue('user')) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(() => getStoredValue('token'));
  const [loading, setLoading] = useState(() => Boolean(getStoredValue('token')));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    client.get('/api/auth/me')
      .then((response) => {
        if (!active) return;
        const currentUser = response.data.data.user;
        window.localStorage.setItem('user', JSON.stringify(currentUser));
        setUser(currentUser);
      })
      .catch(() => {
        if (!active) return;
        window.localStorage.removeItem('token');
        window.localStorage.removeItem('user');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const response = await client.post('/api/auth/login', { email, password });
      const { user: authenticatedUser, token: authToken } = response.data.data;
      window.localStorage.setItem('user', JSON.stringify(authenticatedUser));
      window.localStorage.setItem('token', authToken);
      setUser(authenticatedUser);
      setToken(authToken);
      return authenticatedUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await client.post('/api/auth/logout');
    } finally {
      window.localStorage.removeItem('user');
      window.localStorage.removeItem('token');
      setUser(null);
      setToken(null);
    }
  }, []);

  const value = useMemo(() => ({
    user,
    role: user?.role ?? null,
    token,
    login,
    logout,
    loading,
  }), [user, token, login, logout, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
