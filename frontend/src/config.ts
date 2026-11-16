export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://beacon-ykpl.onrender.com';
export const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || API_BASE_URL;

const envWs = import.meta.env.VITE_WS_BASE_URL;
const rawWsUrl = envWs
  ? envWs.replace(/^http:/, 'ws:').replace(/^https:/, 'wss:')
  : (
      API_BASE_URL.startsWith('https')
        ? API_BASE_URL.replace(/^https/, 'wss')
        : API_BASE_URL.replace(/^http/, 'ws')
    );

export const WS_BASE_URL = rawWsUrl.replace(/\/ws\/?$/, '').replace(/\/+$/, '');
export const LOGIN_URL = import.meta.env.VITE_LOGIN_URL || `${API_BASE_URL}/oauth2/authorization/auth0`;
export const API_VERSION = import.meta.env.VITE_API_VERSION || '1.0';

