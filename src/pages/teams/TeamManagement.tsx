import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';

import { extractApiError } from '../../api/axios';
import { teamsApi } from '../../api/teams.api';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/FeedbackStates';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { PaginationMeta, Team } from '../../types';

export function TeamManagementPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await teamsApi.getTeams({
        page,
        limit: 15,
        search: search.trim() || undefined,
      });
      setTeams(resp.data.teams || []);
      setMeta(resp.meta || null);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Team Management</h1>
        <p className="text-sm text-slate-500">
          Read-only team overview (team creation and membership changes are managed by Captains through invitation rules)
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search teams by name..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading teams..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : teams.length === 0 ? (
        <EmptyState title="No Teams Found" message="No registered teams match your search." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Team Name</th>
                  <th className="px-4 py-3">Team Code</th>
                  <th className="px-4 py-3">Captain ID</th>
                  <th className="px-4 py-3">Members</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teams.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{t.name}</p>
                      {t.description ? <p className="text-xs text-slate-500">{t.description}</p> : null}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{t.team_code}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{t.captain_id}</td>
                    <td className="px-4 py-3 font-semibold">{t.member_count ?? 0}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={t.is_active ? 'ACTIVE' : 'INACTIVE'} variant={t.is_active ? 'success' : 'danger'} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {t.created_at ? new Date(t.created_at).toLocaleDateString() : '—'}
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
