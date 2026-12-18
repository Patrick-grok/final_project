import type { LoginRequest, TokenResponse, User } from '../types';
import { apiClient } from './client';

export const authApi = {
  login: async (body: LoginRequest): Promise<TokenResponse> =>
    (await apiClient.post<TokenResponse>('/auth/login', body)).data,
  me: async (): Promise<User> => (await apiClient.get<User>('/auth/me')).data,
};
