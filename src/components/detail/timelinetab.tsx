'use client';

import type { TimelineEvent } from '@/types';

const ICON: Record<TimelineEvent['kind'], string> = { goal: '⚽', yellow: '🟨', red: '🟥', sub: '🔁', var: '📺', other: '•' };

export function TimelineTab({ events }: { events: TimelineEvent[] }) {
  return (
    <ol>
      {events.map((e) => (
        <li
          key={e.id}
          className={`flex items-center gap-3 px-4 py-2.5 border-b ${e.side === 'away' ? 'flex-row-reverse text-right' : ''}`}
          style={{ borderColor: 'var(--border)' }}
        >
          <span className="w-12 text-xs font-bold tabular-nums flex-shrink-0 text-center" style={{ color: 'var(--text-2)' }}>{e.minute}</span>
          <span aria-hidden="true">{ICON[e.kind]}</span>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{e.player || e.text}</div>
            {e.player && <div className="text-[11px] truncate" style={{ color: 'var(--text-3)' }}>{e.text}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
