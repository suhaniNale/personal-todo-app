const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'todo_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // An expired/invalid token on a protected route logs the user out
    if (res.status === 401 && token && !path.startsWith('/auth/login')) onUnauthorized();
    throw new Error(data.message || 'Request failed.');
  }
  return data;
}

export const api = {
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  updateProfile: (b) => request('/profile', { method: 'PUT', body: b }),
  changePassword: (b) => request('/profile/password', { method: 'PUT', body: b }),

  listTasks: (params) => request(`/tasks?${new URLSearchParams(params)}`),
  taskStats: () => request('/tasks/stats'),
  createTask: (b) => request('/tasks', { method: 'POST', body: b }),
  updateTask: (id, b) => request(`/tasks/${id}`, { method: 'PUT', body: b }),
  setCompleted: (id, completed) => request(`/tasks/${id}/complete`, { method: 'PATCH', body: { completed } }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};
