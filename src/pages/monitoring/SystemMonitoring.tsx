import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Database, Mail, RefreshCw, Radio, Server } from 'lucide-react';

import { extractApiError } from '../../api/axios';
import { monitoringApi } from '../../api/monitoring.api';
import { ErrorState, LoadingState } from '../../components/common/FeedbackStates';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { AnalysisRun, MonitoringStation, SystemHealth } from '../../types';

const FIVE_STAGES = [
  '1. Data Preprocessing & Quality Assessment',
  '2. Spatial Representativeness Assessment (SRAE)',
  '3. Spatiotemporal Estimation (SAQEE)',
  '4. Air Quality Risk & Uncertainty Assessment (RAUAE)',
  '5. Explainable Practice Decision Engine (EPDE)',
];

export function SystemMonitoringPage() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisRun[]>([]);
  const [stations, setStations] = useState<MonitoringStation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [hResp, aResp, sResp] = await Promise.all([
        monitoringApi.getSystemHealth(),
        monitoringApi.getAnalyses({ page: 1, limit: 15 }),
        monitoringApi.getStations({ page: 1, limit: 50 }),
      ]);
      setHealth(hResp.data);
      setAnalyses(aResp.data.analyses || []);
      setStations(sResp.data.stations || []);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState message="Checking technical system health..." />;
  if (error || !health) return <ErrorState message={error || 'Monitoring unavailable.'} onRetry={() => void load()} />;

  const alerts: Array<{ severity: 'critical' | 'warning' | 'normal'; text: string }> = [];
  if (!health.database.connected) {
    alerts.push({ severity: 'critical', text: `Database disconnected: ${health.database.last_error || 'Check MONGODB_URI'}` });
  }
  if (!health.engine.available) {
    alerts.push({ severity: 'critical', text: `Intelligence engine unavailable: ${health.engine.error || 'Inspect Five-Engine'}` });
  }
  if (!health.engine.model_status?.openaq_configured) {
    alerts.push({ severity: 'warning', text: 'OpenAQ API v3 key not configured in backend; live station ingestion unavailable.' });
  }
  if (!health.mail_configured) {
    alerts.push({ severity: 'warning', text: 'SMTP email is not configured; verification & password reset emails are skipped.' });
  }
  if (!health.fcm_enabled) {
    alerts.push({ severity: 'warning', text: 'Push notifications (FCM) are disabled; alerts are stored in MongoDB only.' });
  }
  if (alerts.length === 0) {
    alerts.push({ severity: 'normal', text: 'All monitored technical services are operating normally.' });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">System Monitoring & Alerts</h1>
          <p className="text-sm text-slate-500">Technical infrastructure health only — air-quality risk is handled in the mobile User App</p>
        </div>
        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">MongoDB Atlas</span>
            <Database className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-3">
            <StatusBadge label={health.database.connected ? 'CONNECTED' : 'UNAVAILABLE'} variant={health.database.connected ? 'success' : 'danger'} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Database: {health.database.database}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Intelligence Engine</span>
            <Activity className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-3">
            <StatusBadge label={health.engine.available ? 'WORKING' : 'UNAVAILABLE'} variant={health.engine.available ? 'success' : 'danger'} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            OpenAQ key: {health.engine.model_status?.openaq_configured ? 'Configured' : 'Not set'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">SMTP Email</span>
            <Mail className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-3">
            <StatusBadge label={health.mail_configured ? 'CONFIGURED' : 'NOT CONFIGURED'} variant={health.mail_configured ? 'success' : 'warning'} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Stations Stored</span>
            <Radio className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{stations.length}</p>
          <p className="text-xs text-slate-500">FCM Push: {health.fcm_enabled ? 'Enabled' : 'Disabled'}</p>
        </div>
      </div>

      {/* Technical Alerts */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Technical Alerts</h2>
        {alerts.map((a, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-3 rounded-lg border px-4 py-2.5 text-sm ${
              a.severity === 'critical'
                ? 'border-red-200 bg-red-50 text-red-800'
                : a.severity === 'warning'
                ? 'border-amber-200 bg-amber-50 text-amber-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            <StatusBadge
              label={a.severity.toUpperCase()}
              variant={a.severity === 'critical' ? 'danger' : a.severity === 'warning' ? 'warning' : 'success'}
            />
            <span>{a.text}</span>
          </div>
        ))}
      </div>

      {/* Five-Stage Architecture Overview */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Server className="h-4 w-4 text-brand" />
          <h2 className="text-sm font-bold text-slate-900">Five-Stage Intelligence Engine Architecture</h2>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
          {FIVE_STAGES.map((stage) => (
            <div key={stage} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-700">
              {stage}
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Individual per-stage live telemetry is not yet emitted by the backend; overall engine status is reported above.
        </p>
      </div>

      {/* Analysis Run History */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Engine Execution History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Run ID</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Data Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Executed At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analyses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    No analysis executions found.
                  </td>
                </tr>
              ) : (
                analyses.map((a) => (
                  <tr key={a.analysis_run_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs">{a.analysis_run_id}</td>
                    <td className="px-4 py-3">{a.location?.city || '—'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={a.data_mode || 'unknown'} variant={a.data_mode?.includes('sim') ? 'warning' : 'info'} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={a.status} variant={a.status === 'completed' ? 'success' : 'warning'} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {a.created_at ? new Date(a.created_at).toLocaleString() : '—'}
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
