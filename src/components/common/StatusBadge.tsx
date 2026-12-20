import React from 'react';

type Variant = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const STYLES: Record<Variant, string> = {
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-800 border-red-200',
  info: 'bg-blue-50 text-blue-800 border-blue-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function StatusBadge({
  label,
  variant = 'neutral',
}: {
  label: string;
  variant?: Variant;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STYLES[variant]}`}
    >
      {label}
    </span>
  );
}

export function variantForUserStatus(status: string): Variant {
  switch ((status || '').toLowerCase()) {
    case 'active':
      return 'success';
    case 'pending':
      return 'warning';
    case 'suspended':
    case 'inactive':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function variantForRole(role: string): Variant {
  switch ((role || '').toLowerCase()) {
    case 'admin':
      return 'info';
    case 'captain':
      return 'success';
    case 'coach':
      return 'warning';
    default:
      return 'neutral';
  }
}
