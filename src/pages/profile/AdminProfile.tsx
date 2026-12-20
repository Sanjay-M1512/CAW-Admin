import React, { useState } from 'react';

import { authApi } from '../../api/auth.api';
import { extractApiError } from '../../api/axios';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../contexts/AuthContext';

export function AdminProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [imageUrl, setImageUrl] = useState(user?.profile_image_url || '');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);
    try {
      await authApi.updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
        profile_image_url: imageUrl.trim() || null,
      });
      await refreshProfile();
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(extractApiError(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdErr(null);
    if (newPwd !== confirmPwd) {
      setPwdErr('Passwords do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      await authApi.changePassword(curPwd, newPwd, confirmPwd);
      setCurPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdMsg('Password changed successfully.');
    } catch (err) {
      setPwdErr(extractApiError(err));
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Admin Profile & Settings</h1>
        <p className="text-sm text-slate-500">Assigned role is read-only and controlled strictly by the backend</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-lg font-bold text-slate-900">{user?.full_name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
          <div className="flex gap-2">
            <StatusBadge label="ADMIN" variant="info" />
            <StatusBadge label={(user?.status || 'active').toUpperCase()} variant="success" />
          </div>
        </div>

        {profileErr ? <div className="mb-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700">{profileErr}</div> : null}
        {profileMsg ? <div className="mb-3 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{profileMsg}</div> : null}

        <form onSubmit={saveProfile} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Profile Image URL</label>
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" disabled={savingProfile} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-light disabled:opacity-60">
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-3">Change Password</h2>
        {pwdErr ? <div className="mb-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700">{pwdErr}</div> : null}
        {pwdMsg ? <div className="mb-3 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{pwdMsg}</div> : null}
        <form onSubmit={changePassword} className="space-y-3">
          <input type="password" required value={curPwd} onChange={(e) => setCurPwd(e.target.value)} placeholder="Current Password" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input type="password" required value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="New Password (min 8 chars)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input type="password" required value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="Confirm New Password" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" disabled={savingPwd} className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
            {savingPwd ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
