import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

function getToken() {
  // 1. Plain key written by login()
  const plain = localStorage.getItem('token');
  if (plain) return plain;

  // 2. Fallback: parse Zustand persist blob (covers sessions before the fix)
  try {
    const raw = localStorage.getItem('auth-storage');
    if (!raw) return null;
    const token = JSON.parse(raw)?.state?.token ?? null;
    if (token) localStorage.setItem('token', token); // migrate
    return token;
  } catch {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('auth-storage');
}

// ── Request interceptor ──────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.debug(
      `[api] ${config.method?.toUpperCase()} ${config.url} | token: ${
        token ? token.substring(0, 25) + '…' : '❌ MISSING — will 401'
      }`
    );
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;

    console.error(`[api] ${status} on ${url}`, error.response?.data);

    // On 401: clear stale session and send to login
    if (status === 401 && !url?.includes('/auth/')) {
      console.warn('[api] 401 detected — clearing stale session and redirecting to /login');
      clearSession();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
