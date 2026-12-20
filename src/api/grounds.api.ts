import { apiClient } from './axios';
import type { ApiResponse, Ground } from '../types';

export interface GroundPayload {
  ground_id?: string | null;
  name: string;
  city: string;
  latitude: number;
  longitude: number;
  surface_type?: string;
  ground_type?: string;
}

export const groundsApi = {
  async getGrounds(params?: { page?: number; limit?: number }) {
    const resp = await apiClient.get<ApiResponse<{ grounds: Ground[] }>>('/admin/grounds', { params });
    return resp.data;
  },
  async createGround(payload: GroundPayload) {
    const resp = await apiClient.post<ApiResponse<Ground>>('/admin/grounds', payload);
    return resp.data;
  },
  async updateGround(groundId: string, payload: Partial<GroundPayload>) {
    const resp = await apiClient.put<ApiResponse<Ground>>(`/admin/grounds/${groundId}`, payload);
    return resp.data;
  },
  async updateGroundStatus(groundId: string, is_active: boolean) {
    const resp = await apiClient.patch<ApiResponse<Ground>>(`/admin/grounds/${groundId}/status`, {
      is_active,
    });
    return resp.data;
  },
};
