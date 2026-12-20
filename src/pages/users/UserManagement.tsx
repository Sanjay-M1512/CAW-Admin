import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';

import { extractApiError } from '../../api/axios';
import { usersApi } from '../../api/users.api';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/FeedbackStates';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge, variantForRole, variantForUserStatus } from '../../components/common/StatusBadge';
import type { PaginationMeta, User } from '../../types';

export function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    user: User;
    status: 'active' | 'inactive' | 'suspended';
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await usersApi.getUsers({
        page,
        limit: 15,
        role: role || undefined,
        search: search.trim() || undefined,
      });
      setUsers(resp.data.users || []);
      setMeta(resp.meta || null);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [page, role, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const executeStatusChange = async () => {
    if (!pendingAction) return;
    setSaving(true);
    setActionError(null);
    try {
      await usersApi.updateUserStatus(
        pendingAction.user.id,
        pendingAction.status,
        `Updated via Admin Portal to ${pendingAction.status}`
      );
      setPendingAction(null);
      await load();
    } catch (err) {
      setActionError(extractApiError(err));
      setPendingAction(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">User Management</h1>
        <p className="text-sm text-slate-500">Search, filter, and manage user account statuses (passwords are never exposed)</p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>
        <select
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="captain">Captain</option>
          <option value="coach">Coach</option>
          <option value="player">Player</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {actionError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {actionError}
        </div>
      ) : null}

      {loading ? (
        <LoadingState message="Loading users..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : users.length === 0 ? (
        <EmptyState title="No Users Found" message="No user accounts match the current search or role filter." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{u.full_name}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 text-slate-600">{u.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={u.role.toUpperCase()} variant={variantForRole(u.role)} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={u.status.toUpperCase()} variant={variantForUserStatus(u.status)} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        {u.status !== 'active' ? (
                          <button
                            onClick={() => setPendingAction({ user: u, status: 'active' })}
                            className="rounded border border-emerald-300 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                          >
                            Activate
                          </button>
                        ) : null}
                        {u.status !== 'inactive' ? (
                          <button
                            onClick={() => setPendingAction({ user: u, status: 'inactive' })}
                            className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Deactivate
                          </button>
                        ) : null}
                        {u.status !== 'suspended' ? (
                          <button
                            onClick={() => setPendingAction({ user: u, status: 'suspended' })}
                            className="rounded border border-red-300 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            Suspend
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={`Set Account Status to ${pendingAction?.status.toUpperCase()}`}
        message={`Change status for ${pendingAction?.user.full_name} (${pendingAction?.user.email}) to ${pendingAction?.status}? This action is recorded in the Admin Audit Log.`}
        confirmLabel={`Confirm ${pendingAction?.status}`}
        destructive={pendingAction?.status !== 'active'}
        loading={saving}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => void executeStatusChange()}
      />
    </div>
  );
}
