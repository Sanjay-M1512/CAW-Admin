export type UserRole = 'captain' | 'player' | 'coach' | 'admin';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorPayload {
  success: false;
  message: string;
  error_code: string;
  details?: unknown;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface User {
  id: string;
  full_name: string;
  name?: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: 'active' | 'inactive' | 'suspended' | 'pending' | string;
  email_verified: boolean;
  profile_image_url?: string | null;
  created_at?: string;
  updated_at?: string;
  last_login_at?: string | null;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  team_code: string;
  captain_id: string;
  is_active: boolean;
  member_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Ground {
  id?: string;
  ground_id: string;
  name: string;
  city: string;
  latitude: number;
  longitude: number;
  surface_type?: string;
  ground_type?: string;
  land_use_profile?: Record<string, number> | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface MonitoringStation {
  id?: string;
  station_id: string;
  name?: string;
  latitude?: number;
  longitude?: number;
  station_type?: string;
  provider?: string;
  datetime_last?: string;
  pollutants_available?: string[];
  is_synthetic?: boolean;
}

export interface AnalysisRun {
  id?: string;
  analysis_run_id: string;
  status: string;
  data_mode?: string;
  requested_by_id?: string;
  location?: { city?: string; latitude?: number; longitude?: number };
  practice_date?: string;
  start_time?: string;
  end_time?: string;
  recommendations?: Array<{
    ground_id: string;
    ground_name: string;
    recommendation_rank: number | null;
    recommendation_status: string;
    risk_level: string;
    confidence_level: string;
    ranking_score: number;
  }>;
  warnings?: string[];
  created_at?: string;
}

export interface DatabaseStatus {
  connected: boolean;
  is_mock: boolean;
  database: string;
  last_error?: string | null;
}

export interface EngineHealth {
  available: boolean;
  error?: string;
  engine_path?: string;
  model_status?: {
    random_forest_models?: Record<
      string,
      {
        is_trained: boolean;
        model_version?: string | null;
        data_is_synthetic?: boolean | null;
        conformal_status?: string;
      }
    >;
    kriging_config?: { min_stations: number; variogram_model: string };
    openaq_configured?: boolean;
  };
}

export interface SystemHealth {
  database: DatabaseStatus;
  engine: EngineHealth;
  mail_configured: boolean;
  fcm_enabled: boolean;
}

export interface AdminDashboardStats {
  users: {
    total: number;
    captains: number;
    players: number;
    coaches: number;
    admins: number;
    active: number;
    inactive: number;
    suspended: number;
    pending: number;
  };
  teams_total: number;
  grounds_total: number;
  monitoring_stations_total: number;
  practice_plans_total: number;
  analysis_runs_total: number;
  recent_analysis_runs: AnalysisRun[];
  engine_health: EngineHealth;
  database_status: DatabaseStatus;
}

export interface AuditLog {
  id: string;
  admin_id?: string;
  admin_email?: string;
  action: string;
  target_type: string;
  target_id: string;
  details?: Record<string, unknown>;
  created_at?: string;
}
