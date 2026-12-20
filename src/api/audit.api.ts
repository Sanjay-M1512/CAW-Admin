import { apiClient } from './axios';
import type { ApiResponse, AuditLog } from '../types';

export const auditApi = {
  async getAuditLogs(params?: { page?: number; limit?: number }) {
    const resp = await apiClient.get<ApiResponse<{ logs: AuditLog[] }>>('/admin/audit-logs', { params });
    return resp.data;
  },
};
