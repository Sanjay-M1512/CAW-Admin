import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CalendarCheck,
  MapPin,
  Radio,
  ShieldCheck,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { extractApiError } from '../../api/axios';
import { dashboardApi } from '../../api/dashboard.api';
import {
  UnavailableChartCard,
  UserRoleChart,
  UserStatusChart,
} from '../../components/charts/AdminCharts';
import { ErrorState, LoadingState } from '../../components/common/FeedbackStates';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { AdminDashboardStats } from '../../types';

export function DashboardPage() {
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

  if (loading) return <LoadingState message="Loading live platform metrics..." />;
  if (error || !stats) return <ErrorState message={error || 'Dashboard unavailable.'} onRetry={() => void load()} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Overview</h1>
          <p className="text-sm text-slate-500">Live platform metrics from MongoDB Atlas</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/users" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Manage Users
          </Link>
          <Link to="/grounds" className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-light">
            Manage Grounds
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value={stats.users.total} icon={Users} subtitle={`${stats.users.admins} admin(s)`} />
        <StatCard label="Captains" value={stats.users.captains} icon={ShieldCheck} accent="green" />
        <StatCard label="Coaches" value={stats.users.coaches} icon={UserCheck} accent="amber" />
        <StatCard label="Players" value={stats.users.players} icon={Users} accent="navy" />
        <StatCard label="Active Users" value={stats.users.active} icon={UserCheck} accent="green" />
        <StatCard label="Inactive / Suspended" value={stats.users.inactive + stats.users.suspended} icon={UserX} accent="red" />
        <StatCard label="Registered Teams" value={stats.teams_total} icon={ShieldCheck} accent="navy" />
        <StatCard label="Cricket Grounds" value={stats.grounds_total} icon={MapPin} accent="green" />
        <StatCard label="Monitoring Stations" value={stats.monitoring_stations_total} icon={Radio} accent="navy" />
        <StatCard label="Practice Plans" value={stats.practice_plans_total} icon={CalendarCheck} accent="green" />
        <StatCard label="Analysis Runs" value={stats.analysis_runs_total} icon={Activity} accent="amber" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <UserRoleChart stats={stats.users} />
        <UserStatusChart stats={stats.users} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <UnavailableChartCard
          title="Monthly User Registrations (Line Chart)"
          reason="Backend dependency: GET /admin/dashboard does not yet expose monthly registration time-series aggregation."
        />
        <UnavailableChartCard
          title="Team-wise Player Distribution (Bar Chart)"
          reason="Backend dependency: dedicated team-role breakdown analytics endpoint is not yet implemented."
        />
      </div>

      {/* Recent Engine Runs */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Recent Intelligence Analysis Runs</h2>
          <Link to="/monitoring" className="text-xs font-semibold text-brand hover:underline">
            View System Monitoring
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Run ID</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Practice Window</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recent_analysis_runs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                    No intelligence analysis runs recorded yet.
                  </td>
                </tr>
              ) : (
                stats.recent_analysis_runs.map((run) => (
                  <tr key={run.analysis_run_id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs">{run.analysis_run_id}</td>
                    <td className="px-5 py-3">{run.location?.city || '—'}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {run.practice_date ? `${run.practice_date} ${run.start_time || ''}–${run.end_time || ''}` : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge label={run.data_mode || 'unknown'} variant={run.data_mode?.includes('sim') ? 'warning' : 'info'} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge label={run.status} variant={run.status === 'completed' ? 'success' : 'warning'} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
