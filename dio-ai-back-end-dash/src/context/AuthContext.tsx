import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  plan: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (api.isAuthenticated()) {
      const stored = localStorage.getItem('authUser');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          api.clearTokens();
        }
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const data = await api.login(email, password);
    if (!data.user.isAdmin) {
      api.clearTokens();
      throw new Error('Access denied. Admin privileges required.');
    }
    setUser(data.user);
    localStorage.setItem('authUser', JSON.stringify(data.user));
  };

  const logout = () => {
    api.logout();
    setUser(null);
    localStorage.removeItem('authUser');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
