import { API_BASE_URL } from "@/config";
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
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// The Gateway login URL
const LOGIN_URL = `${API_BASE_URL}/beacon/api/v1/login`;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<UserProfile | null>(null);

  const clearCookies = () => {
    // Aggressively clear all JS-accessible cookies
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf('=');
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      // Clear for current path
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      // Clear for current domain
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/beacon/api/v1/auth/me`, {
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

    checkAuth();
  }, []);

  const login = () => {
    // Redirect the entire browser to the Gateway's login endpoint.
    window.location.href = LOGIN_URL;
  };

  const logout = async () => {
    try {
      // 1. Tell backend to invalidate the session and clear the HttpOnly cookie
      await fetch(`${API_BASE_URL}/beacon/api/v1/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (e) {
      console.warn('Backend logout call failed', e);
    }

    // 2. Clear UI state
    setUser(null);
    setIsAuthenticated(false);
    
    // 3. Clear local storage and JS cookies
    clearCookies();
    localStorage.clear();
    sessionStorage.clear();

    // 4. Redirect to landing page
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, login, logout }}>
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
