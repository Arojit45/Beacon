import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  name: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserProfile | null;
  login: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// The Gateway login URL
const LOGIN_URL = 'http://localhost:8071/beacon/api/v1/login';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('http://localhost:8071/beacon/api/v1/auth/me', {
          credentials: 'include',
        });

        if (res.status === 202) {
          const userData: UserProfile = await res.json();
          setUser(userData);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
          clearCookies();
        }
      } catch (error) {
        setUser(null);
        setIsAuthenticated(false);
        clearCookies();
      } finally {
        setIsLoading(false);
      }
    };

    const clearCookies = () => {
      // Clear all JS-accessible cookies to avoid stale session token issues
      document.cookie.split(';').forEach((c) => {
        document.cookie = c
          .replace(/^ +/, '')
          .replace(/=.*/, `=;expires=${new Date(0).toUTCString()};path=/`);
      });
    };

    checkAuth();
  }, []);

  const login = () => {
    // Redirect the entire browser to the Gateway's login endpoint.
    window.location.href = LOGIN_URL;
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, login }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
