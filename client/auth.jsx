import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from './api.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('findit_token')));

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('findit:unauthorized', onUnauthorized);
    return () => window.removeEventListener('findit:unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('findit_token')) return;
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data.data.user))
      .catch(() => localStorage.removeItem('findit_token'))
      .finally(() => setLoading(false));
  }, []);

  const save = useCallback((session) => {
    localStorage.setItem('findit_token', session.token);
    setUser(session.user);
    return session.user;
  }, []);

  const login = useCallback(async (values) => save((await api.post('/auth/login', values)).data.data), [save]);
  const register = useCallback(async (values) => save((await api.post('/auth/register', values)).data.data), [save]);

  const logout = useCallback(() => {
    localStorage.removeItem('findit_token');
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: Boolean(user), login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
