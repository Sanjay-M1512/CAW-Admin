import { apiClient } from './axios';
import type { ApiResponse, User } from '../types';

export const usersApi = {
  async getUsers(params?: { page?: number; limit?: number; role?: string; search?: string }) {
    const resp = await apiClient.get<ApiResponse<{ users: User[] }>>('/admin/users', { params });
    return resp.data;
  },
  async getUserDetails(userId: string) {
    const resp = await apiClient.get<ApiResponse<{ user: User }>>(`/admin/users/${userId}`);
    return resp.data;
  },
  async updateUserStatus(userId: string, status: 'active' | 'inactive' | 'suspended', reason = '') {
    const resp = await apiClient.patch<ApiResponse<{ user: User }>>(`/admin/users/${userId}/status`, {
      status,
      reason,
    });
    return resp.data;
  },
};
