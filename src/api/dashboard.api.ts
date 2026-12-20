import { apiClient } from './axios';
import type { AdminDashboardStats, ApiResponse } from '../types';

export const dashboardApi = {
  async getDashboardStats() {
    const resp = await apiClient.get<ApiResponse<AdminDashboardStats>>('/admin/dashboard');
    return resp.data;
  },
};
