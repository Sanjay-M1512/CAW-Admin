import React, { useCallback, useEffect, useState } from 'react';

import { extractApiError } from '../../api/axios';
import { dashboardApi } from '../../api/dashboard.api';
import { UnavailableChartCard, UserRoleChart, UserStatusChart } from '../../components/charts/AdminCharts';
import { ErrorState, LoadingState } from '../../components/common/FeedbackStates';
import { StatCard } from '../../components/common/StatCard';
import type { AdminDashboardStats } from '../../types';
import { ShieldCheck, UserCheck, Users, UserX } from 'lucide-react';

export function AnalyticsPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await dashboardApi.getDashboardStats();
      setStats(resp.data);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState message="Loading platform analytics..." />;
  if (error || !stats) return <ErrorState message={error || 'Analytics unavailable.'} onRetry={() => void load()} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">User Statistics & Analytics</h1>
        <p className="text-sm text-slate-500">Live metrics only — unavailable historical series are clearly marked</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value={stats.users.total} icon={Users} />
        <StatCard label="Active Users" value={stats.users.active} icon={UserCheck} accent="green" />
        <StatCard label="Inactive / Suspended" value={stats.users.inactive + stats.users.suspended} icon={UserX} accent="red" />
        <StatCard label="Total Teams" value={stats.teams_total} icon={ShieldCheck} accent="navy" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <UserRoleChart stats={stats.users} />
        <UserStatusChart stats={stats.users} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <UnavailableChartCard
          title="Monthly Registrations"
          reason="Backend dependency: time-series registration endpoint is not yet implemented."
        />
        <UnavailableChartCard
          title="Team-wise Player Count"
          reason="Backend dependency: role-per-team aggregation endpoint is not yet implemented."
        />
        <UnavailableChartCard
          title="User Growth Over Time"
          reason="Backend dependency: cumulative growth analytics endpoint is not yet implemented."
        />
      </div>
    </div>
  );
}
