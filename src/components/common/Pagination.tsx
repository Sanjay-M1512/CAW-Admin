import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { PaginationMeta } from '../../types';

export function Pagination({
  meta,
  onPageChange,
}: {
  meta?: PaginationMeta | null;
  onPageChange: (nextPage: number) => void;
}) {
  if (!meta || meta.total_pages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 rounded-b-xl">
      <span>
        Page <strong>{meta.page}</strong> of <strong>{meta.total_pages}</strong> ({meta.total} total)
      </span>
      <div className="flex gap-2">
        <button
          disabled={!meta.has_prev}
          onClick={() => onPageChange(meta.page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>
        <button
          disabled={!meta.has_next}
          onClick={() => onPageChange(meta.page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
