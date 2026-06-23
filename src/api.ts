import type { Profile } from './types';

const API_BASE = '/api';

async function request(url: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  // Auth
  login: (username: string, password: string) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  register: (username: string, password: string) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  check: () =>
    fetch(`${API_BASE}/check`, { headers: { ...authHeaders() } }).then(r => r.ok),

  // Profile
  getProfile: () => request('/profile'),
  updateProfile: (data: Record<string, unknown> | Profile) =>
    request('/profile', {
      method: 'PUT',
      headers: { ...authHeaders() },
      body: JSON.stringify(data),
    }),

  // Projects
  getProjects: () => request('/projects'),
  getProject: (id: number) => request(`/projects/${id}`),
  createProject: (data: Record<string, unknown>) =>
    request('/projects', {
      method: 'POST',
      headers: { ...authHeaders() },
      body: JSON.stringify(data),
    }),
  updateProject: (id: number, data: Record<string, unknown>) =>
    request(`/projects/${id}`, {
      method: 'PUT',
      headers: { ...authHeaders() },
      body: JSON.stringify(data),
    }),
  deleteProject: (id: number) =>
    request(`/projects/${id}`, {
      method: 'DELETE',
      headers: { ...authHeaders() },
    }),

  // Upload
  uploadFile: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: { ...authHeaders() },
      body: form,
    });
    if (!res.ok) throw new Error('Upload failed');
    return res.json();
  },

  uploadMultiple: async (files: File[]) => {
    const form = new FormData();
    files.forEach(f => form.append('files', f));
    const res = await fetch(`${API_BASE}/upload-multiple`, {
      method: 'POST',
      headers: { ...authHeaders() },
      body: form,
    });
    if (!res.ok) throw new Error('Upload failed');
    return res.json();
  },

  // Talks
  getTalks: () => request('/talks'),
  createTalk: (data: Record<string, unknown>) =>
    request('/talks', {
      method: 'POST',
      headers: { ...authHeaders() },
      body: JSON.stringify(data),
    }),
  updateTalk: (id: number, data: Record<string, unknown>) =>
    request(`/talks/${id}`, {
      method: 'PUT',
      headers: { ...authHeaders() },
      body: JSON.stringify(data),
    }),
  deleteTalk: (id: number) =>
    request(`/talks/${id}`, {
      method: 'DELETE',
      headers: { ...authHeaders() },
    }),

  // Specimens
  getSpecimens: () => request('/specimens'),
  createSpecimen: (data: Record<string, unknown>) =>
    request('/specimens', {
      method: 'POST',
      headers: { ...authHeaders() },
      body: JSON.stringify(data),
    }),
  updateSpecimen: (id: number, data: Record<string, unknown>) =>
    request(`/specimens/${id}`, {
      method: 'PUT',
      headers: { ...authHeaders() },
      body: JSON.stringify(data),
    }),
  deleteSpecimen: (id: number) =>
    request(`/specimens/${id}`, {
      method: 'DELETE',
      headers: { ...authHeaders() },
    }),
};
