const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000';

let token: string | null = (typeof localStorage !== 'undefined' && localStorage.getItem('aistorage:token')) || null;

export function setToken(t: string | null) {
  token = t;
  if (typeof localStorage !== 'undefined') {
    if (t) localStorage.setItem('aistorage:token', t);
    else localStorage.removeItem('aistorage:token');
  }
}

export function getToken() {
  return token;
}

export const apiBaseUrl = BASE;

export async function api<T>(
  path: string,
  init: Omit<RequestInit, 'body'> & { body?: unknown } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('content-type') && init.body && !(init.body instanceof FormData)) {
    headers.set('content-type', 'application/json');
  }
  if (token) headers.set('authorization', `Bearer ${token}`);
  const body =
    init.body && !(init.body instanceof FormData) ? JSON.stringify(init.body) : (init.body as BodyInit | null);
  const res = await fetch(`${BASE}${path}`, { ...init, headers, body });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`${res.status} ${text || res.statusText}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export function uploadPhoto(file: Blob): Promise<{ url: string }> {
  const fd = new FormData();
  fd.append('file', file, 'item.png');
  return api<{ url: string }>('/items/upload', { method: 'POST', body: fd });
}
