import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('fifa2026-user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('fifa2026-token'));

  const login = useCallback((tokenResponse) => {
    setToken(tokenResponse.access_token);
    setUser(tokenResponse.user);
    localStorage.setItem('fifa2026-token', tokenResponse.access_token);
    localStorage.setItem('fifa2026-user', JSON.stringify(tokenResponse.user));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('fifa2026-token');
    localStorage.removeItem('fifa2026-user');
  }, []);

  const setRole = useCallback((newRole) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, role: newRole };
      localStorage.setItem('fifa2026-user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, setRole, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
