import { apiClient } from './axios';
import type { AnalysisRun, ApiResponse, EngineHealth, MonitoringStation, SystemHealth } from '../types';

export const monitoringApi = {
  async getSystemHealth() {
    const resp = await apiClient.get<ApiResponse<SystemHealth>>('/admin/system/health');
    return resp.data;
  },
  async getEngineHealth() {
    const resp = await apiClient.get<ApiResponse<EngineHealth>>('/admin/engine/health');
    return resp.data;
  },
  async getStations(params?: { page?: number; limit?: number }) {
    const resp = await apiClient.get<ApiResponse<{ stations: MonitoringStation[] }>>('/admin/stations', { params });
    return resp.data;
  },
  async getAnalyses(params?: { page?: number; limit?: number }) {
    const resp = await apiClient.get<ApiResponse<{ analyses: AnalysisRun[] }>>('/admin/engine/analyses', { params });
    return resp.data;
  },
  async getPublicHealth() {
    const resp = await apiClient.get<ApiResponse<{ service: string; api_version: string; database_connected: boolean; engine_available: boolean }>>('/health');
    return resp.data;
  },
};
