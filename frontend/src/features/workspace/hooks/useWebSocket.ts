import { useEffect, useRef, useCallback } from 'react';
import type { SubmissionWsResult } from '../types/workspace.types';

/**
 * STOMP over raw WebSocket — proxied via Vite dev server.
 *
 * vite.config.ts has ws:true on the /beacon proxy, so connecting to
 * ws://localhost:5173/beacon/api/v1/code/ws is transparently forwarded to
 * ws://localhost:8071/beacon/api/v1/code/ws.
 *
 * Because it's same-origin after the proxy, the browser sends the SESSION
 * cookie on the WS upgrade automatically — no manual auth needed.
 *
 * Backend auto-pushes results to /user/queue/submissions. No polling needed.
 */

import { WS_BASE_URL } from '@/config';

// Use the WS_BASE_URL from configuration, stripping any duplicate /ws suffix
const cleanWsBase = WS_BASE_URL.replace(/\/ws\/?$/, '').replace(/\/+$/, '');
const WS_URL = `${cleanWsBase}/beacon/api/v1/code/ws`;
const NULL_CHAR = '\u0000';

interface UseWebSocketOptions {
  onSubmissionResult: (data: SubmissionWsResult) => void;
}

export function useWebSocket({ onSubmissionResult }: UseWebSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const onResultRef = useRef(onSubmissionResult);

  useEffect(() => {
    onResultRef.current = onSubmissionResult;
  }, [onSubmissionResult]);

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState < 2) return;

    console.log('[WS] Connecting to', WS_URL);
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    let subscribed = false;
    const sendSubscribe = () => {
      if (subscribed || ws.readyState !== WebSocket.OPEN) return;
      subscribed = true;
      console.log('[WS] Sending SUBSCRIBE to /user/queue/submissions');
      ws.send(
        'SUBSCRIBE\nid:sub-1\ndestination:/user/queue/submissions\n\n' + NULL_CHAR,
      );
    };

    ws.onopen = () => {
      console.log('[WS] Connected — sending STOMP CONNECT…');
      let host = 'beacon-gateway.onrender.com';
      try {
        host = new URL(WS_URL.replace(/^ws/, 'http')).host;
      } catch {}

      // 1. Send CONNECT with required STOMP 1.1/1.2 headers (host is mandatory in STOMP 1.2)
      ws.send(
        `CONNECT\naccept-version:1.2,1.1,1.0\nhost:${host}\nheart-beat:10000,10000\n\n` + NULL_CHAR
      );

      // 2. Send SUBSCRIBE immediately so subscription is established
      sendSubscribe();
    };

    ws.onmessage = (event) => {
      const raw: string = event.data;
      console.log('[WS] Frame received:', raw.slice(0, 80).replace(/\n/g, '\\n'));

      if (raw.startsWith('CONNECTED')) {
        console.log('[WS] STOMP CONNECTED from server');
        sendSubscribe();
        return;
      }

      if (raw.startsWith('MESSAGE')) {
        const bodyStart = raw.indexOf('\n\n');
        if (bodyStart !== -1) {
          const body = raw.slice(bodyStart + 2).replace(/\u0000$/, '');
          console.log('[WS] MESSAGE body:', body.slice(0, 200));
          try {
            const parsed = JSON.parse(body) as SubmissionWsResult;
            console.log('[WS] ✅ Submission result — status:', parsed.status);
            onResultRef.current(parsed);
          } catch (e) {
            console.warn('[WS] Failed to parse MESSAGE body:', body, e);
          }
        }
        return;
      }

      if (raw.startsWith('ERROR')) {
        console.error('[WS] STOMP ERROR:', raw);
      }
    };

    ws.onerror = (err) => {
      console.error('[WS] WebSocket error — is backend running?', err);
    };

    ws.onclose = (e) => {
      console.log('[WS] Closed:', e.code, e.reason);
    };
  }, []);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send('DISCONNECT\n\n' + NULL_CHAR);
      }
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);
}
