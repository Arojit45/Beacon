import { API_BASE_URL, GATEWAY_URL, LOGIN_URL } from "@/config";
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

  // ── Global 401 interceptor ────────────────────────────────────────────────
  // Wraps window.fetch so that *any* API call returning 401 (session expired)
  // instantly resets auth state and bounces the user to the landing page.
  useEffect(() => {
    const originalFetch = window.fetch;
    let redirecting = false; // debounce: ignore further 401s once we're already redirecting

    window.fetch = async (...args) => {
      const response = await originalFetch(...args);

      if (response.status === 401 && !redirecting) {
        // Avoid reacting to the /me call itself (AuthContext handles that path already)
        const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url;
        const isAuthMe = url.includes('/auth/me');

        if (!isAuthMe) {
          redirecting = true;
          // Clear local auth state
          setUser(null);
          setIsAuthenticated(false);
          clearCookies();
          localStorage.clear();
          sessionStorage.clear();
          // Hard-redirect to landing page
          window.location.href = '/';
        }
      }

      return response;
    };

    // Restore the original fetch when AuthProvider unmounts
    return () => {
      window.fetch = originalFetch;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/beacon/api/v1/auth/me`, {
          credentials: 'include',
        });

        if (res.ok) {
          let nameOrEmail = 'User';
          const text = await res.text();
          if (text) {
            try {
              const parsed = JSON.parse(text);
              if (typeof parsed === 'string') {
                nameOrEmail = parsed;
              } else if (typeof parsed === 'object' && parsed !== null) {
                nameOrEmail = parsed.name || parsed.username || parsed.email || 'User';
              }
            } catch {
              // Plain string from Spring (e.g. user.getAttribute("name") or email)
              nameOrEmail = text.trim();
            }
          }

          // Clean display name if backend returns an email address
          const isEmail = nameOrEmail.includes('@');
          const cleanName = isEmail ? nameOrEmail.split('@')[0] : nameOrEmail;

          const profile: UserProfile = {
            id: nameOrEmail,
            username: cleanName,
            email: isEmail ? nameOrEmail : '',
            name: cleanName,
          };

          setUser(profile);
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
      // 1. Hit the gateway logout endpoint — it invalidates the OAuth2 session
      //    and clears the HttpOnly session cookie set by the gateway.
      await fetch(`${GATEWAY_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (e) {
      // Network failure or CORS preflight block — still clear local state below
      console.warn('Gateway logout call failed', e);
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
