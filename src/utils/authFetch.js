export const AUTH_TOKEN_KEY = 'auth_token';
const ENV_API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const IS_RENDER_STATIC = typeof window !== 'undefined' && window.location.hostname.endsWith('onrender.com');
export const API_BASE_URL = ENV_API_URL || (IS_RENDER_STATIC ? 'https://khang-moto-api.onrender.com' : '');

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Bỏ qua lỗi storage nếu bị chặn
  }
}

export function getAuthHeaders(extraHeaders = {}) {
  const token = getAuthToken();
  return token
    ? { ...extraHeaders, Authorization: `Bearer ${token}` }
    : { ...extraHeaders };
}
