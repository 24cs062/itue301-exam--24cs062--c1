export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export async function api(path, { token, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  let data = {};
  try { data = await response.json(); } catch (_) { /* Non-JSON response. */ }
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status; error.data = data;
    throw error;
  }
  return data;
}
