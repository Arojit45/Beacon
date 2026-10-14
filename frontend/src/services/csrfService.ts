import { API_BASE_URL, GATEWAY_URL, API_VERSION } from '@/config';

export interface CsrfResponse {
  headerName: string;
  token: string;
  parameterName?: string;
}

// ─── In-Memory CSRF Storage ──────────────────────────────────────────────────
// Strictly kept in JavaScript memory — NEVER stored in localStorage,
// sessionStorage, or document.cookie.
let inMemoryCsrfToken: string | null = null;
let inMemoryHeaderName = 'X-XSRF-TOKEN';
let csrfPromise: Promise<{ headerName: string; token: string }> | null = null;
let isInterceptorInstalled = false;
let onUnauthorizedCallback: (() => void) | null = null;

// Preserve reference to the browser's native fetch
declare global {
  interface Window {
    __beaconOriginalFetch?: typeof window.fetch;
  }
}

const getOriginalFetch = (): typeof window.fetch => {
  if (typeof window !== 'undefined') {
    if (!window.__beaconOriginalFetch) {
      window.__beaconOriginalFetch = window.fetch.bind(window);
    }
    return window.__beaconOriginalFetch;
  }
  return fetch;
};

/**
 * Returns the currently held CSRF token from in-memory store.
 */
export function getCsrfToken(): string | null {
  return inMemoryCsrfToken;
}

/**
 * Returns the CSRF header name (e.g. 'X-XSRF-TOKEN').
 */
export function getCsrfHeaderName(): string {
  return inMemoryHeaderName;
}

/**
 * Returns headers object with CSRF header if available.
 */
export function getCsrfHeaders(): Record<string, string> {
  if (!inMemoryCsrfToken) return {};
  return {
    [inMemoryHeaderName]: inMemoryCsrfToken,
  };
}

/**
 * Clear in-memory token on logout or session reset.
 */
export function clearCsrfToken(): void {
  inMemoryCsrfToken = null;
  csrfPromise = null;
}

/**
 * Register a handler for 401 session expiry events.
 */
export function setOnUnauthorized(callback: (() => void) | null): void {
  onUnauthorizedCallback = callback;
}

/**
 * Fetch fresh CSRF token from GET /beacon/api/auth/csrf with credentials: "include".
 * Stores token in frontend in-memory storage only.
 * Deduplicates in-flight calls to avoid redundant requests.
 */
export async function fetchCsrfToken(
  forceRefresh = false
): Promise<{ headerName: string; token: string }> {
  if (!forceRefresh && inMemoryCsrfToken) {
    return { headerName: inMemoryHeaderName, token: inMemoryCsrfToken };
  }

  if (csrfPromise) {
    return csrfPromise;
  }

  const nativeFetch = getOriginalFetch();

  csrfPromise = (async () => {
    try {
      const csrfUrl = `${API_BASE_URL}/beacon/api/auth/csrf`;
      console.log('[CSRF] Fetching fresh token from:', csrfUrl);

      const res = await nativeFetch(csrfUrl, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'API-VERSION': API_VERSION,
        },
      });

      if (!res.ok) {
        console.warn(`[CSRF] /auth/csrf returned status ${res.status}`);
        return { headerName: inMemoryHeaderName, token: inMemoryCsrfToken || '' };
      }

      const data: CsrfResponse = await res.json();
      if (data && data.token) {
        inMemoryCsrfToken = data.token;
        inMemoryHeaderName = data.headerName || 'X-XSRF-TOKEN';
        console.log('[CSRF] In-memory token successfully stored:', {
          headerName: inMemoryHeaderName,
          tokenPreview: `${data.token.slice(0, 8)}...`,
        });
      }

      return { headerName: inMemoryHeaderName, token: inMemoryCsrfToken || '' };
    } catch (err) {
      console.warn('[CSRF] Network error fetching CSRF token:', err);
      return { headerName: inMemoryHeaderName, token: inMemoryCsrfToken || '' };
    } finally {
      csrfPromise = null;
    }
  })();

  return csrfPromise;
}

// ─── URL Helpers ─────────────────────────────────────────────────────────────
function extractUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  if (input && typeof input === 'object' && 'url' in input) {
    return (input as Request).url;
  }
  return '';
}

function isBackendRequest(url: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('/') ||
    url.startsWith(API_BASE_URL) ||
    url.startsWith(GATEWAY_URL) ||
    url.includes('beacon-0ay9.onrender.com')
  );
}

function isCsrfEndpoint(url: string): boolean {
  return url.includes('/beacon/api/auth/csrf');
}

// ─── Global Fetch Interceptor ────────────────────────────────────────────────
/**
 * Installs transparent global fetch interceptor:
 * 1. Automatically sets credentials: "include" for all backend API calls.
 * 2. Injects in-memory X-XSRF-TOKEN header into all backend API requests.
 * 3. Injects API-VERSION header if missing.
 * 4. Automatically refreshes CSRF token via GET /beacon/api/auth/csrf if a call
 *    fails with 403 Forbidden (invalid/expired CSRF token) and retries the job.
 * 5. Handles 401 Unauthorized for session expiration.
 */
export function setupFetchInterceptor(): void {
  if (typeof window === 'undefined' || isInterceptorInstalled) return;

  const nativeFetch = getOriginalFetch();
  isInterceptorInstalled = true;

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = extractUrl(input);

    // Bypass interceptor for external third-party requests
    if (!isBackendRequest(url)) {
      return nativeFetch(input, init);
    }

    // Bypass CSRF token injection for the CSRF endpoint itself to prevent loops
    if (isCsrfEndpoint(url)) {
      return nativeFetch(input, {
        ...init,
        credentials: 'include',
      });
    }

    // 1. Ensure in-memory CSRF token exists before firing backend request
    if (!inMemoryCsrfToken) {
      await fetchCsrfToken();
    }

    // 2. Prepare headers with X-XSRF-TOKEN, API-VERSION, and credentials: 'include'
    const headers = new Headers(
      init?.headers || (input instanceof Request ? input.headers : undefined)
    );

    if (inMemoryCsrfToken) {
      headers.set(inMemoryHeaderName, inMemoryCsrfToken);
    }
    if (!headers.has('API-VERSION')) {
      headers.set('API-VERSION', API_VERSION);
    }

    const modifiedInit: RequestInit = {
      ...init,
      headers,
      credentials: init?.credentials || 'include',
    };

    const reqInput =
      input instanceof Request
        ? new Request(input, modifiedInit)
        : input;

    // 3. Fire the request
    let response: Response;
    try {
      response = await nativeFetch(reqInput, modifiedInit);
    } catch (err) {
      throw err;
    }

    // 4. Handle 403 (Invalid/Expired CSRF token) -> Auto-refresh & retry
    // Backend Spring Security returns 403 when CSRF token is invalid or expired
    const isRetry = Boolean((init as Record<string, unknown> | undefined)?.__isCsrfRetry);
    if (response.status === 403 && !isRetry) {
      console.warn(`[CSRF] Request to ${url} returned 403. Refreshing token and retrying...`);
      const refreshed = await fetchCsrfToken(true);

      if (refreshed.token) {
        headers.set(refreshed.headerName, refreshed.token);
        const retryInit: RequestInit & { __isCsrfRetry?: boolean } = {
          ...modifiedInit,
          headers,
          __isCsrfRetry: true,
        };

        const retryInput =
          input instanceof Request
            ? new Request(input, retryInit)
            : input;

        try {
          const retriedResponse = await nativeFetch(retryInput, retryInit);
          console.log(`[CSRF] Retried ${url} -> HTTP ${retriedResponse.status}`);
          response = retriedResponse;
        } catch (retryErr) {
          console.warn('[CSRF] Retry failed:', retryErr);
        }
      }
    }

    // 5. Handle 401 Unauthorized (session timeout)
    if (response.status === 401 && !url.includes('/auth/me')) {
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }

    return response;
  };

  console.log('[CSRF] Global fetch interceptor active with credentials: "include" and auto-retry');
}
