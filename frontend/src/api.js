const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

export function fileUrl(path) {
  // Ensure we always point to backend for static file downloads
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  // Guarantee single slash joining
  const base = API_BASE.replace(/\/$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}

export async function fetchDocuments(customerId) {
  const res = await fetch(`${API_BASE}/customer/${encodeURIComponent(customerId)}/documents`);
  if (!res.ok) throw new Error(`Failed to load documents (${res.status})`);
  return res.json();
}

export async function fetchCases(customerId) {
  const res = await fetch(`${API_BASE}/customer/${encodeURIComponent(customerId)}/cases`);
  if (!res.ok) throw new Error(`Failed to load cases (${res.status})`);
  return res.json();
}

export async function createCase(customerId, data) {
  const res = await fetch(`${API_BASE}/customer/${encodeURIComponent(customerId)}/cases`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to create case (${res.status}): ${text}`);
  }
  return res.json();
}
