import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

import type { ApiErrorPayload } from '../types';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/+$/, '');

const ACCESS_KEY = 'caw_admin_access_token';
const REFRESH_KEY = 'caw_admin_refresh_token';

// sessionStorage limits token lifetime to browser tab session (never hardcoded secrets)
export const tokenStore = {
  getAccess: () => sessionStorage.getItem(ACCESS_KEY),
  getRefresh: () => sessionStorage.getItem(REFRESH_KEY),
  save: (access: string, refresh: string) => {
    sessionStorage.setItem(ACCESS_KEY, access);
    sessionStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
  },
};

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null): void {
  onUnauthorized = fn;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let refreshPromise: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  const rt = tokenStore.getRefresh();
  if (!rt) return null;
  try {
    const resp = await axios.post<{
      success: boolean;
      data: { access_token: string; refresh_token: string };
    }>(
      `${API_BASE_URL}/auth/refresh`,
      {},
      { timeout: 15000, headers: { Authorization: `Bearer ${rt}` } }
    );
    const { access_token, refresh_token } = resp.data.data;
    tokenStore.save(access_token, refresh_token);
    return access_token;
  } catch {
    tokenStore.clear();
    return null;
  }
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.getAccess();
  if (token && config.headers && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorPayload>) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const url = original?.url || '';
    const isAuthPath =
      url.includes('/auth/login') || url.includes('/auth/refresh');

    if (error.response?.status === 401 && original && !original._retry && !isAuthPath) {
      original._retry = true;
      if (!refreshPromise) {
        refreshPromise = performRefresh().finally(() => {
          refreshPromise = null;
        });
      }
      const nextAccess = await refreshPromise;
      if (nextAccess) {
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${nextAccess}`;
        return apiClient(original);
      }
      if (onUnauthorized) onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error: unknown, fallback = 'Request failed. Please try again.'): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    if (!error.response) {
      return 'Unable to reach the Flask backend. Ensure the server is running and CORS allows this origin.';
    }
    if (error.response.data?.message) return error.response.data.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
