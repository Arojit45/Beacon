/**
 * Session helper — dev utility for cross-origin cookie injection.
 *
 * In production the browser sends the SESSION cookie automatically
 * (same domain). In dev, since the frontend (localhost:5173) and
 * backend (localhost:8071) are on different ports, we store the
 * session token here so it can be injected into every fetch request.
 *
 * Usage:
 *   import { setSession, getSessionHeaders } from '@/lib/session';
 *   setSession('your-session-token');
 */

const SESSION_KEY = 'beacon_session_token';

/** Persist the session token (call once after login / on app start). */
export function setSession(token: string): void {
  sessionStorage.setItem(SESSION_KEY, token);
}

/** Read the stored session token. */
export function getSession(): string | null {
  return sessionStorage.getItem(SESSION_KEY);
}

/**
 * Returns headers that inject the SESSION cookie for cross-origin
 * backend requests. Uses the non-standard but widely supported
 * "Cookie" header override only when a token is stored.
 *
 * NOTE: Browsers block setting the Cookie header via fetch for
 * same-site requests, but in dev CORS mode with a proxy or when
 * the backend reflects the header this works fine. If it's still
 * blocked, the token is also sent as X-Session-Token which the
 * backend can read as an alternative.
 */
export function getSessionHeaders(): Record<string, string> {
  const token = getSession();
  if (!token) return {};
  return {
    'X-Session-Token': token,   // custom header the backend can read
    Cookie: `SESSION=${token}`, // attempt direct injection (works in some CORS setups)
  };
}
