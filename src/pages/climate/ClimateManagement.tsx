import React from 'react';
import { Leaf } from 'lucide-react';

const PLANNED_CATEGORIES = [
  'Local climate improvement',
  'Air pollution awareness',
  'Green initiatives',
  'Tree planting',
  'Sustainable practices',
  'Environmental improvement suggestions',
];

export function ClimateManagementPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Climate Improvement Information</h1>
        <p className="text-sm text-slate-500">Environmental awareness content management</p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
        <div className="flex items-start gap-3">
          <Leaf className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-amber-900">Backend API Dependency Not Yet Implemented</h2>
            <p className="mt-1 text-sm text-amber-800 leading-relaxed">
              The existing Flask backend (<code>/api/v1/admin/*</code>) does not currently expose CRUD endpoints
              for climate improvement content. In accordance with system rules, this portal does not fake
              content creation or store mock entries locally.
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-amber-900">
              Planned Content Categories
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PLANNED_CATEGORIES.map((c) => (
                <span key={c} className="rounded-full border border-amber-300 bg-white px-3 py-1 text-xs font-medium text-amber-900">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
