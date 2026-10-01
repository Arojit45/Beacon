import React, { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, login } = useAuth();

  useEffect(() => {
    // If not loading and not authenticated, immediately trigger the gateway login redirect
    if (!isLoading && !isAuthenticated) {
      login();
    }
  }, [isLoading, isAuthenticated, login]);

  // While checking auth, show a loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0b]">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  // If not authenticated, we return null to avoid rendering the protected content
  // while the browser navigates to the Keycloak login page.
  if (!isAuthenticated) {
    return null;
  }

  // If authenticated, render the page
  return <>{children}</>;
}
