import { apiClient } from './axios';
import type { ApiResponse, Team } from '../types';

export const teamsApi = {
  async getTeams(params?: { page?: number; limit?: number; search?: string }) {
    const resp = await apiClient.get<ApiResponse<{ teams: Team[] }>>('/admin/teams', { params });
    return resp.data;
  },
  async getTeamDetails(teamId: string) {
    const resp = await apiClient.get<ApiResponse<Team>>(`/admin/teams/${teamId}`);
    return resp.data;
  },
};
