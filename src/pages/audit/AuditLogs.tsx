import React, { useCallback, useEffect, useState } from 'react';

import { auditApi } from '../../api/audit.api';
import { extractApiError } from '../../api/axios';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/FeedbackStates';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { AuditLog, PaginationMeta } from '../../types';

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [moduleFilter, setModuleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await auditApi.getAuditLogs({ page, limit: 25 });
      setLogs(resp.data.logs || []);
      setMeta(resp.meta || null);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = moduleFilter
    ? logs.filter((l) => (l.target_type || '').toLowerCase() === moduleFilter)
    : logs;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Audit Logs</h1>
          <p className="text-sm text-slate-500">Read-only record of administrative actions (cannot be edited or deleted)</p>
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Modules</option>
          <option value="user">User</option>
          <option value="ground">Ground</option>
          <option value="team">Team</option>
          <option value="system">System</option>
        </select>
      </div>

      {loading ? (
        <LoadingState message="Loading audit logs..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No Audit Entries" message="Administrative changes (user status updates, ground edits) will appear here." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Module</th>
                  <th className="px-4 py-3">Target ID</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {l.created_at ? new Date(l.created_at).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-900">{l.admin_email || l.admin_id || '—'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={l.action} variant="info" />
                    </td>
                    <td className="px-4 py-3 uppercase text-xs font-semibold text-slate-600">{l.target_type}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{l.target_id}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 max-w-xs truncate">
                      {l.details ? JSON.stringify(l.details) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
