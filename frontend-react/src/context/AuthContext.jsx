import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('shms-token');
    const storedUser  = localStorage.getItem('shms-user');
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('shms-token');
        localStorage.removeItem('shms-user');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (credentials, role) => {
    const data = role === 'admin'
      ? await authService.adminLogin(credentials)
      : await authService.studentLogin(credentials);

    const { sessionToken, ...userInfo } = data;
    setToken(sessionToken);
    setUser(userInfo);
    localStorage.setItem('shms-token', sessionToken);
    localStorage.setItem('shms-user', JSON.stringify(userInfo));
    return userInfo;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('shms-token');
    localStorage.removeItem('shms-user');
  }, []);

  const value = { user, token, loading, login, logout, isAuthenticated: !!token };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** HOC — redirects unauthenticated users to /login */
export function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate('/login', { replace: true });
    if (!loading && requiredRole && user?.role !== requiredRole)
      navigate('/', { replace: true });
  }, [isAuthenticated, loading, navigate, requiredRole, user]);

  if (loading) return <div className="empty-state"><div className="spinner" /></div>;
  return isAuthenticated ? children : null;
}
