import { browser } from '$app/environment';
import { PUBLIC_API_URL } from '$env/static/public';

// ── Auth helpers stored in sessionStorage ────────────────────────────────────
export function getToken(): string | null {
  if (!browser) return null;
  return sessionStorage.getItem('token');
}

export function getUser() {
  if (!browser) return null;
  const raw = sessionStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

export function saveSession(token: string, user: object) {
  sessionStorage.setItem('token', token);
  sessionStorage.setItem('user', JSON.stringify(user));
}

export function clearSession() {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
}

// ── Base fetch wrapper ────────────────────────────────────────────────────────
async function api(path: string, opts: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(opts.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(opts.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${PUBLIC_API_URL}/api${path}`, {
    ...opts,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name: string, email: string, password: string, role: string) =>
    api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, role }) }),
};

// ── Profiles ──────────────────────────────────────────────────────────────────
export const profileApi = {
  getMe: () => api('/profiles/me'),

  updateMe: (data: object) =>
    api('/profiles/me', { method: 'PUT', body: JSON.stringify(data) }),

  uploadResume: (formData: FormData) =>
    api('/profiles/me/resume', { method: 'POST', body: formData }),

  getCandidates: () => api('/profiles/candidates'),

  searchByTags: (tags: string[]) =>
    api(`/profiles/search?tags=${tags.join(',')}`),
};
