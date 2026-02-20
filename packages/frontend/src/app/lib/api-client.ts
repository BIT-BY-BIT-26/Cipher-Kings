'use client';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

// ─── Token Management ────────────────────────────────────────────────────────

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (token) {
    if (typeof window !== 'undefined') localStorage.setItem('accessToken', token);
  } else {
    if (typeof window !== 'undefined') localStorage.removeItem('accessToken');
  }
}

export function getAccessToken(): string | null {
  if (accessToken) return accessToken;
  if (typeof window !== 'undefined') {
    accessToken = localStorage.getItem('accessToken');
  }
  return accessToken;
}

export function setRefreshToken(token: string | null) {
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem('refreshToken', token);
    else localStorage.removeItem('refreshToken');
  }
}

export function getRefreshToken(): string | null {
  if (typeof window !== 'undefined') return localStorage.getItem('refreshToken');
  return null;
}

export function clearTokens() {
  accessToken = null;
  if (typeof window !== 'undefined') {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}

// ─── API Fetch Wrapper ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiError {
  success: false;
  error: string;
  message: string;
  statusCode: number;
}

class ApiClientError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

async function refreshAccessToken(): Promise<boolean> {
  const rt = getRefreshToken();
  if (!rt) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: rt }),
    });
    if (!res.ok) return false;
    const json = (await res.json()) as ApiResponse<{ accessToken: string; refreshToken: string }>;
    setAccessToken(json.data.accessToken);
    setRefreshToken(json.data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };

  const token = getAccessToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let response = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // Auto-refresh on 401
  if (response.status === 401 && token) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers['Authorization'] = `Bearer ${getAccessToken()}`;
      response = await fetch(`${API_BASE}${path}`, { ...options, headers });
    }
  }

  const json = await response.json();

  if (!response.ok) {
    throw new ApiClientError(response.status, (json as ApiError).message ?? 'Request failed');
  }

  return json as ApiResponse<T>;
}

// ─── API Methods ─────────────────────────────────────────────────────────────

export const api = {
  // ── Auth ───────────────────────────────────────────
  auth: {
    register(data: {
      name: string;
      email: string;
      password: string;
      role?: string;
      walletAddress?: string;
    }) {
      return apiFetch<{
        user: any;
        tokens: { accessToken: string; refreshToken: string; expiresIn: number };
      }>('/auth/register', { method: 'POST', body: JSON.stringify(data) });
    },
    login(data: { email: string; password: string }) {
      return apiFetch<{
        user: any;
        tokens: { accessToken: string; refreshToken: string; expiresIn: number };
      }>('/auth/login', { method: 'POST', body: JSON.stringify(data) });
    },
    logout() {
      return apiFetch<void>('/auth/logout', { method: 'POST' });
    },
    me() {
      return apiFetch<any>('/auth/me');
    },
  },

  // ── Patients ───────────────────────────────────────
  patients: {
    getProfile() {
      return apiFetch<any>('/patients/me');
    },
    createProfile(data: { dateOfBirth: string; bloodGroup: string; allergies?: string[] }) {
      return apiFetch<any>('/patients/me', { method: 'POST', body: JSON.stringify(data) });
    },
    updateProfile(data: { dateOfBirth?: string; bloodGroup?: string; allergies?: string[] }) {
      return apiFetch<any>('/patients/me', { method: 'PATCH', body: JSON.stringify(data) });
    },
    getStats() {
      return apiFetch<any>('/patients/me/stats');
    },
  },

  // ── Doctors ────────────────────────────────────────
  doctors: {
    getProfile() {
      return apiFetch<any>('/doctors/me');
    },
    createProfile(data: { specialization: string; licenseNo: string }) {
      return apiFetch<any>('/doctors/me', { method: 'POST', body: JSON.stringify(data) });
    },
    getPatients() {
      return apiFetch<any[]>('/doctors/me/patients');
    },
    getStats() {
      return apiFetch<any>('/doctors/me/stats');
    },
  },

  // ── Records ────────────────────────────────────────
  records: {
    getAll(type?: string) {
      const q = type ? `?type=${type}` : '';
      return apiFetch<any[]>(`/records${q}`);
    },
    getById(id: string) {
      return apiFetch<any>(`/records/${id}`);
    },
    create(data: any) {
      return apiFetch<any>('/records', { method: 'POST', body: JSON.stringify(data) });
    },
  },

  // ── Permissions ────────────────────────────────────
  permissions: {
    getAll() {
      return apiFetch<any[]>('/permissions');
    },
    create(data: any) {
      return apiFetch<any>('/permissions', { method: 'POST', body: JSON.stringify(data) });
    },
    update(id: string, data: { status: string; pdaAddress?: string; previousTxHash?: string }) {
      return apiFetch<any>(`/permissions/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
    },
  },

  // ── Prescriptions ──────────────────────────────────
  prescriptions: {
    getAll() {
      return apiFetch<any[]>('/prescriptions');
    },
    getById(id: string) {
      return apiFetch<any>(`/prescriptions/${id}`);
    },
    create(data: any) {
      return apiFetch<any>('/prescriptions', { method: 'POST', body: JSON.stringify(data) });
    },
    updateStatus(id: string, status: string) {
      return apiFetch<any>(`/prescriptions/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
    dispense(id: string) {
      return apiFetch<any>(`/prescriptions/${id}/dispense`, { method: 'PATCH' });
    },
  },

  // ── Appointments ───────────────────────────────────
  appointments: {
    getAll() {
      return apiFetch<any[]>('/appointments');
    },
    create(data: { doctorId: string; date: string; time: string; visitType?: string }) {
      return apiFetch<any>('/appointments', { method: 'POST', body: JSON.stringify(data) });
    },
    updateStatus(id: string, status: string) {
      return apiFetch<any>(`/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
  },

  // ── Audit ──────────────────────────────────────────
  audit: {
    getMyLogs() {
      return apiFetch<any[]>('/audit');
    },
    getAll(page = 1, limit = 20) {
      return apiFetch<any[]>(`/audit/all?page=${page}&limit=${limit}`);
    },
  },

  // ── Emergency ──────────────────────────────────────
  emergency: {
    generateQR() {
      return apiFetch<any>('/emergency/generate', { method: 'POST' });
    },
    verifyQR(token: string) {
      return apiFetch<any>(`/emergency/verify/${token}`);
    },
    getMyTokens() {
      return apiFetch<any[]>('/emergency/my-tokens');
    },
  },

  // ── AI Insights ────────────────────────────────────
  aiInsights: {
    getAll() {
      return apiFetch<any[]>('/ai-insights');
    },
    getById(id: string) {
      return apiFetch<any>(`/ai-insights/${id}`);
    },
    create(data: any) {
      return apiFetch<any>('/ai-insights', { method: 'POST', body: JSON.stringify(data) });
    },
  },

  // ── Doctor Notes ───────────────────────────────────
  doctorNotes: {
    getAll() {
      return apiFetch<any[]>('/doctor-notes');
    },
    create(data: any) {
      return apiFetch<any>('/doctor-notes', { method: 'POST', body: JSON.stringify(data) });
    },
    publish(id: string, data?: { txSignature?: string; ipfsCid?: string }) {
      return apiFetch<any>(`/doctor-notes/${id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify(data ?? {}),
      });
    },
  },

  // ── Admin ──────────────────────────────────────────
  admin: {
    getStats() {
      return apiFetch<any>('/admin/stats');
    },
  },
};
