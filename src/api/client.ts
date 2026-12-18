import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { AccessTokenResponse, ApiErrorBody } from '../types';
import { tokenStorage } from './tokens';

export const API_URL = 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string> | null = null;

// вызывается когда обновить токен не удалось
let onAuthFailed: () => void = () => {};
export const setOnAuthFailed = (handler: () => void): void => {
  onAuthFailed = handler;
};

// добавляем access-токен в запрос
apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const request = error.config as RetryConfig | undefined;
    const refreshToken = tokenStorage.getRefresh();

    if (
      !request ||
      error.response?.status !== 401 ||
      request._retry ||
      request.url === '/auth/login' ||
      request.url === '/auth/refresh' ||
      !refreshToken
    ) {
      return Promise.reject(error);
    }
    request._retry = true;

    try {
      refreshPromise ??= axios
        .post<AccessTokenResponse>(`${API_URL}/auth/refresh`, { refresh_token: refreshToken })
        .then(({ data }) => {
          tokenStorage.setAccess(data.access_token);
          return data.access_token;
        })
        .finally(() => {
          refreshPromise = null;
        });
      await refreshPromise;
      return apiClient(request);
    } catch {
      onAuthFailed();
      return Promise.reject(error);
    }
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) return 'Сервер недоступен. иди запусти?';
    const detail = error.response.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) return detail.map((d) => d.msg).join('; ');
    return `Ошибка ${error.response.status}`;
  }
  return error instanceof Error ? error.message : 'Неизвестная ошибка';
}
