// Tiny fetch wrapper for the Task Manager API.
// Base URL: same origin in dev (Vite proxies /api to localhost:5000),
// or VITE_API_URL in production (the live Render backend URL).
const BASE = import.meta.env.VITE_API_URL || '';

const TOKEN_KEY = 'datheon-task4-token';
const USER_KEY = 'datheon-task4-user';

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function getSavedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveSession({ user, token }) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch { /* storage unavailable — session lasts this tab only */ }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch { /* ignore */ }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (name, email, password) =>
    request('/api/auth/register', { method: 'POST', body: { name, email, password }, auth: false }),
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  listTasks: (params = {}) => {
    const q = new URLSearchParams();
    if (params.status) q.set('status', params.status);
    if (params.priority) q.set('priority', params.priority);
    if (params.search) q.set('search', params.search);
    const suffix = q.toString() ? `?${q.toString()}` : '';
    return request(`/api/tasks${suffix}`);
  },
  createTask: (task) => request('/api/tasks', { method: 'POST', body: task }),
  updateTask: (id, patch) => request(`/api/tasks/${id}`, { method: 'PUT', body: patch }),
  deleteTask: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
  toggleTask: (id) => request(`/api/tasks/${id}/toggle`, { method: 'PATCH' })
};
