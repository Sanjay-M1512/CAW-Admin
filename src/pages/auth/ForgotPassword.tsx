import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import { authApi } from '../../api/auth.api';
import { extractApiError } from '../../api/axios';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email.trim().toLowerCase());
      setDone(true);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-extrabold text-slate-900">Reset Admin Password</h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter your administrator email. If an account exists, a reset request will be processed.
        </p>

        {error ? (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : null}

        {done ? (
          <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Request processed. Check your configured email inbox for a reset token.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@clearairwindow.in"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-brand py-2.5 text-sm font-bold text-white hover:bg-brand-light disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Send Reset Request'}
            </button>
          </form>
        )}

        <div className="mt-5 text-center">
          <Link to="/login" className="text-xs font-semibold text-brand hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
