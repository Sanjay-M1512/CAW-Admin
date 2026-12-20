import { apiClient } from './axios';
import type { ApiResponse, User } from '../types';

export const authApi = {
  async login(email: string, password: string) {
    const resp = await apiClient.post<
      ApiResponse<{ user: User; access_token: string; refresh_token: string }>
    >('/auth/login', { email, password });
    return resp.data;
  },
  async getMe() {
    const resp = await apiClient.get<ApiResponse<{ user: User }>>('/auth/me');
    return resp.data;
  },
  async logout() {
    const resp = await apiClient.post<ApiResponse<Record<string, never>>>('/auth/logout', {});
    return resp.data;
  },
  async forgotPassword(email: string) {
    const resp = await apiClient.post<ApiResponse<Record<string, unknown>>>('/auth/forgot-password', { email });
    return resp.data;
  },
  async changePassword(current_password: string, new_password: string, confirm_password: string) {
    const resp = await apiClient.post<ApiResponse<Record<string, never>>>('/auth/change-password', {
      current_password,
      new_password,
      confirm_password,
    });
    return resp.data;
  },
  async updateProfile(payload: { full_name?: string; phone?: string; profile_image_url?: string | null }) {
    const resp = await apiClient.put<ApiResponse<{ user: User }>>('/users/profile', payload);
    return resp.data;
  },
};
