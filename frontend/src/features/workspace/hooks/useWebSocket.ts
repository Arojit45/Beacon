import { useEffect, useRef } from 'react';
import type { SubmissionWsResult } from '../types/workspace.types';
import { WS_BASE_URL } from '@/config';

/**
 * STOMP over raw WebSocket for Codespace submissions.
 *
 * Lifecycle:
 *  - Opens WebSocket when Codespace mounts.
 *  - Keeps connection alive using periodic STOMP heartbeat pings (every 20s),
 *    preventing Render.com / cloud proxy idle timeouts (55-60s).
 *  - Automatically reconnects with exponential backoff if dropped unexpectedly.
 *  - Does NOT disconnect on tab hide / blur.
 *  - Disconnects cleanly (STOMP DISCONNECT + ws.close) ONLY when the user
 *    navigates away (page unmount) or changes problems.
 */

const cleanWsBase = WS_BASE_URL.replace(/\/ws\/?$/, '').replace(/\/+$/, '');
const NULL_CHAR = '\u0000';
const PING_INTERVAL_MS = 20_000; // 20 seconds (Render proxy drops idle sockets at ~55s)

let STOMP_HOST = 'beacon-0ay9.onrender.com';
try {
  STOMP_HOST = new URL(
    `${cleanWsBase}/beacon/api/v1/code/ws`.replace(/^ws/, 'http')
  ).host;
} catch { /* keep default */ }

interface UseWebSocketOptions {
  onSubmissionResult: (data: SubmissionWsResult) => void;
  problemId?: number | string;
}

export function useWebSocket({ onSubmissionResult, problemId }: UseWebSocketOptions) {
  const onResultRef = useRef(onSubmissionResult);
  useEffect(() => {
    onResultRef.current = onSubmissionResult;
  }, [onSubmissionResult]);

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let mounted = true;
    let isIntentionalClosure = false;
    let reconnectAttempts = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let pingInterval: ReturnType<typeof setInterval> | null = null;

    // Build URL — append ?problemId= when provided
    const wsUrl =
      problemId != null && problemId !== ''
        ? `${cleanWsBase}/beacon/api/v1/code/ws?problemId=${problemId}`
        : `${cleanWsBase}/beacon/api/v1/code/ws`;

    function startHeartbeat(ws: WebSocket) {
      stopHeartbeat();
      pingInterval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          try {
            ws.send('\n');
          } catch {
            // Socket write failed; onclose will handle reconnection
          }
        }
      }, PING_INTERVAL_MS);
    }

    function stopHeartbeat() {
      if (pingInterval) {
        clearInterval(pingInterval);
        pingInterval = null;
      }
    }

    function scheduleReconnect() {
      if (!mounted || isIntentionalClosure) return;
      if (reconnectTimer) clearTimeout(reconnectTimer);

      // Exponential backoff: 1.5s, 2.25s, 3.375s, capped at 10s
      const delay = Math.min(1500 * Math.pow(1.5, reconnectAttempts), 10000);
      reconnectAttempts++;

      reconnectTimer = setTimeout(() => {
        if (mounted && !isIntentionalClosure) {
          openWs();
        }
      }, delay);
    }

    function openWs() {
      if (!mounted || isIntentionalClosure) return;

      if (wsRef.current && wsRef.current.readyState < WebSocket.CLOSING) {
        return;
      }

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!mounted || isIntentionalClosure) {
          ws.close();
          return;
        }

        reconnectAttempts = 0; // Reset backoff on successful connection
        ws.send(`CONNECT\naccept-version:1.2,1.1,1.0\nhost:${STOMP_HOST}\nheart-beat:20000,0\n\n` + NULL_CHAR);
        ws.send('SUBSCRIBE\nid:sub-1\ndestination:/user/queue/submissions\n\n' + NULL_CHAR);

        startHeartbeat(ws);
      };

      ws.onmessage = (event) => {
        if (!mounted) return;
        const raw: string = event.data;
        if (raw.startsWith('CONNECTED')) return;
        if (raw.startsWith('MESSAGE')) {
          const bodyStart = raw.indexOf('\n\n');
          if (bodyStart === -1) return;
          const body = raw.slice(bodyStart + 2).replace(/\u0000$/, '');
          try {
            const parsed = JSON.parse(body) as SubmissionWsResult;
            onResultRef.current(parsed);
          } catch (e) {
            console.warn('[WS] Parse error in submission message:', e);
          }
          return;
        }
        if (raw.startsWith('ERROR')) console.error('[WS] STOMP ERROR received');
      };

      ws.onerror = (err) => {
        console.error('[WS] Error:', err);
      };

      ws.onclose = () => {
        stopHeartbeat();
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (!isIntentionalClosure && mounted) {
          scheduleReconnect();
        }
      };
    }

    function closeWs(reason = 'unmount') {
      isIntentionalClosure = true;
      stopHeartbeat();
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }

      const ws = wsRef.current;
      if (!ws) return;

      try {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send('DISCONNECT\n\n' + NULL_CHAR);
        }
        ws.close(1000, reason);
      } catch { /* ignore */ }
      wsRef.current = null;
    }

    // Connect immediately on mount
    openWs();

    // Clean teardown ONLY when component unmounts or problemId changes
    return () => {
      mounted = false;
      closeWs('page unmount / problem change');
    };
  }, [problemId]);
}
