import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: Record<string, string>) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('mediflow_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const persist = (token: string, nextUser: User) => {
    const normalized = {
      ...nextUser,
      doctorId: nextUser.doctor?.id || nextUser.doctorId,
      patientId: nextUser.patient?.id || nextUser.patientId
    };
    localStorage.setItem('mediflow_token', token);
    localStorage.setItem('mediflow_user', JSON.stringify(normalized));
    setUser(normalized);
    return normalized;
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      return persist(data.data.token, data.data.user);
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload: Record<string, string>) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', payload);
      return persist(data.data.token, data.data.user);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('mediflow_token');
    localStorage.removeItem('mediflow_user');
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

