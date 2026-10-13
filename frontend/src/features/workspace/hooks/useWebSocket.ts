import { useEffect, useRef } from 'react';
import type { SubmissionWsResult } from '../types/workspace.types';

/**
 * STOMP over raw WebSocket.
 *
 * Lifecycle:
 *  - Opens ONE WebSocket when WorkspacePage mounts.
 *  - Keeps it alive for the whole visit (multiple submissions reuse the same
 *    channel - backend pushes all results to /user/queue/submissions).
 *  - Closes (STOMP DISCONNECT + ws.close) when WorkspacePage unmounts, i.e.
 *    whenever the user navigates away (back, Problem List, etc.).
 *  - Also pauses when the browser tab is hidden and reopens on return, so
 *    idle background tabs do not hold server sockets open.
 *
 * STOMP handshake (server does NOT reply with a CONNECTED frame):
 *   1. WS upgrade  ->  /beacon/api/v1/code/ws?problemId=X
 *   2. Client  ->  CONNECT frame
 *   3. Client  ->  SUBSCRIBE /user/queue/submissions  (sent right after CONNECT)
 *   4. On submit: server pushes MESSAGE -> same channel
 */

import { WS_BASE_URL } from '@/config';

const cleanWsBase = WS_BASE_URL.replace(/\/ws\/?$/, '').replace(/\/+$/, '');
const NULL_CHAR = '\u0000';

let STOMP_HOST = 'beacon-gateway.onrender.com';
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
  useEffect(() => { onResultRef.current = onSubmissionResult; }, [onSubmissionResult]);

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let mounted = true;

    // Build URL — append ?problemId= when provided
    const wsUrl =
      problemId != null && problemId !== ''
        ? `${cleanWsBase}/beacon/api/v1/code/ws?problemId=${problemId}`
        : `${cleanWsBase}/beacon/api/v1/code/ws`;

    function openWs() {
      if (wsRef.current && wsRef.current.readyState < WebSocket.CLOSING) {
        console.log('[WS] Already open - skip');
        return;
      }
      console.log('[WS] Opening ->', wsUrl);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!mounted) { ws.close(); return; }
        console.log('[WS] Connected - sending CONNECT + SUBSCRIBE');
        ws.send(`CONNECT\naccept-version:1.2,1.1,1.0\nhost:${STOMP_HOST}\nheart-beat:0,0\n\n` + NULL_CHAR);
        ws.send('SUBSCRIBE\nid:sub-1\ndestination:/user/queue/submissions\n\n' + NULL_CHAR);
        console.log('[WS] SUBSCRIBE sent -> /user/queue/submissions');
      };

      ws.onmessage = (event) => {
        if (!mounted) return;
        const raw: string = event.data;
        console.log('[WS] Frame <-', raw.slice(0, 80).replace(/\n/g, '\\n'));
        if (raw.startsWith('CONNECTED')) return;
        if (raw.startsWith('MESSAGE')) {
          const bodyStart = raw.indexOf('\n\n');
          if (bodyStart === -1) return;
          const body = raw.slice(bodyStart + 2).replace(/\u0000$/, '');
          console.log('[WS] MESSAGE body:', body.slice(0, 200));
          try {
            const parsed = JSON.parse(body) as SubmissionWsResult;
            console.log('[WS] Result status:', parsed.status);
            onResultRef.current(parsed);
          } catch (e) {
            console.warn('[WS] Parse error:', body, e);
          }
          return;
        }
        if (raw.startsWith('ERROR')) console.error('[WS] STOMP ERROR:', raw);
      };

      ws.onerror = (err) => console.error('[WS] Error:', err);

      ws.onclose = (e) => {
        console.log('[WS] Closed -', e.code, e.reason);
        if (wsRef.current === ws) wsRef.current = null;
      };
    }

    function closeWs(reason = 'unmount') {
      const ws = wsRef.current;
      if (!ws) return;
      console.log('[WS] Closing -', reason);
      try {
        if (ws.readyState === WebSocket.OPEN) ws.send('DISCONNECT\n\n' + NULL_CHAR);
        ws.close(1000, reason);
      } catch { /* ignore */ }
      wsRef.current = null;
    }

    function onVisibilityChange() {
      if (document.hidden) {
        closeWs('tab hidden');
      } else {
        console.log('[WS] Tab visible - reconnecting');
        openWs();
      }
    }

    openWs();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      mounted = false;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      closeWs('page unmount / problem change');
    };
  }, [problemId]); // re-opens automatically when user navigates to a different problem
}
