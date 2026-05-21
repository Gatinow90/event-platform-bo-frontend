"use client";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5001/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('tixflow_token');
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? 'API error');
  }
  return res.json();
}

export const loginApi = (email: string, password: string) =>
  apiFetch<{ accessToken: string; user: { id: string; email: string; name: string; role: string } }>(
    '/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }
  );

export const getMyEvents = () => apiFetch<any[]>('/events/my');

export const getEventMerch = (eventId: string) => apiFetch<any[]>(`/events/${eventId}/merch/all`);

export const toggleMerch = (eventId: string, id: string) =>
  apiFetch<any>(`/events/${eventId}/merch/${id}/toggle`, { method: 'PATCH' });

export const getCommunityReports = (eventId: string) =>
  apiFetch<any[]>(`/events/${eventId}/community/reports`);

export const resolveReport = (eventId: string, reportId: string, action: 'remove' | 'dismiss') =>
  apiFetch<any>(`/events/${eventId}/community/reports/${reportId}`, {
    method: 'PATCH', body: JSON.stringify({ action }),
  });

export const getCheckInStats = (eventId: string) =>
  apiFetch<number>(`/check-in/events/${eventId}/stats`);

export const getRecentCheckIns = (eventId: string) =>
  apiFetch<any[]>(`/check-in/events/${eventId}/recent`);

export const generateCopy = (prompt: string, eventContext: Record<string, unknown>) =>
  apiFetch<{ result: string }>('/ai/generate-copy', {
    method: 'POST', body: JSON.stringify({ prompt, eventContext }),
  });
