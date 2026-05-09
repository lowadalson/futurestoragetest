const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000';

let token: string | null =
  (typeof localStorage !== 'undefined' && localStorage.getItem('aistorage:biz:token')) || null;

export function setToken(t: string | null) {
  token = t;
  if (typeof localStorage !== 'undefined') {
    if (t) localStorage.setItem('aistorage:biz:token', t);
    else localStorage.removeItem('aistorage:biz:token');
  }
}

export async function api<T>(
  path: string,
  init: Omit<RequestInit, 'body'> & { body?: unknown } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('content-type') && init.body) headers.set('content-type', 'application/json');
  if (token) headers.set('authorization', `Bearer ${token}`);
  const body = init.body ? JSON.stringify(init.body) : undefined;
  const res = await fetch(`${BASE}${path}`, { ...init, headers, body });
  if (!res.ok) throw new Error(`${res.status} ${await res.text().catch(() => '')}`);
  return (await res.json()) as T;
}

export async function loginAsBusiness(email = 'business@demo.local') {
  const otp = await api<{ devCode?: string }>('/auth/request-otp', {
    method: 'POST',
    body: { email, role: 'BUSINESS' },
  });
  const out = await api<{ token: string }>('/auth/verify-otp', {
    method: 'POST',
    body: { email, otp: otp.devCode },
  });
  setToken(out.token);
  return out.token;
}

export const wsUrl = (import.meta.env.VITE_WS_URL as string | undefined) ?? 'http://localhost:4000';
