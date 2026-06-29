/**
 * API client — all HTTP requests go through this module.
 * The base URL is injected via Vite env vars so it can be
 * swapped for CloudFront during the AWS deployment phase.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }

  // 204 No Content
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getHealth: () => request('/api/health'),
  getItems: () => request('/api/items'),
  getItem: (id) => request(`/api/items/${id}`),
  createItem: (data) =>
    request('/api/items', { method: 'POST', body: JSON.stringify(data) }),
  deleteItem: (id) =>
    request(`/api/items/${id}`, { method: 'DELETE' }),
};
