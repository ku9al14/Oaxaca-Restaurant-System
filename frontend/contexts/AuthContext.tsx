"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

export type UserRole = 'customer' | 'foh' | 'boh' | 'manager' | 'admin';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
  email_verified: boolean;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isStaff: boolean;
  isKitchen: boolean;
  isWaiter: boolean;
  isManager: boolean;
  isAdmin: boolean;
  role: UserRole | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user data from API
  const fetchUser = useCallback(async (authToken: string) => {
    if (authToken === 'guest_demo_token') {
      // Demo/guest user
      setUser({
        id: 0,
        username: 'guest',
        email: 'guest@demo.com',
        first_name: 'Guest',
        last_name: 'User',
        role: 'customer',
        is_active: true,
        email_verified: false,
      });
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users/me/`, {
        headers: {
          'Authorization': `Token ${authToken}`
        }
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        // Always update localStorage with fresh user data
        localStorage.setItem('user', JSON.stringify(userData));
        console.log('User data refreshed:', userData);
      } else {
        // Token invalid, clear auth
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        setUser(null);
        setToken(null);
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  }, []);

  // Load auth state on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('user');

    if (storedToken) {
      setToken(storedToken);

      // If we have cached user data, use it immediately
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          // Ignore parse errors
        }
      }

      // Refresh user data from API
      fetchUser(storedToken).finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [fetchUser]);

  const login = useCallback((newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('auth_token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }, []);

  const refreshUser = useCallback(async () => {
    if (token) {
      await fetchUser(token);
    }
  }, [token, fetchUser]);

  // Computed role checks
  const role = user?.role ?? null;
  const isAuthenticated = !!user && !!token;
  const isStaff = role ? ['foh', 'boh', 'manager', 'admin'].includes(role) : false;
  const isKitchen = role === 'boh';
  const isWaiter = role === 'foh';
  const isManager = role === 'manager';
  const isAdmin = role === 'admin';

  const value: AuthContextValue = {
    user,
    token,
    isLoading,
    isAuthenticated,
    isStaff,
    isKitchen,
    isWaiter,
    isManager,
    isAdmin,
    role,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
