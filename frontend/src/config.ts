export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8071';
export const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || `ws://${window.location.host}`;
export const LOGIN_URL = import.meta.env.VITE_LOGIN_URL || 'https://beacon-gateway.onrender.com/oauth2/authorization/auth0';
