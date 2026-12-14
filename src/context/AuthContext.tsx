import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  quickDemoLogin: () => Promise<void>;
  updateUser: (updated: Partial<User>) => void;
}

const DEFAULT_USER: User = {
  id: 'usr-1',
  name: 'Harman Sadhwani',
  email: 'sadhwaniharman@gmail.com',
  role: 'Admin',
  title: 'Head of Recovery Operations',
  avatar: 'HS',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('claimradar_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.email || parsed.email === 'demo@claimradar.ai') {
          return { ...parsed, email: 'sadhwaniharman@gmail.com' };
        }
        return parsed;
      } catch {
        return DEFAULT_USER;
      }
    }
    return DEFAULT_USER; // Default signed-in for seamless presentation
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('claimradar_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('claimradar_user');
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(email, password);
      if (res.success && res.user) {
        setUser(res.user);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const quickDemoLogin = async () => {
    await login('sadhwaniharman@gmail.com', 'demo123');
  };

  const logout = () => {
    setUser(null);
  };

  const updateUser = (updated: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updated } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        quickDemoLogin,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
