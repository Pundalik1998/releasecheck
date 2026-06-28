const API_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

export const api = {
  getReleases: () => request('/releases'),
  getRelease: (id) => request(`/releases/${id}`),
  getSteps: () => request('/steps'),
  createRelease: (payload) =>
    request('/releases', { method: 'POST', body: JSON.stringify(payload) }),
  updateRelease: (id, payload) =>
    request(`/releases/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteRelease: (id) => request(`/releases/${id}`, { method: 'DELETE' }),
};

export function formatDisplayDate(dateString) {
  if (!dateString) return '';
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function computeStatus(completedSteps) {
  const total = completedSteps.length;
  const completed = completedSteps.filter(Boolean).length;
  if (completed === 0) return 'planned';
  if (completed === total) return 'done';
  return 'ongoing';
}

export function statusLabel(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
