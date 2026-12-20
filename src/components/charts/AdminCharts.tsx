import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { AdminDashboardStats } from '../../types';

const ROLE_COLORS = ['#14532D', '#0F172A', '#D97706', '#2563EB'];

export function UserRoleChart({ stats }: { stats: AdminDashboardStats['users'] }) {
  const data = [
    { name: 'Captains', value: stats.captains },
    { name: 'Players', value: stats.players },
    { name: 'Coaches', value: stats.coaches },
    { name: 'Admins', value: stats.admins },
  ];
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-bold text-slate-900">User Role Distribution</h3>
      <p className="text-xs text-slate-500 mb-3">Live counts from MongoDB</p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={ROLE_COLORS[idx % ROLE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function UserStatusChart({ stats }: { stats: AdminDashboardStats['users'] }) {
  const data = [
    { status: 'Active', count: stats.active },
    { status: 'Inactive', count: stats.inactive },
    { status: 'Suspended', count: stats.suspended },
    { status: 'Pending', count: stats.pending },
  ];
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-bold text-slate-900">Account Status Breakdown</h3>
      <p className="text-xs text-slate-500 mb-3">Active vs inactive / suspended / pending</p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="status" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#14532D" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function UnavailableChartCard({ title, reason }: { title: string; reason: string }) {
  return (
    <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      <p className="mt-2 max-w-xs text-xs text-slate-500 leading-relaxed">{reason}</p>
    </div>
  );
}
