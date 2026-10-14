export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8071';
export const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || 'https://beacon-gateway.onrender.com';
const rawWsUrl = import.meta.env.VITE_WS_BASE_URL || (
  API_BASE_URL.startsWith('https')
    ? API_BASE_URL.replace(/^https/, 'wss')
    : API_BASE_URL.replace(/^http/, 'ws')
);
export const WS_BASE_URL = rawWsUrl.replace(/\/ws\/?$/, '').replace(/\/+$/, '');
export const LOGIN_URL = import.meta.env.VITE_LOGIN_URL || 'https://beacon-0ay9.onrender.com/oauth2/authorization/auth0';
