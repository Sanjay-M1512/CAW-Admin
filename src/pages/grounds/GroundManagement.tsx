import React, { useCallback, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { extractApiError } from '../../api/axios';
import { groundsApi } from '../../api/grounds.api';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/FeedbackStates';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { Ground } from '../../types';

const groundSchema = z.object({
  ground_id: z.string().optional(),
  name: z.string().min(2, 'Enter ground name.'),
  city: z.string().min(2, 'Enter city.'),
  latitude: z.coerce.number().min(-90, 'Lat must be >= -90').max(90, 'Lat must be <= 90'),
  longitude: z.coerce.number().min(-180, 'Lon must be >= -180').max(180, 'Lon must be <= 180'),
  surface_type: z.string().default('turf'),
  ground_type: z.string().default('urban_institutional'),
});

type GroundForm = z.infer<typeof groundSchema>;

export function GroundManagementPage() {
  const [grounds, setGrounds] = useState<Ground[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Ground | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<Ground | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GroundForm>({ resolver: zodResolver(groundSchema) });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await groundsApi.getGrounds({ page: 1, limit: 100 });
      setGrounds(resp.data.grounds || []);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setFormError(null);
    reset({ ground_id: '', name: '', city: 'Coimbatore', latitude: 11.0168, longitude: 76.9558, surface_type: 'turf', ground_type: 'urban_institutional' });
    setModalOpen(true);
  };

  const openEdit = (g: Ground) => {
    setEditing(g);
    setFormError(null);
    reset({
      ground_id: g.ground_id,
      name: g.name,
      city: g.city,
      latitude: g.latitude,
      longitude: g.longitude,
      surface_type: g.surface_type || 'turf',
      ground_type: g.ground_type || 'urban_institutional',
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: GroundForm) => {
    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        await groundsApi.updateGround(editing.ground_id, {
          name: values.name,
          city: values.city,
          latitude: values.latitude,
          longitude: values.longitude,
          surface_type: values.surface_type,
          ground_type: values.ground_type,
        });
      } else {
        await groundsApi.createGround({
          ground_id: values.ground_id?.trim() || null,
          name: values.name,
          city: values.city,
          latitude: values.latitude,
          longitude: values.longitude,
          surface_type: values.surface_type,
          ground_type: values.ground_type,
        });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmToggle = async () => {
    if (!toggleTarget) return;
    setSaving(true);
    try {
      await groundsApi.updateGroundStatus(toggleTarget.ground_id, !toggleTarget.is_active);
      setToggleTarget(null);
      await load();
    } catch (err) {
      setError(extractApiError(err));
      setToggleTarget(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Cricket Ground Management</h1>
          <p className="text-sm text-slate-500">Add, edit, and activate/deactivate registered cricket grounds</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-light"
        >
          <Plus className="h-4 w-4" /> Add Ground
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading cricket grounds..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : grounds.length === 0 ? (
        <EmptyState title="No Grounds Registered" message="Add a cricket ground using the button above." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Ground ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Coordinates</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {grounds.map((g) => (
                  <tr key={g.ground_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs">{g.ground_id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{g.name}</td>
                    <td className="px-4 py-3 text-slate-600">{g.city}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {g.latitude.toFixed(4)}, {g.longitude.toFixed(4)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{g.ground_type || '—'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={g.is_active ? 'ACTIVE' : 'INACTIVE'} variant={g.is_active ? 'success' : 'danger'} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button onClick={() => openEdit(g)} className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                          Edit
                        </button>
                        <button
                          onClick={() => setToggleTarget(g)}
                          className={`rounded border px-2.5 py-1 text-xs font-semibold ${
                            g.is_active
                              ? 'border-red-300 text-red-700 hover:bg-red-50'
                              : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {g.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editing ? `Edit Ground (${editing.ground_id})` : 'Add Cricket Ground'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            {formError ? (
              <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{formError}</div>
            ) : null}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              {!editing ? (
                <input {...register('ground_id')} placeholder="Ground ID (optional, auto-generated)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              ) : null}
              <input {...register('name')} placeholder="Ground Name *" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              {errors.name ? <p className="text-xs text-red-600">{errors.name.message}</p> : null}
              <input {...register('city')} placeholder="City *" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input type="number" step="any" {...register('latitude')} placeholder="Latitude" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  {errors.latitude ? <p className="text-xs text-red-600">{errors.latitude.message}</p> : null}
                </div>
                <div>
                  <input type="number" step="any" {...register('longitude')} placeholder="Longitude" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  {errors.longitude ? <p className="text-xs text-red-600">{errors.longitude.message}</p> : null}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input {...register('surface_type')} placeholder="Surface Type" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input {...register('ground_type')} placeholder="Ground Type" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-light disabled:opacity-60">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Ground'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title={toggleTarget?.is_active ? 'Deactivate Cricket Ground' : 'Activate Cricket Ground'}
        message={
          toggleTarget?.is_active
            ? `Deactivate "${toggleTarget.name}"? Historical practice records are preserved; the ground will simply be hidden from new searches.`
            : `Activate "${toggleTarget?.name}" so Captains can discover it again?`
        }
        confirmLabel={toggleTarget?.is_active ? 'Deactivate' : 'Activate'}
        destructive={Boolean(toggleTarget?.is_active)}
        loading={saving}
        onCancel={() => setToggleTarget(null)}
        onConfirm={() => void confirmToggle()}
      />
    </div>
  );
}
