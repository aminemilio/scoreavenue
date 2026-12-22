'use client';

import type { StatRow } from '@/types';

export function StatsTab({ rows }: { rows: StatRow[] }) {
  return (
    <div className="px-4 py-3 space-y-4">
      {rows.map((r) => {
        const total = (r.homeNum ?? 0) + (r.awayNum ?? 0);
        const hp = r.homeNum != null && total > 0 ? (r.homeNum / total) * 100 : 50;
        const homeLeads = (r.homeNum ?? 0) > (r.awayNum ?? 0);
        const awayLeads = (r.awayNum ?? 0) > (r.homeNum ?? 0);
        return (
          <div key={r.key}>
            <div className="flex items-center justify-between text-sm tabular-nums mb-1.5">
              <span className="font-bold" style={{ color: homeLeads ? 'var(--text)' : 'var(--text-2)' }}>{r.home}</span>
              <span className="text-xs" style={{ color: 'var(--text-2)' }}>{r.label}</span>
              <span className="font-bold" style={{ color: awayLeads ? 'var(--text)' : 'var(--text-2)' }}>{r.away}</span>
            </div>
            <div className="flex gap-1 h-1.5">
              <div className="flex-1 rounded-full overflow-hidden flex justify-end" style={{ backgroundColor: 'var(--surface-2)' }}>
                <div style={{ width: `${hp}%`, backgroundColor: homeLeads ? 'var(--brand-accent)' : 'var(--text-3)' }} />
              </div>
              <div className="flex-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-2)' }}>
                <div style={{ width: `${100 - hp}%`, backgroundColor: awayLeads ? 'var(--brand-accent)' : 'var(--text-3)' }} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
