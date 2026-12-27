// Central API service — auth only
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

const getToken = () => sessionStorage.getItem('cb_token');

const headers = (extra: Record<string, string> = {}): Record<string, string> => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data.data as T;
}

const post = <T>(path: string, body: unknown) => request<T>('POST', path, body);
const get  = <T>(path: string)               => request<T>('GET',  path);

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  login: (username: string, password: string) =>
    post<{ token: string; user: import('../store/authStore').User }>('/auth/login', { username, password }),

  me: () => get<import('../store/authStore').User>('/auth/me'),

  logout: () => post('/auth/logout', {}),
};

// ── Token helpers ─────────────────────────────────────────────
export const setToken = (token: string) => sessionStorage.setItem('cb_token', token);
export const clearToken = () => sessionStorage.removeItem('cb_token');
