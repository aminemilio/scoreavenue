'use client';

import { useTranslations } from '@/hooks/usetranslation';
import { TeamLogo } from '@/components/match/teamlogo';
import type { StandingsGroup } from '@/types';

export function StandingsTable({ group }: { group: StandingsGroup }) {
  const t = useTranslations('standings');
  const hasPoints = group.rows.some((r) => r.points != null);
  const hasDraw = group.rows.some((r) => r.draw != null);
  const hasGd = group.rows.some((r) => r.gd != null);
  const head = 'text-[11px] font-semibold uppercase px-1.5 py-2 text-center tabular-nums';
  const cell = 'px-1.5 py-2.5 text-sm text-center tabular-nums';

  return (
    <div className="overflow-x-auto">
      {group.name && <div className="px-4 pt-4 pb-1 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>{group.name}</div>}
      <table className="w-full min-w-[420px]" style={{ color: 'var(--text)' }}>
        <thead>
          <tr style={{ color: 'var(--text-3)', borderBottom: '1px solid var(--border)' }}>
            <th className={`${head} w-8 pl-3`}>#</th>
            <th className={head} style={{ textAlign: 'left' }}>{t('team')}</th>
            <th className={head}>{t('p')}</th>
            <th className={head}>{t('w')}</th>
            {hasDraw && <th className={head}>{t('d')}</th>}
            <th className={head}>{t('l')}</th>
            {hasGd && <th className={head}>{t('gd')}</th>}
            <th className={`${head} pr-3`}>{hasPoints ? t('pts') : t('pct')}</th>
          </tr>
        </thead>
        <tbody>
          {group.rows.map((r) => (
            <tr key={r.team.id || r.rank} className="hover:bg-[var(--surface-2)]" style={{ borderBottom: '1px solid var(--border)' }}>
              <td className={`${cell} pl-3 font-semibold`} style={{ color: 'var(--text-2)' }}>{r.rank}</td>
              <td className="px-1.5 py-2.5 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <TeamLogo src={r.team.logo} name={r.team.name} shortName={r.team.shortName} color="#64748B" size="sm" />
                  <span className="truncate font-medium">{r.team.name}</span>
                </div>
              </td>
              <td className={cell}>{r.played}</td>
              <td className={cell}>{r.won}</td>
              {hasDraw && <td className={cell}>{r.draw ?? ''}</td>}
              <td className={cell}>{r.lost}</td>
              {hasGd && <td className={cell}>{r.gd != null ? (r.gd > 0 ? `+${r.gd}` : r.gd) : ''}</td>}
              <td className={`${cell} pr-3 font-bold`}>{hasPoints ? r.points ?? '' : r.pct ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
